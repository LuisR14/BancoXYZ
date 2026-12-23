# BancoXYZ

Aplicación bancaria de demostración hecha con React Native y Expo: inicio de sesión, saldo,
transferencias inmediatas o programadas, listado con filtros, detalle de cada transferencia y perfil
con cambio de contraseña y bloqueo de la app.

| Login | Inicio | Transferir | Movimientos | Perfil |
| --- | --- | --- | --- | --- |
| ![Pantalla de login](docs/screenshots/login.png) | ![Pantalla de inicio con el saldo](docs/screenshots/home.png) | ![Confirmación de una transferencia](docs/screenshots/transfer.png) | ![Listado con filtros](docs/screenshots/transfer-list.png) | ![Perfil con los ajustes de seguridad](docs/screenshots/profile.png) |

## Requisitos

- Node.js 22 o superior
- pnpm 11. Si no lo tienes, instálalo con `npm install -g pnpm@11`
- Expo Go en un teléfono, un emulador de Android o un simulador de iOS

## Instalación y ejecución

```bash
git clone https://github.com/LuisR14/BancoXYZ.git
cd BancoXYZ
pnpm install
pnpm start
```

Después, pulsa `a` para abrir Android, `i` para abrir iOS o escanea el código QR con Expo Go.

La app usa por defecto una API simulada, así que no necesita backend.

### Usuario de prueba

| Correo | Contraseña |
| --- | --- |
| `demo@bancoxyz.test` | `Demo1234` |

Es un usuario ficticio de la API simulada, definido en
[`mockDatabase.ts`](src/services/api/mock/mockDatabase.ts). Si cambias la contraseña desde el perfil,
vuelve a ser esta al reiniciar la app.

### Usar una API real

Copia `.env.example` a `.env`, define `EXPO_PUBLIC_API_URL` y pon
`EXPO_PUBLIC_USE_MOCK_API=false`. No hay que cambiar código.

## Pruebas

```bash
pnpm test            # Pruebas unitarias y de componentes
pnpm test:coverage   # Con informe de cobertura
pnpm typecheck       # Comprobación de tipos
```

## Estructura

```
src/
  config/       Variables de entorno
  features/     Un módulo por dominio: auth, account, transfers y profile
  navigation/   Navegación pública (login) y privada (pestañas, detalle y cambio de contraseña)
  services/     Cliente HTTP, API simulada y almacenamiento seguro
  shared/       Componentes y utilidades comunes
  theme/        Colores, espaciado y tipografía
```

## Decisiones técnicas

Resumen de las principales. El motivo de cada librería, las alternativas y los límites están en
[Decisiones técnicas](docs/DECISIONES.md).

- **API simulada en la capa de red.** Se reemplaza solo el adaptador de Axios. Los
  interceptores, los headers y el manejo de errores se ejecutan igual que con un servidor real.
- **Sesión cifrada.** El token se guarda con `expo-secure-store` (Keychain en iOS, Keystore en
  Android). Una respuesta 401 cierra la sesión.
- **Entradas validadas.** El correo y el documento solo aceptan los caracteres permitidos, y los
  textos tienen longitud máxima y se limpian de caracteres invisibles. La contraseña se envía sin
  cambios. Esto reduce datos inválidos, pero no reemplaza al servidor: la inyección SQL se evita allí,
  con consultas parametrizadas.
- **TanStack Query para los datos del servidor.** Gestiona caché, carga y errores, y actualiza el
  saldo y el listado después de cada transferencia.
- **Montos en centavos.** Los formularios y los filtros trabajan con enteros para evitar errores de
  coma flotante.
- **Fechas locales.** `YYYY-MM-DD` se calcula en la zona horaria del dispositivo, no en UTC.
- **Reintentos seguros.** Si falla la conexión al transferir, la app pide revisar los movimientos
  antes de repetir, porque el banco pudo haber procesado el envío.

## Supuestos

La documentación de la API no define estos puntos:

- Las transferencias programadas aparecen en el listado, pero no descuentan saldo ni están
  limitadas por él.
- El destinatario se identifica por su documento, porque `POST /transfer` no recibe un nombre.
- `POST /transfer` también requiere el header `Authorization`, ya que puede responder 401.
- `POST /change-password` no existe en la documentación. Se simula y devuelve 400 si la contraseña
  actual no es correcta, porque un 401 cerraría la sesión.
- La API simulada guarda los datos en memoria: las transferencias y la contraseña se restablecen al
  reiniciar la app.

## Limitación en Expo Go

El bloqueo de la app pide huella, rostro o código. En un iPhone con Face ID, Expo Go solo permite usar
el código; Face ID requiere una app compilada.
