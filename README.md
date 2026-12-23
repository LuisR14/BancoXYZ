# BancoXYZ

Aplicación bancaria de demostración hecha con React Native y Expo.

## Requisitos

- Node.js 22 o superior y pnpm 11
- Expo Go, un simulador de iOS o un emulador de Android

## Instalación y ejecución

```bash
git clone https://github.com/LuisR14/BancoXYZ.git
cd BancoXYZ
pnpm install
pnpm start
```

Por defecto la app usa una API simulada, así que no necesita backend. Las credenciales
de prueba están en `src/services/api/mock/mockDatabase.ts`.

Para usar una API real, copia `.env.example` a `.env` y cambia sus valores.

## Pruebas

```bash
pnpm test
pnpm test:coverage
pnpm typecheck
```

## Estructura

```
src/
  config/       Variables de entorno
  features/     Un módulo por dominio (auth, account, transfers): api, hooks, screens, types
  navigation/   Navegación pública y privada
  services/     Cliente HTTP, API simulada y almacenamiento seguro
  shared/       Componentes y utilidades comunes
  theme/        Colores, espaciado y tipografía
```
