# Actividad 05 | Caso de prueba de cotización

| Campo del formato | Registro |
| --- | --- |
| Identificador y nombre | CP-001 · Rechazar un total de compra alterado |
| Objetivo | Verificar RF-02. El importe que confirma el cliente debe coincidir con el cálculo del servidor. El servidor toma el precio y envío de la base de datos. |
| Precondiciones | Base de pruebas, cliente autenticado y variante disponible. Producto de $150.00 MXN, una unidad talla M, zona de $30.00 MXN y efectivo contraentrega. La versión actual aplica el 16% configurado en el código. |
| Datos de entrada | Identificador real del producto de prueba, cantidad 1, talla M, dirección válida y total alterado de $1.00 MXN. En el control, total confirmado de $204.00 MXN. |
| Resultado esperado | Con $1.00 se rechaza la confirmación y se revierte el descuento de inventario. Con $204.00 se guarda un pedido con subtotal de $150.00, impuesto de $24.00, envío de $30.00 y precio unitario de $150.00. |
| Resultado obtenido | En PostgreSQL 17 local, con las tres migraciones aplicadas sobre una base temporal, $1.00 fue rechazado. El stock quedó en 2 y se guardaron cero pedidos. Con $204.00 se guardaron los importes esperados, la dirección y el pedido contraentrega sin pagar. El stock bajó a 1. |
| Estatus | Pasó la prueba de integración de la acción de servidor con Prisma y PostgreSQL. Se simuló la sesión. Queda pendiente el recorrido desde navegador con inicio de sesión real. |
| Observaciones | El rechazo protege al usuario si el importe del carrito quedó desactualizado. El supuesto fiscal de esta prueba reproduce la configuración de desarrollo. |
| Responsable y fecha | Codex · ejecución local del 5 de noviembre de 2026. |

## Pasos

1. Cargar los datos y anotar el stock inicial.
2. Con sesión de cliente, invocar la confirmación con los datos de entrada y el total alterado.
3. Comprobar el rechazo, consultar los pedidos de la cuenta y verificar que el stock coincida con el valor inicial.
4. Repetir con el total de $204.00.
5. Abrir el folio y cotejar los importes, el precio unitario y la disminución de una unidad. Guardar evidencia de ambas solicitudes y del estado final.

Fuente de los campos. [Actividad 05 en Moodle](https://moodle.itsm-tlapa.edu.mx/mod/assign/view.php?id=81166)

## Comprobaciones adicionales de la misma ejecución

| Escenario | Resultado |
| --- | --- |
| Confirmación sin sesión | Rechazada. |
| Transferencia y pago en línea enviados a la acción | Ambos rechazados. Cero pedidos y stock inicial intacto. |
| Dos confirmaciones simultáneas con una unidad restante | Una confirmación tuvo éxito, la otra se rechazó por inventario y el stock terminó en cero. |
