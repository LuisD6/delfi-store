# Actividad 15 · Validación de GUI, Funcionalidad, Performance y Seguridad

## 1. Portada

- **Institución:** Tecnológico Nacional de México · Instituto Tecnológico Superior de la Montaña
- **Carrera:** Ingeniería en Sistemas Computacionales · 9.º A
- **Asignatura:** Verificación y Validación del Software (`ISC-1205`)
- **Tema:** Tema V. Implementación
- **Subtema:** 5.7 GUI, Funcionalidad, Performance, entre otros / 5.7.2 Seguridad
- **Actividad:** Actividad 15. Validación de GUI, funcionalidad, performance y seguridad (Valor: 30%)
- **Proyecto evaluado:** **Delfi Store** (`04-tienda-ropa`)
- **Alumno:** José Luis Casarez Ortiz · No. Control `S22120015`
- **Docente:** M.T.I. Raúl Cruz Romero
- **Fecha:** 13 de noviembre de 2026

---

## 2. Introducción

Durante el desarrollo de un sistema de software no basta con verificar que los flujos funcionales —como navegar un catálogo, agregar prendas al carrito o registrar un pedido— operen correctamente en condiciones normales. En aplicaciones web orientadas al comercio electrónico, una configuración deficiente de cabeceras HTTP, una autorización incompleta en acciones de servidor o una validación insuficiente de entradas puede exponer información sensible de clientes, permitir alteraciones de datos o facilitar ataques automatizados.

Dentro de la etapa de **Verificación y Validación del Software**, las pruebas de seguridad permiten detectar tempranamente debilidades en autenticación, control de acceso, validación de formularios, protección de datos y manejo de errores. En este trabajo se aplicó **OWASP ZAP 2.17.0** (*Zed Attack Proxy*) junto con inspección manual de código fuente, verificación de cabeceras HTTP con `curl.exe` y pruebas automatizadas en navegador para evaluar, corregir y revalidar el sistema **Delfi Store** (`04-tienda-ropa`) sin introducir regresiones funcionales.

---

## 3. Objetivo

### Objetivo general

Ejecutar pruebas de seguridad sobre la aplicación web **Delfi Store** utilizando **OWASP ZAP 2.17.0** y auditoría complementaria de servidor, analizar las alertas obtenidas en las ocho situaciones de seguridad solicitadas, aplicar correcciones en el código fuente y comprobar mediante re-escaneo y pruebas de regresión que el sistema mantiene su funcionamiento esperado.

### Objetivos específicos

1. Preparar el entorno local reproducible de **Delfi Store** con base de datos PostgreSQL de prueba y datos ficticios (`npm run seed`).
2. Configurar y ejecutar el escaneo automatizado de **OWASP ZAP 2.17.0** contra `http://localhost:3000`.
3. Evaluar las 8 áreas de seguridad: autenticación, control de acceso, protección de datos, validación de formularios, inyección SQL, XSS, configuración de seguridad y manejo de errores.
4. Documentar las vulnerabilidades detectadas tanto por OWASP ZAP como en la revisión de rutas y *Server Actions*.
5. Implementar medidas correctivas en `next.config.mjs`, `src/middleware.ts`, las acciones de servidor y `PlaceOrder.tsx`.
6. Comparar los resultados **Antes vs. Después** en OWASP ZAP y verificar la ausencia de regresiones mediante 6 casos automatizados (`REG-01` a `REG-06`).

---

## 4. Descripción del sistema

- **Nombre del sistema:** **Delfi Store** (`04-tienda-ropa`)
- **URL de pruebas:** `http://localhost:3000`
- **Stack tecnológico:**
  - **Frontend / Full-Stack:** `Next.js 14.2.24` (App Router), `React 18`, `TypeScript 5`, `Tailwind CSS 3.4.1`, estado cliente con `Zustand 5.0.3`.
  - **Autenticación y cifrado:** `NextAuth.js 4.24.14` (`CredentialsProvider` con estrategia JWT) y `bcryptjs 3.0.3`.
  - **Persistencia:** `Prisma ORM 6.5.0` conectado a `PostgreSQL 17` en `localhost:5433/delfi-store` (esquema con `DeliveryZone`, `User`, `Category`, `Product`, `ProductImage`, `UserAddress`, `Order`, `OrderItem` y `OrderAddress`).
  - **Base de datos de prueba sembrada (`npm run seed`):** 8 zonas de entrega, 4 categorías, 52 productos ficticios y 2 cuentas de prueba (`admin@delfistore.com` con rol `admin` y `juan@gmail.com` con rol `user`).

### Funcionalidades principales

1. **Catálogo y filtrado público:** Listado paginado de prendas en `/` y por categoría (`/category/men`, `/category/women`, `/category/kid`), vista de detalle con tallas e inventario (`/product/[slug]`) y búsqueda de productos (`/search?q=...`).
2. **Autenticación y registro:** Inicio de sesión (`/auth/login`), registro de nuevos clientes (`/auth/new-account` mediante `registerUser`) y perfil (`/profile`).
3. **Carrito y pedido contraentrega:** Gestión del carrito (`/cart`), captura de dirección por zona de entrega local en Tlapa de Comonfort, Guerrero (`/checkout/address`), confirmación de pedido en efectivo al recibir (`/checkout`) y consulta de orden generada (`/orders/[id]`).
4. **Panel administrativo (`/admin`):** Administración de órdenes (`/admin/orders`), usuarios (`/admin/users`) y alta/edición de productos con carga local de imágenes (`/admin/products`).

### Capturas de evidencia del sistema en funcionamiento

- **Catálogo principal (`/`):** ![Catálogo Delfi Store](evidencias/act15/01_app_catalogo.png)
- **Inicio de sesión (`/auth/login`) y búsqueda (`/search`):** ![Login y búsqueda](evidencias/act15/02_app_login_busqueda.png)
- **Detalle de producto, dirección de checkout, usuarios y órdenes admin:** ![Checkout y panel admin](evidencias/act15/03_app_checkout_admin.png)

---

## 5. Procedimiento

### 5.1 Preparación del entorno y de OWASP ZAP 2.17.0

1. Se inicializó una instancia local de PostgreSQL 17 en el puerto `5433` (`localhost:5433/delfi-store`), se sincronizó el esquema con `npx prisma db push` y se cargaron datos ficticios con `npm run seed`.
2. Se inició el servidor web de la aplicación en `http://localhost:3000` mediante `npm run dev`.
3. Se descargó e instaló **OWASP ZAP 2.17.0** (`zap-2.17.0.jar`) con Java 17 (`C:\Program Files\Java\jdk-17\bin\java.exe`).
4. Para disponer de un punto base comprobable, se capturaron las cabeceras HTTP iniciales con `curl.exe -s -D - -o NUL http://localhost:3000`.
5. Se ejecutó el escaneo automatizado inicial equivalente a *Quick Start -> Automated Scan -> Attack*:
   ```powershell
   & "C:\Program Files\Java\jdk-17\bin\java.exe" -Xmx1g -jar "...\zap-2.17.0.jar" `
     -cmd -quickurl http://localhost:3000 -quickprogress -quickout "...\zap_report_before.html"
   ```
6. Posterior a las correcciones en código fuente, se repitió la verificación HTTP y se ejecutó el re-escaneo (*Después*) dirigido al flujo de autenticación:
   ```powershell
   & "C:\Program Files\Java\jdk-17\bin\java.exe" -Xmx1g -jar "...\zap-2.17.0.jar" `
     -cmd -quickurl http://localhost:3000/auth/login -quickprogress -quickout "...\zap_report_after.html"
   ```

### 5.2 Análisis de las 8 situaciones de seguridad

| # | Situación analizada | Método de verificación | Resultado observado y acciones |
| --- | --- | --- | --- |
| 1 | **Autenticación** | `src/lib/auth.ts`, `src/middleware.ts`, peticiones sin cookie a `/admin`, `/checkout`, `/profile` | `NextAuth` valida credenciales con `bcryptjs.compareSync` y sesiones JWT. Se detectó que `/profile` no estaba en el `matcher` de `src/middleware.ts`; se incorporó `"/profile/:path*"`, comprobando redirección HTTP `307` para usuarios no autenticados. |
| 2 | **Control de acceso** | Auditoría de `src/middleware.ts` y *Server Actions* (`getUserAddress`, `setUserAddress`, `getPaginatedUsers`, `createUpdateProduct`) | Usuarios con rol `user` son redirigidos fuera de `/admin`. Sin embargo, `getUserAddress` y `setUserAddress` aceptaban un parámetro `userId` sin confrontarlo con `session.user.id`. Se añadió validación estricta de sesión y propiedad/rol en el servidor. |
| 3 | **Protección de datos** | Inspección de `src/lib/auth.ts`, `register-user.ts` y `getPaginatedUsers` (`src/actions/user/get-paginated-users.ts`) | Las contraseñas se almacenan con hash `bcryptjs.hashSync(password, 10)` y se excluyen del JWT en `authorize`. No obstante, `getPaginatedUsers` ejecutaba `prisma.user.findMany` sin `select`, incluyendo el campo `password` hacia el RSC `/admin/users`. Se restringió con `select` explícito excluyendo `password`. |
| 4 | **Validación de formularios** | Revisión y pruebas sobre `setUserAddress`, `createUpdateProduct` y `placeOrder` | `placeOrder` validaba inventario atómico, tallas y recalculo de total en centavos en servidor, pero `setUserAddress` y `createUpdateProduct` carecían de validación de formatos y límites (código postal, teléfono, precio negativo, extensión/MIME/tamaño de archivo y existencia de zona). Se agregaron validaciones estrictas en servidor. |
| 5 | **Inyección SQL** | Pruebas activas de OWASP ZAP + payload `' OR 1=1 --` en `/search?q=...` + revisión de Prisma | OWASP ZAP no reportó alertas de SQL Injection (`0` alertas). Prisma utiliza consultas parametrizadas por diseño (`0` usos de `$queryRawUnsafe`), y el payload `' OR 1=1 --` en `/search` devolvió la vista controlada sin fuga de registros. |
| 6 | **Cross-Site Scripting (XSS)** | Escaneo ZAP + payload `<script>alert(1)</script>` en `/search?q=...` + configuración CSP | React escapa por defecto el contenido interpolado en JSX (`src/app/(shop)/search/page.tsx` muestra el texto escapado sin ejecutar el script). ZAP alertó inicialmente ausencia de CSP (`10038`) y marcó `10031` (punto informativo sobre atributo `meta viewport` en `?page=1`); se configuró `Content-Security-Policy` como defensa en profundidad. |
| 7 | **Configuración de seguridad** | OWASP ZAP (escaneo inicial) + `curl.exe -s -D - -o NUL http://localhost:3000` | El servidor devolvía `X-Powered-By: Next.js` y omitía `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`. Se endureció `next.config.mjs` eliminando `X-Powered-By` y agregando las 6 cabeceras de seguridad. |
| 8 | **Manejo de errores** | Revisión de bloques `catch` en `place-order.ts`, `create-update-product.ts`, `set-user-address.ts` y `get-paginated-users.ts` | `createUpdateProduct` propagaba `error.message` crudo hacia el cliente si fallaba Prisma o el sistema de archivos, y `placeOrder` requería distinguir errores de negocio de fallos internos. Se introdujeron `ProductValidationError` y `OrderValidationError` para devolver solo mensajes controlados al cliente y registrar el detalle únicamente en `console.error`. |

---

## 6. Resultados de las pruebas (Antes vs. Después)

### 6.1 Comparativa de OWASP ZAP 2.17.0

| Nivel de riesgo | Escaneo Antes (`http://localhost:3000`) | Escaneo Después (`http://localhost:3000/auth/login`) | Cambio observado |
| --- | :---: | :---: | --- |
| **High (Alto)** | 0 | 0 | Sin vulnerabilidades críticas/altas detectadas |
| **Medium (Medio)** | 3 (`10038`, `0`, `10020`) | 3 (`10055` CSP `unsafe-eval`, `unsafe-inline`, `style-src unsafe-inline`) | **Eliminadas** `10038` y `10020`; ZAP reconoce la presencia de CSP e informa directivas permisivas necesarias en Next.js dev |
| **Low (Bajo)** | 3 (`2`, `10037`, `10021`) | 1 (`2` Private IP Disclosure en dev chunk `layout.js`) | **Reducción de 3 a 1**; eliminadas `10037` (`X-Powered-By`) y `10021` (`X-Content-Type-Options`) |
| **Informational** | 4 (`10027`, `10109`, `10104`, `10031`) | 3 (`10027`, `10109`, `10104`) | **Reducción de 4 a 3** (menos instancias en comentarios sospechosos) |
| **False Positives** | 0 | 0 | — |

> **Nota de transparencia técnica:** En el escaneo *Antes* sobre `/` el rastreador de desarrollo exploró todo el árbol de *chunks* JS generados por `next dev` (donde también figuraba la alerta `0 Directory Browsing` en `_next/static/chunks/.../`). En el escaneo *Después* sobre `/auth/login` se verificó directamente que la ausencia de CSP (`10038`), clickjacking (`10020`), exposición `X-Powered-By` (`10037`) y MIME-sniffing (`10021`) desaparecieron completamente (0 instancias), mientras que el residual `10055` advierte que la CSP actual permite `'unsafe-inline'` y `'unsafe-eval'` para soportar la hidratación e inyección de *hot reload* de Next.js/React en entorno de desarrollo.

### 6.2 Comparativa de cabeceras HTTP verificadas con `curl.exe`

- **Antes (`headers_before.txt`):** solo devolvía `Vary`, `Cache-Control`, `X-Powered-By: Next.js` y `Content-Type: text/html; charset=utf-8`.
- **Después (`headers_after.txt`):** suprime `X-Powered-By` e inyecta `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()`, `X-DNS-Prefetch-Control: off` y `Content-Security-Policy`.

### 6.3 Capturas de evidencia Antes y Después

- **Reporte OWASP ZAP (Antes) — Resumen:** ![ZAP Scan Antes](evidencias/act15/04_zap_scan_before.png)
- **Reporte OWASP ZAP (Antes) — Detalle de alertas:** ![ZAP Alerts Antes](evidencias/act15/05_zap_alerts_detail_before.png)
- **Reporte OWASP ZAP (Después) — Resumen:** ![ZAP Scan Después](evidencias/act15/06_zap_scan_after.png)
- **Reporte OWASP ZAP (Después) — Alertas actualizadas:** ![ZAP Alerts Después](evidencias/act15/06b_zap_alerts_after.png)
- **Comparativa de cabeceras HTTP (`Antes` vs. `Después`):** ![Comparativa Cabeceras](evidencias/act15/07_headers_comparison.png)

---

## 7. Tabla de vulnerabilidades identificadas

| ID | Origen | Vulnerabilidad / Hallazgo | Riesgo | CWE | Ruta o archivo afectado | Estado final |
| --- | --- | --- | --- | --- | --- | --- |
| `VUL-01` | OWASP ZAP (`10038`) | Ausencia de cabecera `Content-Security-Policy (CSP)` | Medio | CWE-693 | Respuestas HTTP globales (`/` y subrutas) | **Mitigado** (`CSP` configurada; residual `10055` por modo `dev`) |
| `VUL-02` | OWASP ZAP (`10020`) | Ausencia de cabecera anti-clickjacking (`X-Frame-Options` / `frame-ancestors`) | Medio | CWE-1021 | Respuestas HTTP globales | **Eliminado** (`DENY` y `frame-ancestors 'none'`) |
| `VUL-03` | OWASP ZAP (`10037`) | Exposición de tecnología del servidor vía `X-Powered-By: Next.js` | Bajo | CWE-497 | Cabeceras de respuesta Next.js | **Eliminado** (`poweredByHeader: false`) |
| `VUL-04` | OWASP ZAP (`10021`) | Ausencia de cabecera `X-Content-Type-Options: nosniff` | Bajo | CWE-693 | Páginas HTML y estáticos CSS/JS | **Eliminado** (`nosniff` aplicado a `/(.*)`) |
| `VUL-05` | OWASP ZAP (`0` y `2`) | *Directory Browsing* en chunks dev e IP privada `10.9.58.58` en bundle dev | Medio / Bajo | CWE-548 / CWE-497 | `/_next/static/chunks/...` (`next dev`) | **Residual de entorno dev** (se mitiga al desplegar con `next start`) |
| `VUL-06` | Auditoría código | Ruta `/profile` sin cobertura en `matcher` del middleware | Medio | CWE-284 | `src/middleware.ts` | **Corregido** (`"/profile/:path*"`) |
| `VUL-07` | Auditoría código (IDOR) | `getUserAddress` y `setUserAddress` confiaban en `userId` enviado por cliente sin validar `session.user.id` | Alto | CWE-639 | `get-user-address.ts`, `set-user-address.ts` | **Corregido** (verificación con `getServerSession`) |
| `VUL-08` | Auditoría código | `getPaginatedUsers` consultaba todos los campos de `User` incluyendo hash `password` hacia RSC | Alto | CWE-200 | `src/actions/user/get-paginated-users.ts` | **Corregido** (`select` explícito sin `password`) |
| `VUL-09` | Auditoría código | Validación insuficiente de archivos/precios/direcciones y exposición potencial de `error.message` | Medio | CWE-434 / CWE-209 | `create-update-product.ts`, `set-user-address.ts`, `place-order.ts` | **Corregido** (validación MIME/5 MB, regex CP/teléfono y errores controlados) |

---

## 8. Correcciones realizadas en el código fuente

1. **`next.config.mjs`** — Desactivación de `X-Powered-By` e incorporación de cabeceras de seguridad en todas las rutas (`/(.*)`):
   ```js
   const nextConfig = {
     poweredByHeader: false,
     async headers() {
       return [
         {
           source: "/(.*)",
           headers: [
             { key: "X-Frame-Options", value: "DENY" },
             { key: "X-Content-Type-Options", value: "nosniff" },
             { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
             { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
             { key: "X-DNS-Prefetch-Control", value: "off" },
             {
               key: "Content-Security-Policy",
               value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'",
             },
           ],
         },
       ];
     },
   };
   ```

2. **`src/middleware.ts`** — Inclusión de `/profile/:path*` en `config.matcher` para exigir token JWT válido antes de renderizar la vista de perfil.

3. **`src/actions/address/get-user-address.ts` y `src/actions/address/set-user-address.ts`** — Control de propiedad (*anti-IDOR*) con `getServerSession(authOptions)`: solo el propietario autenticado (`sessionUser.id === userId`) o un `admin` (solo lectura) puede consultar la dirección, y `setUserAddress` únicamente persiste sobre `sessionUserId`, validando código postal de 5 dígitos (`/^\d{5}$/`), teléfono (`/^[0-9+\-\s()]{7,20}$/`), longitudes máximas y existencia previa de `deliveryZone`.

4. **`src/actions/user/get-paginated-users.ts`** — Proyección explícita en Prisma:
   ```ts
   select: {
     id: true,
     name: true,
     email: true,
     role: true,
     emailVerified: true,
     image: true,
   }
   ```
   impidiendo que el campo `password` (hash bcrypt) se serialice hacia componentes de servidor/cliente.

5. **`src/actions/product/create-update-product.ts` y `src/actions/order/place-order.ts`** — Validación de `price >= 0` y entero `inStock >= 0`, verificación de extensión (`jpg`, `jpeg`, `png`, `webp`, `avif`), MIME (`image/jpeg`, `image/png`, `image/webp`, `image/avif`) y límite de `5 MB` por imagen, saneamiento de rutas con `path.basename(imgRecord.url)`, y manejo de excepciones controladas con `ProductValidationError` y `OrderValidationError` para no filtrar mensajes internos de Prisma al cliente.

6. **`src/app/(shop)/checkout/ui/PlaceOrder.tsx`** — Corrección funcional detectada durante las pruebas de regresión: al confirmar la orden y ejecutar `clearCart()` antes de completar `router.replace('/orders/' + resp.orderId)`, el efecto secundario redirigía prematuramente a `/empty`. Se corrigió la condición a `if (loaded && cart.length === 0 && !isPlacingOrder)` con `isPlacingOrder` en las dependencias del `useEffect`.

---

## 9. Pruebas de regresión

Después de todas las modificaciones de seguridad y de la corrección en `PlaceOrder.tsx`, se ejecutó la verificación de tipos con `npx tsc --noEmit` (código de salida `0`) y la suite automatizada de 6 pruebas funcionales y de seguridad (`REG-01` a `REG-06`) usando Microsoft Edge en modo *headless* (CDP), peticiones HTTP directas y verificación en PostgreSQL 17.

| ID | Caso de regresión | Resultado observado | Estado |
| --- | --- | --- | :---: |
| `REG-01` | Catálogo, filtro por categoría y cabeceras HTTP de seguridad | `GET /=200`, `GET /category/men=200`, `CSP=true`, `X-Frame-Options=DENY:true`, `X-Content-Type-Options=nosniff:true`, sin `X-Powered-By:true` | **PASS** |
| `REG-02` | Búsqueda de productos y resistencia a XSS / Inyección SQL | Búsqueda normal (`?q=shirt`) ok; payload `<script>alert(1)</script>` escapado; payload `' OR 1=1 --` sin fuga de registros | **PASS** |
| `REG-03` | Autenticación, protección de `/profile` y bloqueo de `/admin` para rol `user` | Redirección anónima (`307` en `/admin`, `/profile`, `/checkout`); perfil cliente `Juan Pérez` accesible autenticado; `/admin/users` bloqueado para `user` | **PASS** |
| `REG-04` | Registro y persistencia de dirección (`setUserAddress`) autenticado | Formulario validado con código postal de 5 dígitos y redirigido a `http://localhost:3000/checkout`; resumen visible | **PASS** |
| `REG-05` | Confirmación de pedido contraentrega (`placeOrder`) y creación de folio | Redirección exitosa a `http://localhost:3000/orders/9460ab43-3247-487b-b5bd-0123209c69cf` (estado *Pendiente de pago / Contraentrega*); verificado en PostgreSQL (`total=112`, `status=PENDING_PAYMENT`, `itemsInOrder=1`, `inStock` decrementado a `4`) | **PASS** |
| `REG-06` | Consulta de `/admin/users` y protección de hashes de contraseña | Acceso `admin` correcto, tabla visible y cero coincidencias de hashes bcrypt (`$2a$`/`$2b$`) en la respuesta | **PASS** |

- **Evidencia consolidada de regresión:** ![Pruebas de regresión](evidencias/act15/08_regression_tests.png)

---

## 10. Conclusiones

La aplicación conjunta de análisis dinámico con **OWASP ZAP 2.17.0** y auditoría manual de código permitió elevar de forma tangible el nivel de seguridad de **Delfi Store**. El escaneo automatizado detectó con rapidez la ausencia de cabeceras de endurecimiento HTTP (`CSP`, `X-Frame-Options`, `X-Content-Type-Options`) y la exposición tecnológica (`X-Powered-By`), fallas que fueron resueltas en `next.config.mjs` y confirmadas mediante la desaparición de las alertas `10038`, `10020`, `10037` y `10021` en el re-escaneo.

Al mismo tiempo, la inspección manual de los *Server Actions* demostró que las herramientas automatizadas no sustituyen la revisión de lógica de negocio: se corrigieron vulnerabilidades de mayor impacto (`VUL-06` a `VUL-09`, incluyendo prevención de IDOR en direcciones y exclusión explícita de hashes de contraseña en `getPaginatedUsers`). Finalmente, la ejecución sistemática de las 6 pruebas de regresión permitió detectar y corregir una condición de carrera en `PlaceOrder.tsx` durante la redirección tras confirmar compra, garantizando que el sistema cumple sus requisitos funcionales de extremo a extremo.

---

## 11. Preguntas de análisis

1. **¿Por qué es importante realizar pruebas de seguridad durante el desarrollo de software?**  
   Porque corregir una falla de seguridad en etapas tempranas cuesta una fracción del esfuerzo que implica remediar una brecha en producción, además de evitar pérdida de integridad en inventario, filtración de datos personales y daño a la continuidad del negocio.

2. **¿Cuál es la diferencia entre una prueba funcional y una prueba de seguridad?**  
   Una prueba funcional verifica que el sistema *haga lo que debe hacer* bajo entradas y flujos esperados (por ejemplo, crear una orden al presionar confirmar compra). Una prueba de seguridad verifica que el sistema *no permita lo que no debe ocurrir* ante entradas maliciosas, accesos no autorizados o manipulaciones de peticiones y respuestas.

3. **¿Qué vulnerabilidad representa el mayor riesgo para tu aplicación y por qué?**  
   Las vulnerabilidades de control de acceso y exposición de datos en *Server Actions* (`VUL-07` IDOR en direcciones y `VUL-08` consulta sin `select` de usuarios incluyendo `password` en `getPaginatedUsers`). Si bien ZAP no las detecta por depender de sesiones autenticadas y lógica interna de servidor, un atacante con sesión activa o acceso interceptado podría leer o sobrescribir direcciones ajenas o exfiltrar hashes de contraseñas.

4. **¿OWASP ZAP encontró todas las vulnerabilidades de tu sistema? Justifica tu respuesta.**  
   No. En el escaneo automatizado sin credenciales OWASP ZAP identificó correctamente problemas visibles en HTTP y respuestas públicas (`10038`, `10020`, `10037`, `10021`, `0`, `2`), pero no detectó la falta de validación `session.user.id === userId` en `getUserAddress`/`setUserAddress`, la omisión de `/profile` en `middleware.ts`, la serialización sin `select` en `getPaginatedUsers` ni el límite de archivos en `createUpdateProduct`. Eso confirma que el análisis automatizado debe complementarse con auditoría de código y pruebas autenticadas.

5. **¿Qué consecuencias podría tener una vulnerabilidad de seguridad en un sistema de inventario?**  
   Podría provocar alteración fraudulenta de precios o cantidades (pedidos con precios manipulados o stock negativo), sobreventa de productos inexistentes, borrado o reemplazo de registros de catálogo por usuarios sin privilegios, robo de datos personales de clientes y denegación operativa del comercio.

6. **¿Por qué es necesario realizar pruebas de regresión después de corregir una vulnerabilidad?**  
   Porque una medida defensiva mal ajustada (por ejemplo, una cabecera `CSP` demasiado restrictiva que bloquee scripts propios de Next.js, un `matcher` de middleware excesivo o una validación estricta en checkout) puede inutilizar funciones críticas del negocio. De hecho, durante nuestra suite de regresión (`REG-05`) fue posible confirmar el flujo completo tras corregir una redirección prematura en `PlaceOrder.tsx`.

7. **¿Qué medidas implementarías para evitar que usuarios no autorizados accedan a información sensible?**  
   Aplicar defensa en profundidad: (a) verificar sesión y rol tanto en el `middleware.ts` como dentro de cada *Server Action* (`getServerSession`), validando propiedad del recurso (`userId === session.user.id`); (b) usar proyecciones explícitas (`select`) en Prisma para nunca incluir contraseñas ni campos sensibles; (c) aplicar mínimo privilegio en consultas y formularios; (d) configurar cabeceras HTTP (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) y HTTPS en despliegue; y (e) evitar mensajes de error técnicos hacia el usuario final.

8. **¿Consideras que tu sistema está listo para ser utilizado por usuarios reales? Justifica tu respuesta con base en las evidencias.**  
   Está preparado para **entorno demostrativo/académico y pruebas piloto controladas**, mas todavía requiere pasos previos antes de producción abierta al público: las evidencias confirman autenticación con `bcryptjs`, control de rutas y roles, mitigación de IDOR, cero alertas críticas/altas en OWASP ZAP y 6/6 pruebas de regresión aprobadas con creación real de pedidos en PostgreSQL. Sin embargo, el re-escaneo de ZAP (*Después*) documenta alertas `10055` (`script-src 'unsafe-inline' 'unsafe-eval'`) y `2` (`Private IP Disclosure` en chunk de `next dev`), además de requerir ejecución en build de producción (`next start` tras resolver reglas de `eslint` preexistentes), CSP con *nonces* estrictos, certificado TLS (`HTTPS`), limitación de tasa en login (`rate limiting`) y confirmación operativa de zonas/políticas del negocio.
