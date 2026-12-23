# Decisiones técnicas

Qué se eligió en BancoXYZ, por qué y a qué se renuncia con cada elección. Para instalar y ejecutar
la app, consulta el [README](../README.md).

El criterio general fue añadir una dependencia solo si resuelve un problema que la app ya tiene.

## Arquitectura

### Carpetas por funcionalidad

El código se agrupa por dominio (`auth`, `account`, `transfers`, `profile`) y no por tipo de archivo. Para
cambiar las transferencias se trabaja en `features/transfers`, donde están su API, sus hooks, sus
componentes y sus pantallas. Lo que usan varios dominios vive en `shared`.

**A cambio:** hay que decidir cuándo algo pasa a `shared`. La regla fue moverlo cuando lo necesita
un segundo lugar. Por ejemplo, `DetailRows` se extrajo al crear la pantalla de detalle.

### Recorrido de una petición

```mermaid
flowchart LR
  A[Pantalla] --> B[Hook<br/>useTransfers]
  B --> C[Función de API<br/>getTransfers]
  C --> D[apiClient<br/>token y errores]
  D --> E{¿API simulada?}
  E -- Sí --> F[mockAdapter]
  E -- No --> G[Servidor real]
```

Cada capa conoce solo a la siguiente. Las pantallas no saben que existe Axios, y ninguna función de
API sabe si responde un servidor o la simulación.

### Tres tipos de estado

| Estado | Dónde vive | Ejemplo |
| --- | --- | --- |
| Datos del servidor | TanStack Query | Saldo y transferencias |
| Sesión | Context (`AuthContext`) | Usuario actual |
| Preferencias | Context (`PreferencesContext`) | Bloqueo de la app y saldo oculto |
| Interfaz | `useState` o React Hook Form | Filtros y formularios |

### Por qué no Redux

La app no maneja un volumen ni una estructura de datos que lo justifique: un saldo, una lista de
transferencias y un usuario. Además, el saldo y las transferencias son datos del servidor, y TanStack
Query ya se encarga de su caché, su carga y su actualización. Con Redux habría que copiarlos a un
store y mantenerlos sincronizados.

Sin esos datos, lo único global son la sesión y dos preferencias, que cambian muy poco. Para eso basta
Context. Redux añadiría un store, slices y selectores sin resolver un problema actual.

**Cuándo lo usaría:** si varias pantallas modificaran el mismo estado de cliente, si hubiera flujos
largos con muchos pasos que dependen entre sí, o si un equipo grande necesitara un historial de
acciones para depurar. Para un estado global pequeño, consideraría antes Zustand.

## Librerías

| Necesidad | Elección | Alternativa considerada |
| --- | --- | --- |
| Plataforma | Expo y TypeScript estricto | React Native CLI |
| Navegación | React Navigation | Expo Router |
| HTTP | Axios | `fetch` |
| Datos del servidor | TanStack Query | Redux Toolkit, `useEffect` |
| Guardar la sesión | `expo-secure-store` | AsyncStorage |
| Verificar al dueño del teléfono | `expo-local-authentication` | Un PIN propio |
| Formularios | React Hook Form | `useState` |
| Estilos | `StyleSheet` y un tema propio | Unistyles |
| Animaciones | Reanimated | `Animated` de React Native |
| Fechas | Selector nativo e `Intl` | Calendario en JavaScript, date-fns |
| Pruebas | Jest y Testing Library | Pruebas de extremo a extremo |

### Expo y TypeScript

Expo es un requisito de la prueba. Permite revisar la app con Expo Go, sin compilar código nativo.
TypeScript en modo estricto detecta antes de ejecutar errores como leer un dato que aún no ha
cargado o navegar a una pantalla sin sus parámetros.

**A cambio:** en Expo Go solo se pueden usar los módulos nativos que incluye. Otro módulo nativo
obligaría a crear una compilación de desarrollo.

### React Navigation

Se usan tres navegadores: el de login, las pestañas y una pila sobre ellas para el detalle y el cambio
de contraseña. La pila
es nativa (`native-stack`), así que la transición, el botón de volver y el gesto de iOS son los del
sistema.

Las pantallas privadas **solo se montan si hay sesión**. Al cerrarla desaparecen del árbol, sin
depender de una redirección en cada pantalla.

**Por qué no Expo Router:** es una buena opción cuando importan las rutas por archivo, los enlaces
profundos o la web. Aquí hay pocas pantallas y ninguna de esas necesidades. La configuración
explícita deja ver en un solo lugar qué es público y qué es privado.

### Axios

Sus interceptores resuelven dos tareas una sola vez para toda la app:

- añadir `Authorization: Bearer <token>` a cada petición;
- convertir cualquier fallo en un `ApiError` con un tipo conocido y cerrar la sesión ante un 401.

Un 401 de `/login` significa credenciales incorrectas, no sesión vencida, por lo que no la cierra.
También se ignora un 401 tardío que pertenezca a una sesión anterior.

**Por qué no `fetch`:** funcionaría y ahorraría una dependencia, pero habría que escribir los
interceptores, el tiempo límite y el tratamiento de los códigos de error. Además, los adaptadores de
Axios permiten simular el servidor sin tocar el resto del código.

### API simulada con un adaptador

La prueba no incluye un servidor. En lugar de devolver datos falsos desde los hooks, se reemplaza
únicamente la capa de red de Axios. Así, el token, los códigos 400 y 401 y el tratamiento de errores
se ejecutan como con un servidor real. Para usar uno basta cambiar dos variables de entorno.

**A cambio:** la simulación forma parte del paquete de la app. En un producto real se excluiría de
la versión de producción.

### TanStack Query

El saldo y las transferencias pertenecen al servidor; la app solo tiene una copia que envejece. La
librería gestiona la caché, la carga, los errores y la actualización. El inicio y el listado
comparten la misma consulta, y tras una transferencia se invalidan el saldo y los movimientos.

Hay dos decisiones importantes para un banco:

- **Las consultas se reintentan solo ante fallos de conexión**, hasta dos veces.
- **Las transferencias nunca se reintentan solas.** Si la conexión falla, el banco pudo haberlas
  procesado y repetirlas podría enviar el dinero dos veces. La app pide revisar los movimientos y los
  actualiza también cuando hay error.

**Por qué no `useEffect` y `useState`:** habría que repetir en cada pantalla la carga, el error, la
caché y las respuestas que llegan fuera de orden.

### expo-secure-store

El token da acceso a la cuenta, así que se guarda cifrado con Keychain en iOS y con Keystore en
Android. Se usa `WHEN_UNLOCKED_THIS_DEVICE_ONLY`: en iOS solo se puede leer con el dispositivo
desbloqueado y no pasa a otro teléfono. La contraseña nunca se guarda.

**Por qué no AsyncStorage:** no cifra los datos.

**Por qué no cifrar a mano** con una librería como crypto-js: la clave tendría que estar en la app,
de donde se puede extraer. Keychain y Keystore resuelven justamente dónde guardar la clave.

### expo-local-authentication

El bloqueo de la app es opcional y se activa en el perfil. Usa la huella, el rostro o el código del
teléfono, así que la app nunca ve ni guarda datos biométricos.

- Se pide al abrir la app y al volver tras un minuto en segundo plano, pero no justo después de iniciar
  sesión con la contraseña.
- Al bloquearse, las pantallas privadas **se desmontan** en lugar de taparse. Así no quedan ventanas
  abiertas encima ni contenido accesible para un lector de pantalla. A cambio, se pierde un formulario
  a medio llenar.
- Activarlo o desactivarlo también exige verificarse.

**Por qué no un PIN propio:** habría que guardarlo, limitar los intentos y ofrecer una forma de
recuperarlo. El sistema operativo ya resuelve todo eso.

**A cambio:** protege el acceso a la app en ese teléfono, pero no sustituye la autenticación del
servidor. En Expo Go, iOS pide el código en lugar de Face ID.

### React Hook Form

Reúne valores, validación y errores, y permite reglas entre campos. Una transferencia inmediata no
puede superar el saldo, pero una programada sí, porque se cobra más adelante. Al cambiar entre
«Ahora» y «Programar», el valor se valida de nuevo.

**Por qué no un esquema con Zod:** son tres formularios con pocas reglas. Se justificaría al crecer
las validaciones o para comprobar también las respuestas del servidor.

### StyleSheet y un tema propio

Los colores, espacios, radios y tamaños de texto se definen en `src/theme`, y los componentes los usan
con `StyleSheet`. No requiere dependencias ni configuración.

**Por qué no Unistyles:** es una buena librería, con una API parecida a `StyleSheet`. Aporta temas que
cambian sin volver a renderizar, variantes y estilos según el tamaño de pantalla. Se descartó aquí
por dos motivos:

- **No funciona en Expo Go**, porque incluye código nativo propio. Quien revise la prueba tendría que
  compilar la app con Xcode o Android Studio en lugar de escanear un código QR.
- **Sus ventajas no se aprovecharían.** La app tiene un solo tema y un diseño que se adapta con
  flexbox.

**Cuándo lo usaría:** con modo oscuro, varias marcas o diseños específicos para tablet, en un proyecto
que ya use compilaciones de desarrollo. Como los valores del tema están centralizados, la migración
sería gradual.

### Reanimated

Las animaciones se ejecutan en el hilo de interfaz, por lo que siguen fluidas aunque JavaScript esté
ocupado, por ejemplo al procesar una respuesta. Se usan para comunicar algo: la sacudida indica un
login fallido; el pulso, que hay contenido cargando; la entrada del icono, que la transferencia
terminó.

**Por qué no `Animated`:** alcanzaría para casos simples, pero Reanimated ofrece animaciones de
entrada declarativas y no limita qué propiedades se animan fuera del hilo de JavaScript.

### Selector de fecha nativo e `Intl`

El selector nativo muestra el calendario que cada usuario ya conoce, con su accesibilidad. `Intl`
viene incluido en el motor de JavaScript y da formato a fechas y dinero, así que no hizo falta una
librería de fechas para las pocas operaciones que hay.

### Jest y Testing Library

Las pruebas usan la app como una persona: buscan por texto o etiqueta y pulsan botones. Por eso
siguen siendo válidas si cambia la implementación. Se concentran donde un error cuesta más: dinero,
fechas, sesión, filtros y mensajes de error. `client.test.ts` recorre el cliente HTTP completo con la
API simulada.

La cobertura ronda el 90 % de las sentencias. Es un resultado, no un objetivo.

**A cambio:** Jest no ejecuta código nativo. El teclado, el calendario y los gestos se revisaron a
mano en Android y iOS.

### Lo que no se añadió

- **Librería de componentes:** con pocos componentes propios, `StyleSheet` y un archivo de tema bastan
  para mantener un diseño coherente.
- **FlashList:** `FlatList` ya monta solo las filas cercanas a la pantalla. Se cambiaría si una
  medición con listas largas mostrara un problema.

## Decisiones de dominio

- **Dinero en centavos.** En JavaScript, `0.1 + 0.2` no es exactamente `0.3`. Los formularios y
  filtros usan enteros y solo se convierte a decimal en el límite con la API.
- **Fechas en la zona horaria local.** `toISOString()` usa UTC: en Brasil, una transferencia hecha
  de noche quedaría con la fecha del día siguiente.
- **Filtros en el dispositivo.** `GET /transferlist` devuelve la lista completa y no define filtros.
  Filtrar localmente es inmediato. Con paginación, debería hacerlo el servidor.
- **El detalle recibe la transferencia completa.** La API no devuelve un identificador ni ofrece un
  endpoint de detalle. Si los tuviera, la pantalla recibiría solo el `id` y consultaría el resto.
- **Se conserva `payeer`.** Es la ortografía del contrato de la API; corregirla solo en la app
  rompería la comunicación.

## Seguridad

| Riesgo | Qué hace la app |
| --- | --- |
| Robo del token guardado | Lo cifra con Keychain o Keystore |
| Sesión vencida | Ante un 401, borra el token y la caché, y vuelve al login |
| Datos inválidos | Limita caracteres y longitud, y elimina caracteres invisibles |
| Envío accidental | Pide confirmación antes de transferir |
| Envío duplicado | No reintenta y bloquea el botón mientras envía |
| Teléfono desbloqueado en otras manos | Bloqueo opcional con huella, rostro o código |
| Miradas ajenas | Permite ocultar el saldo, también por defecto |

**Sobre la inyección SQL:** validar en la app mejora los datos, pero no es una barrera de seguridad,
porque un atacante puede llamar a la API directamente. La inyección se evita en el servidor con
consultas parametrizadas. Por eso la app no elimina comillas de la búsqueda, ya que hay apellidos
como O'Connor, ni modifica la contraseña, porque rechazaría contraseñas válidas.

## Límites y próximos pasos

Quedaron fuera del alcance de la prueba. Para producción, este sería el orden:

1. **Clave de idempotencia en `POST /transfer`**, para que el servidor descarte un envío repetido.
   Requiere cambiar la API.
2. **Renovación del token** y cierre de las demás sesiones al cambiar la contraseña.
3. **Validar las respuestas del servidor** en ejecución. TypeScript no comprueba lo que llega por la
   red.
4. **Integración continua con ESLint**, comprobación de tipos y pruebas en cada cambio.
5. **Pruebas de extremo a extremo** del login y las transferencias, con Maestro o Detox.
6. **Protección adicional:** certificate pinning y ocultar la pantalla en el selector de apps.
7. **Paginación** del listado y **traducción** de los textos, hoy solo en español.
