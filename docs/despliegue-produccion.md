# Delfi Store · Guía de despliegue en producción

Esta guía documenta la puesta en línea de **Delfi Store (`04-tienda-ropa`)** para revisión académica en computadora y dispositivos móviles (**Vercel + PostgreSQL gestionado**, por ejemplo Neon o Supabase).

## 1. Preparación previa (ya verificada en el repositorio)

- Endpoint de salud con verificación de PostgreSQL: `GET /api/health` (`src/app/api/health/route.ts`).
- Generación automática de Prisma Client al instalar y compilar en nube (`postinstall` y `build` en `package.json`).
- Exclusión de secretos y carpetas temporales en `.gitignore` (`.env`, `/postgres/`, `/tmp/`, `/output/`).

## 2. Crear la base de datos PostgreSQL gestionada (Neon / Supabase / Railway)

1. Crear un proyecto PostgreSQL en el proveedor elegido.
2. Copiar la cadena de conexión con SSL (`postgresql://...?sslmode=require`).
3. Desde local (apuntando únicamente al `DATABASE_URL` remoto vacío, nunca sobre datos reales), aplicar el esquema:
   ```bash
   npx prisma db push
   ```
4. Cargar una sola vez el catálogo académico inicial (8 zonas, 4 categorías, 52 productos ficticios y cuentas de prueba):
   ```bash
   npx ts-node src/seed/seed-database.ts
   ```
   > **Precaución:** `seed-database.ts` limpia las tablas antes de sembrar. No volver a ejecutarlo si la base remota ya tiene pedidos registrados.

## 3. Desplegar el proyecto Next.js en Vercel

1. Subir el repositorio a GitHub (`git remote add origin <URL_REPO>` y `git push -u origin main`).
2. Importar el repositorio en [Vercel](https://vercel.com/) y configurar las variables de entorno en **Project Settings → Environment Variables**:
   - `DATABASE_URL`: cadena PostgreSQL remota con `?sslmode=require`.
   - `NEXTAUTH_SECRET`: cadena aleatoria segura (32+ bytes, ej. `openssl rand -base64 32`).
   - `NEXTAUTH_URL`: URL asignada por Vercel (`https://tu-proyecto.vercel.app`).
3. Ejecutar **Deploy** (`Build Command`: `npm run build`).

## 4. Verificación posterior al despliegue (PC y celular)

1. Consultar `https://tu-proyecto.vercel.app/api/health` y confirmar HTTP `200` con `{"status":"ok","database":"connected"}`.
2. Abrir en navegador de computadora y en celular (`390px`+):
   - Catálogo, categorías, búsqueda y menú lateral (`Menú`).
   - Inicio de sesión cliente (`juan@gmail.com`) → agregar prenda → dirección contraentrega → confirmar orden.
   - Panel administrativo (`admin@delfistore.com`) → `/admin/orders` → gestionar orden (`Iniciar preparación`, `Entregar y cobrar efectivo` o `Cancelar y reponer stock`).

## 5. Nota sobre carga de imágenes en servidor

Las imágenes actuales del catálogo residen en `public/products/`. En entornos *serverless* de solo lectura (como Vercel), la edición de texto, precios, inventario y disponibilidad (`isActive`) funciona contra PostgreSQL, mientras que la subida de archivos nuevos al disco local requeriría un almacenamiento de objetos externo (Cloudinary o S3) en una ampliación futura.
