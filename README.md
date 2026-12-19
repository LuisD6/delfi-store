# Delfi Store (`04-tienda-ropa`)

Tienda en línea omnicanal (*mobile-first*) y punto de venta para **Tienda Ortiz** (Tlapa de Comonfort, Guerrero), desarrollada para la asignatura **Verificación y Validación del Software (ISC-1205, 9.º A)** del Instituto Tecnológico Superior de la Montaña (**ITSM**).

- **Alumno:** José Luis Casarez Ortiz (`S22120015`)
- **Docente:** MTI. Raúl Cruz Romero
- **Cliente académico:** Tienda Ortiz (representada por Zoila Ortiz)

## Enlaces separados

- **Repositorio del código fuente (GitHub, privado):** https://github.com/LuisD6/delfi-store
- **Demo en producción (Vercel):** https://delfi-store-nine.vercel.app *(aplicación desplegada para pruebas; aparte del repositorio de código)*

> **Nota de seguridad:** No se suben archivos `.env`, credenciales, llaves privadas, respaldos SQL ni datos reales de clientes. Los pagos electrónicos (**Stripe Test Mode** / simulador) y la facturación (**CFDI 4.0**) operan únicamente en modo de prueba / sandbox.

---

## Módulos para revisión del docente

| Módulo | Qué revisar | Ubicación en el repositorio |
| --- | --- | --- |
| Base de datos | 14 modelos Prisma, variantes SKU, Kardex, cupones, RMA y CFDI | [`prisma/schema.prisma`](prisma/schema.prisma) |
| Autenticación y roles | NextAuth (JWT + `bcryptjs`) y protección por rol `user` / `admin` | [`src/lib/auth.ts`](src/lib/auth.ts) · [`src/middleware.ts`](src/middleware.ts) |
| Tienda (cliente) | Catálogo, búsqueda, favoritos, carrito, checkout y perfil | [`src/app/(shop)/`](src/app/(shop)/) |
| Productos y categorías | CRUD administrativo, archivado seguro y paginación | [`src/actions/product/`](src/actions/product/) |
| Checkout y stock atómico | Recálculo de totales en servidor, cupones, idempotencia y transacciones | [`src/actions/order/place-order.ts`](src/actions/order/place-order.ts) |
| Sincronización en vivo | Polling autenticado `401/403/200` de estado de pedidos | [`src/app/api/orders/[id]/status/route.ts`](src/app/api/orders/%5Bid%5D/status/route.ts) |
| Pagos electrónicos | Stripe Checkout Test Mode, webhook HMAC y simulador local | [`src/app/api/payments/stripe/`](src/app/api/payments/stripe/) |
| Panel Admin, POS y Kardex | Dashboard KPIs, órdenes, inventario SKU, POS, cupones y devoluciones | [`src/app/(shop)/admin/`](src/app/(shop)/admin/) |
| Facturación CFDI 4.0 | Emisión XML en modo sandbox y vista de autofacturación | [`src/lib/cfdi-xml.ts`](src/lib/cfdi-xml.ts) · [`src/app/(shop)/facturar/`](src/app/(shop)/facturar/) |
| API REST móvil | Endpoints JSON con JWT `HS256` para cliente iOS | [`src/app/api/mobile/`](src/app/api/mobile/) |
| App nativa iOS 26 | Proyecto SwiftUI Liquid Glass (Xcode 26, perfil cliente) | [`ios-swiftui/DelfiStoreiOS/`](ios-swiftui/DelfiStoreiOS/) |

---

## Cómo levantar el proyecto localmente con datos de prueba

1. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone https://github.com/LuisD6/delfi-store.git
   cd delfi-store
   npm install
   ```
2. Copiar [`.env.template`](.env.template) a `.env` y configurar una base PostgreSQL aislada para pruebas (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`). Las variables de Stripe son opcionales; sin ellas funciona el simulador integrado.
3. Levantar PostgreSQL local (si usas Docker):
   ```bash
   docker compose up -d
   ```
4. Aplicar migraciones de Prisma:
   ```bash
   npx prisma migrate dev
   ```
5. **(Solo en una base de datos de prueba vacía/aislada)** cargar datos ficticios de ejemplo:
   ```bash
   npm run seed
   ```
   > **Precaución:** `npm run seed` elimina registros previos antes de sembrar. Verifica siempre que `DATABASE_URL` apunte a tu base local de pruebas.
6. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
   Abrir `http://localhost:3000`.
