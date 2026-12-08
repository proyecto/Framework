# Framework Propio MVC Multi-App (Node.js + React/Expo + libSQL / Turso)

Monorepo base diseñado para crear múltiples aplicaciones Android (Expo) y Web con **exactamente el mismo estilo visual**, arquitectura **MVC estricta mediante interfaces**, **backend Node.js 100% reutilizable**, y cambio en caliente entre **almacenamiento local en el dispositivo (Gratis)** y **sincronización en la nube con Turso (Pro)**.

## Estructura del Monorepo

### Paquetes compartidos (`packages/`)

- `packages/core`: Contratos puros MVC (`IModel`, `IController`, `IView`, `BaseController`), contratos de datos (`IRepository`, `ISyncableRepository`, `ISqlDriver`, `IRemoteSyncTransport`), estrategia LWW (`LastWriteWinsConflictStrategy`) y concurrencia (`AsyncMutex`, `normalizeSqlParams`).
- `packages/data`: `MigrationRunner`, `HybridSyncRepository` (local-first + sync bajo suscripción), `SqlEntityStoreDriver`, `WebLocalStorageEntityStore`, `HttpSyncTransport`.
- `packages/data-libsql`: Adaptador `@libsql/client` para Node.js (`mode: 'local'` con archivo SQLite/libSQL o `mode: 'turso'` remoto).
- `packages/server`: Backend Node.js reutilizable multi-app compuesto por `createFrameworkServer` (Facade), `CloudSyncService` (Application Service), `SqlEntitlementProvider` y `router.ts` (Front Controller declarativo).
- `packages/react`: Hook `useMvcController` (Adapter React <-> `IView`) y contexto `FrameworkProvider` / `useFrameworkEnvironment`.
- `packages/ui`: Kit de diseño propio sobre primitivas puras de React Native (`AppShell`, `Card`, `Button`, `Slider`, `SwitchToggle`, `TextField`, `StorageStatusBar`, `ModalDialog`, `SegmentedControl`, tokens claro/oscuro y temas extendidos).
- `packages/expo-adapter`: Único paquete acoplado a `expo-sqlite` (implementando `ISqlDriver`) para facilitar futuras actualizaciones de Expo.
- `packages/base-domain`: Dominio MVC canónico compartido entre `apps/base-expo` y `apps/base-web`.
- `packages/example-domain`: App de ejemplo **FocusScenes** (`IPresetModel`, `IPresetController`, `PresetModel`, `PresetController` y factoría compartida `createPresetStudioController`).
- `packages/mintmox-domain`: Dominio MVC de **MintMox** (cartas MTG, colecciones, multiplicadores por estado, cliente Scryfall, gráficas, historial de precios e importación/exportación CSV y JSON).

### Aplicaciones (`apps/`)

| Carpeta | Paquete | Rol | Plataforma | Dominio | Persistencia | Versión |
| --- | --- | --- | --- | --- | --- | --- |
| `apps/base-expo` | `@framework/base-expo` | Plantilla canónica móvil | Android (Expo) y Expo Web | `@framework/base-domain` | SQLite (`expo-sqlite`) en Android · `localStorage` en Web + sync híbrido | `2026.11.5` |
| `apps/base-web` | `@framework/base-web` | Plantilla canónica web | Web (React + Vite) | `@framework/base-domain` | `localStorage` + sync híbrido | `2026.11.2` |
| `apps/mintmox-expo` | `@framework/mintmox-expo` | App de producto (**MintMox**) | Android (Expo / EAS) y Expo Web | `@framework/mintmox-domain` | Local-first: SQLite (`mintmox_app.db`) en Android · `localStorage` en Web | `2026.11.27` |

---

## Detalle de proyectos en `apps/`

### 1. `apps/base-expo` (`@framework/base-expo`) — Plantilla Base Móvil

Plantilla canónica que fija los **límites visuales, estructurales y de arquitectura MVC** para todas las aplicaciones Android (con previsualización Web) creadas sobre el framework.

- **Identidad y configuración**: `app.json` (`com.framework.baseapp`, `slug: framework-base-app`, orientación vertical, estilo claro/oscuro automático).
- **Límites de diseño (`src/bounds.ts`)**:
  - Contenedor único `AppShell` con entre **2 y 4 pestañas inferiores**, reservando siempre la última para `Ajustes` (`settings`).
  - Tokens estrictos desde `useFrameworkTheme()` (`@framework/ui`); sin librerías UI nativas externas.
  - Tipografía **Inter** e iconos **Google Material Icons** empaquetados en local (`src/googleDesignSystem.tsx`) para funcionar sin conexión.
  - Máximo 2 acciones en el pie de cada `Card` y confirmación obligatoria con `ModalDialog` para acciones destructivas.
- **Composition Root por plataforma**:
  - Android (`src/bootstrap.ts`): `ExpoSqliteDriver('framework_base_app.db')` + `SqlEntityStoreDriver` + `SqlKeyValueStore`.
  - Web (`src/bootstrap.web.ts`): `WebLocalStorageEntityStore` resuelto automáticamente por Metro al ejecutar en navegador.
- **Conexión al backend**: configurable vía `EXPO_PUBLIC_API_URL` (por defecto `http://10.0.2.2:4000` en emulador Android y `http://127.0.0.1:4000` en Web).
- **Documentación específica**: [apps/base-expo/README.md](apps/base-expo/README.md).

### 2. `apps/base-web` (`@framework/base-web`) — Plantilla Base Web

Plantilla canónica para aplicaciones Web de escritorio construidas con **React + Vite + CSS moderno**, compartiendo el mismo dominio `@framework/base-domain` y la misma identidad visual que `base-expo`.

- **Límites de diseño (`src/bounds.ts`)**:
  - Shell fijo de 3 regiones con `grid-template-areas` (`header`, `sidebar` de `260px..320px`, `main`) dentro de un ancho máximo centrado de `1200px`.
  - Design Tokens en `@layer theme` equivalentes 1:1 a `LIGHT_THEME` y `DARK_THEME` de `@framework/ui`, usando `light-dark()` con fallback `prefers-color-scheme`.
  - Cascada CSS determinista (`@layer reset, base, theme, components, utilities`), propiedades lógicas (`inline-size`, `padding-block`), Container Queries (`@container workspace-main`) y modales nativos `<dialog>`.
- **Composition Root (`src/bootstrap.ts`)**: conecta `WebLocalStorageEntityStore` y `WebStorageKeyValueStore` con `HybridSyncRepository`.
- **Conexión al backend**: configurable vía `VITE_API_URL` (por defecto `http://127.0.0.1:4000`).
- **Documentación específica**: [apps/base-web/README.md](apps/base-web/README.md).

### 3. `apps/mintmox-expo` (`@framework/mintmox-expo`) — MintMox (MTG Portfolio & Collection)

Primera aplicación de producto construida sobre la arquitectura canónica de `@framework/base-expo`. Es un gestor **local-first**, gratuito y sin cuentas para coleccionistas de *Magic: The Gathering* (gestión de inventario, colecciones y seguimiento de cotizaciones).

- **Identidad y configuración**: `app.json` (`com.rafaelruiz.mintmox`, `slug: mintmox`, splash screen y adaptive icon propios en `assets/`).
- **Arquitectura y persistencia**:
  - Consume `@framework/mintmox-domain` mediante MVC estricto (`useMvcController`).
  - **100% local-first**: SQLite embebida (`mintmox_app.db`) en Android (`src/bootstrap.ts`) y `localStorage` en previsualización Web (`src/bootstrap.web.ts`). No envía datos de colección a servidores propios.
- **Funcionalidades principales (`src/MintMoxScreen.tsx`)**:
  - **4 pestañas** (`Principal`, `Colecciones`, `Analítica` y `Ajustes`), cumpliendo `APP_LAYOUT_BOUNDS`.
  - **Inventario y colecciones**: vista lista/cuadrícula, múltiples colecciones/archivadores por carta, cantidad, precio de compra, estado (`NM`, `LP`, `EX`, `PL`, `PO`) con multiplicadores configurables y atributos (`foil`, alterada, firmada).
  - **Integración con Scryfall**: búsqueda de cartas, carga y caché local de imágenes (`src/cardImageLoader.ts`) y sincronización de precios multi-mercado (Cardmarket, TCGplayer, Card Kingdom y ManaPool).
  - **Analítica**: evolución temporal de cartera y por carta, comparación multi-mercado, índices de mercado, distribución de ROI y líderes de rentabilidad.
  - **Portabilidad de datos**: importación y exportación completa en **CSV** y **JSON**.
  - **Personalización**: selector de idioma (`es` / `en`) y temas (`system`, `light`, `dark`, `crimson`, `obsidian`).
- **Compilación Android (EAS Build)**: configurada en `apps/mintmox-expo/eas.json` con perfiles `development`, `preview` (APK interno) y `production` (APK).
- **Documentación legal y privacidad**: [docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md) y [docs/LEGAL_NOTICE.md](docs/LEGAL_NOTICE.md).

## Comandos rápidos

```bash
# Instalar dependencias
corepack pnpm install

# Compilar paquetes core y de dominio
corepack pnpm build

# Verificar tipos, tests, reglas SOLID y documentación (Quality Gate completo)
corepack pnpm check

# Generar referencia automática de API (docs/API_REFERENCE.md)
corepack pnpm docs:generate

# Validar fronteras arquitectónicas SOLID / MVC / Catalog
corepack pnpm verify:arch

# Crear el esqueleto MVC de una nueva app en packages/<nombre>-domain
corepack pnpm create:app -- --name=mi-app --title="Mi App" --entity=nota

# Compilar / Typecheck / Test por separado
corepack pnpm build
corepack pnpm typecheck
corepack pnpm test

# Arrancar aplicaciones base
corepack pnpm dev:web            # Arrancar base-web (Vite + React)
corepack pnpm dev:expo           # Arrancar base-expo (Expo móvil)
corepack pnpm dev:expo:web       # Probar base-expo en navegador web

# Arrancar y compilar MintMox
corepack pnpm dev:mintmox        # Arrancar mintmox-expo (Expo móvil)
corepack pnpm dev:mintmox:web    # Probar mintmox-expo en navegador web
corepack pnpm --filter @framework/mintmox-expo build:apk  # Generar APK preview con EAS

# Mantenimiento y versionado de apps
corepack pnpm version:bump       # Actualizar versión y versionCode de apps
corepack pnpm version:auto       # Incremento automático de versión
corepack pnpm upgrade:expo       # Asistente para actualizar Expo SDK en el catálogo
```

Consulta [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) para ver todos los patrones de diseño, cómo añadir una nueva aplicación o actualizar Expo SDK, y [docs/API_REFERENCE.md](docs/API_REFERENCE.md) para ver toda la API pública autogenerada.
