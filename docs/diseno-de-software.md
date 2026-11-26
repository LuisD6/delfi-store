# Delfi Store | Diseño de software

**Versión 0.1 · 4 de noviembre de 2026 · Propuesta para revisión**

## 1. Encargo y alcance

Delfi Store es un proyecto escolar de comercio electrónico para una tienda de ropa con operación local en Tlapa de Comonfort, Guerrero. El primer objetivo es demostrar el flujo completo desde el catálogo hasta la entrega. El segundo es habilitar ese mismo flujo para clientes reales cuando existan datos operativos y se cumplan los criterios de salida.

| Participante | Necesidad |
| --- | --- |
| Cliente | Buscar ropa, elegir talla, conocer el total y consultar su pedido desde el celular. |
| Operador de tienda | Mantener productos y existencias, preparar pedidos, registrar cobros y gestionar entregas o cancelaciones. |
| Desarrollador | Trabajar en la PC y verificar cambios en un entorno de prueba reproducible. |
| Evaluador escolar | Abrir una demo desde la MacBook y seguir el recorrido con datos ficticios. |

**Alcance propuesto para el MVP.** Catálogo, cuenta, carrito, entrega en zonas configuradas, efectivo contraentrega, inventario por talla y panel de pedidos. Transferencia, tarjeta, retiro, envíos fuera de la zona y promociones quedan para incrementos posteriores. Antes de la venta real, el responsable del negocio debe confirmar zonas, tarifas, tratamiento de impuestos, datos de soporte y política de cancelación. La demo usará tarifas ficticias identificadas como tales.

## 2. Punto de partida

| Área | Estado observado | Cambio necesario |
| --- | --- | --- |
| Compra | El carrito calcula los importes y la acción de servidor los persiste. | Cotizar en el servidor y revalidar al confirmar. |
| Inventario | El producto contiene stock global y lista de tallas. Se lee el stock y después se descuenta. | Administrar variantes con stock propio y descuento condicional. |
| Operación | Existe listado de pedidos. El pago en línea tiene un botón sin integración. | Implementar transiciones operativas y habilitar solo métodos disponibles. |
| Entrega técnica | La compilación intentó descargar fuentes y falló. Lint y el chequeo de tipos también reportaron errores. | Resolver los bloqueos y exigir compilación, lint, tipos y pruebas en cada entrega. |
| Datos | Las fotos nuevas se escriben en disco local y el seed elimina datos. | Separar fixtures de demo y usar almacenamiento persistente para fotos. |

## 3. Requisitos y criterios de aceptación

| ID | Requisito | Criterio verificable |
| --- | --- | --- |
| RF-01 | Explorar catálogo y elegir una variante. | Una búsqueda devuelve los productos correspondientes. Una talla sin stock aparece como agotada y no se puede confirmar. |
| RF-02 | Cotizar y crear un pedido autenticado. | Con una variante de $150 y envío de $30 en una configuración de demo sin recargo fiscal, el servidor calcula $180 MXN. Si se envía $1 como total confirmado, se rechaza la solicitud y el stock se conserva. Si cambió el precio tras la cotización, se pide una nueva confirmación. |
| RF-03 | Reservar existencias y aceptar reintentos seguros. | Con una unidad y dos clientes, solo uno obtiene el pedido. Si el cliente repite la misma solicitud tras perder la respuesta, recibe el mismo folio. |
| RF-04 | Operar la entrega y el cobro. | El operador puede pasar un pedido a preparación y luego entregarlo registrando el cobro en efectivo. El cliente puede ver el nuevo estado desde su cuenta. |
| RF-05 | Cancelar y reponer stock. | Cancelar antes de entregar devuelve las cantidades a sus variantes una sola vez. Repetir la cancelación conserva el stock. |
| RF-06 | Limitar el acceso a pedidos y operaciones. | Un cliente no puede consultar el pedido ajeno ni llamar directamente a una acción administrativa. Un operador con permiso revocado pierde acceso en su siguiente operación protegida. |
| RF-07 | Gestionar catálogo e inventario. | Un operador puede editar una variante y cargar una foto. La foto sigue disponible tras un nuevo despliegue y el precio de pedidos anteriores se conserva. |
| RF-08 | Presentar una demo privada. | Una MacBook fuera de la red de casa abre la demo con acceso autorizado. Se puede crear y operar un pedido ficticio aunque la PC de desarrollo esté apagada. |

| ID | Atributo de calidad | Evidencia requerida |
| --- | --- | --- |
| RC-01 | Usabilidad | Completar catálogo, carrito, checkout y consulta del pedido en Safari de iPhone y MacBook y en Chrome de Android. En móvil, los controles principales son utilizables y no hay desplazamiento horizontal a 360 px de ancho. |
| RC-02 | Seguridad | HTTPS en entornos remotos, secretos fuera de Git, límites de intentos de autenticación y validación de permisos en el servidor. Las pruebas incluyen acceso cruzado y llamadas directas a acciones. |
| RC-03 | Recuperación | Restaurar una copia de PostgreSQL en un entorno aislado y comprobar que el catálogo, el último pedido incluido y sus movimientos de inventario coinciden con la copia. Documentar frecuencia y responsable antes de producción. |
| RC-04 | Mantenibilidad | Instalar desde el archivo de bloqueo, aplicar migraciones sobre una base limpia y pasar compilación, lint, tipos y pruebas. Cada cambio de alcance actualiza su requisito y su evidencia. |

## 4. Arquitectura propuesta

Se conserva una aplicación Next.js con módulos por responsabilidad y PostgreSQL mediante Prisma. Un solo despliegue de aplicación reduce el mantenimiento para una tienda pequeña y permite confirmar pedidos e inventario en una misma transacción.

```mermaid
flowchart LR
    Cliente["Cliente · navegador"] --> UI["Next.js · tienda y panel"]
    Operador["Operador · navegador"] --> UI
    UI --> Casos["Acciones del servidor · catálogo, cuentas, pedidos e inventario"]
    Casos --> DB[("PostgreSQL · Prisma")]
    Casos --> Fotos["Almacenamiento persistente de fotos"]
```

- **Presentación.** Reutilizar rutas y componentes actuales. Zustand mantiene la selección del carrito. El servidor devuelve la cotización y el resultado definitivo.
- **Aplicación.** Las acciones existentes validan la sesión y la entrada y llaman a las operaciones de cotización, confirmación o gestión. La confirmación recibe variantes, cantidades, datos de entrega, referencia de cotización y clave de reintento.
- **Persistencia.** Prisma aplica migraciones y transacciones. Las operaciones del panel consultan permisos vigentes. La base de datos es la fuente de precios, tarifas, stock y estados.

### Modelo de datos

| Entidad | Diseño |
| --- | --- |
| Producto y variante | El producto conserva descripción, categoría y fotos. Cada variante tiene talla y stock no negativo. La combinación producto y talla es única. |
| Pedido y líneas | El pedido registra comprador, método, total, estado y clave de reintento única por comprador. Las líneas guardan variante, talla, cantidad y precio unitario aplicado. La dirección y tarifa se guardan con los valores usados al confirmar. |
| Movimiento de inventario | Registra variante, cantidad, motivo y pedido. Unicidad por pedido, variante y motivo para los movimientos de confirmación y cancelación. |
| Historial del pedido | Registra estado anterior, nuevo estado, usuario responsable, fecha y motivo de cancelación. |

La migración añadirá variantes y conservará los pedidos existentes. El stock global histórico no indica el reparto entre tallas. Para un catálogo real, el operador deberá cargar y verificar ese reparto antes de habilitar ventas. Los importes nuevos se representarán en centavos de MXN. La conversión de importes históricos requiere comparar totales antes y después en una copia de la base.

### Confirmación y ciclo de vida del pedido

1. Validar usuario, cantidades enteras positivas, variantes activas y zona de entrega. Consolidar líneas repetidas de una misma variante.
2. Resolver la clave de reintento por usuario. La misma clave y el mismo contenido devuelven el pedido anterior. Si el contenido cambia, rechazar el uso de esa clave.
3. Recalcular el importe desde PostgreSQL. Si difiere de la última cotización aceptada, devolver el nuevo total y pedir confirmación.
4. En una transacción, descontar cada variante únicamente cuando el stock cubra la cantidad y guardar el pedido, las líneas y los movimientos. Si falla algún descuento, revertir la operación completa.
5. El operador mueve el pedido de **Recibido** a **En preparación** y después a **Entregado**. La entrega registra el cobro contraentrega en la misma operación. Desde Recibido o En preparación se puede pasar a **Cancelado**, con motivo y reposición en la misma transacción. Entregado y Cancelado son estados finales para este alcance.

## 5. Entornos y verificación

| Entorno | Uso y datos |
| --- | --- |
| PC Windows | Desarrollo local, migraciones y pruebas con datos ficticios. |
| Demo privada | URL HTTPS con control de acceso y base independiente. Datos ficticios y credenciales de prueba fuera del repositorio. Acceso desde MacBook, iPhone y Android. |
| Producción | Base, secretos, usuarios y fotos separados de la demo. Migraciones revisadas y copia recuperable antes de cada cambio de datos. |

**Pruebas por nivel.** Pruebas unitarias para cotización, redondeo y transiciones. Pruebas de integración con PostgreSQL para concurrencia, reversión, reintentos, permisos y migraciones. Prueba de extremo a extremo para pedido contraentrega, consulta por el cliente y entrega desde el panel. Registrar versión, dispositivo, requisito, resultado y evidencia de cada prueba de aceptación.

**Criterio de salida de demo.** Compilación, lint y tipos en verde. RF-01 a RF-08 verificados con datos de prueba. Recorrido completo probado desde una MacBook fuera de la red local y desde los móviles disponibles.

**Criterio de salida de producción.** Además de las pruebas de demo, confirmar catálogo e inventario reales, zonas, precios, impuestos, contacto, aviso de privacidad y políticas. Verificar la restauración de datos, el acceso de operadores y una compra controlada en el entorno de producción antes de abrir al público.

## 6. Orden de entrega

1. **Base técnica.** Resolver compilación, lint y tipos. Actualizar dependencias afectadas y preparar datos de prueba seguros. Entrega verificable con RC-04.
2. **Compra e inventario.** Implementar cotización en servidor, migración de variantes, descuento atómico y reintentos. Entrega verificable con RF-01 a RF-03.
3. **Operación.** Implementar estados, cancelación, cobro, permisos y gestión de catálogo. Entrega verificable con RF-04 a RF-07.
4. **Demo y piloto.** Desplegar la vista previa privada, ejecutar pruebas por dispositivo y registrar resultados. La publicación comercial se decide con los criterios de producción.

## 7. Referencias y vínculo académico

Se tomó **ISO/IEC/IEEE 29148:2018** como referencia para identificar requisitos y vincularlos con aceptación. **ISO/IEC 25010:2023** orientó la selección de atributos de calidad verificables. Se consultaron los resúmenes oficiales y se aplicaron de forma proporcional al tamaño del proyecto. Una evaluación formal de conformidad queda fuera de esta fase. [Ingeniería de requisitos](https://www.iso.org/standard/72089.html) · [Modelo de calidad del producto](https://www.iso.org/standard/78176.html)

La retícula **ISIC-2010-224**, especialidad en Ingeniería de Software, sirve de contexto académico. Ingeniería de Requerimientos se refleja en el alcance y la trazabilidad. Arquitectura y diseño de software se refleja en los módulos y el modelo de datos. Verificación y Validación se refleja en las pruebas y criterios de salida. Gestión de Proyectos de Software se refleja en el orden de entrega.
