# Delfi Store | Línea base para Verificación y Validación

**ISC-1205 · 9.º A · 5 de noviembre de 2026 · Versión 0.1**

## 1. Contexto y procedencia

En Gestión de Proyectos de Software (SCG-1009, 7.º semestre), el proyecto se documentó como **Tesla | Store** para **Pedidos-Ortiz**. El problema descrito fue la gestión manual de pedidos iniciados por WhatsApp y registrados en libretas o notas, con seguimiento disperso de importes, pagos y entregas. Se toma como antecedente para Delfi Store. La vigencia de esas necesidades y del cliente evaluador debe verificarse mediante entrevista o cuestionario para ISC-1205.

| Entrega anterior | Material aprovechable en ISC-1205 |
| --- | --- |
| U1 Act. 02 · Cédula | Problema, metas, límites y factores de éxito. Revisar con el cliente antes de fijar el alcance. |
| U1 Act. 03 · Convocatoria | Perfil técnico y competencias como antecedentes de roles. |
| U1 Act. 04 · Selección de personal | Criterios de evaluación de personal como antecedente de gestión. |
| U3 Act. 09 · Planeación | WBS, recursos, costos y riesgos como referencia para estimar el trabajo restante de la Actividad 07. |
| U3 Act. 10 · Informe | Dependencias y orden de trabajo como referencia para el cronograma actualizado. |
| U3 Act. 11 · Proyecto | Problema, objetivos y viabilidad como insumos de la Actividad 06. |
| U4 Act. 12 · Contrato | Alcance histórico y mecanismo de aceptación como antecedente. La aceptación de la versión actual requiere evidencia propia. |
| U4 Act. 13 · Práctica | Acta y requisitos RQ-01 a RQ-12, especialmente pp. 41–42, como línea base histórica para trazabilidad. |
| U4 Act. 14 · Proyecto | Problema y objetivos, seis diagramas en pp. 4–9 y capturas en pp. 10–13. Actualizar los modelos para la versión a verificar. Las capturas sirven como evidencia de avance histórico. |

## 2. Conciliación de requisitos y alcance

Los estados reflejan lectura de código y del expediente. La columna de verificación describe evidencia por obtener.

| ID histórico | Estado observado en Delfi Store | Verificación propuesta |
| --- | --- | --- |
| RQ-01 · Catálogo | Hay catálogo y detalle. Revisar el criterio histórico de campos obligatorios por producto. | Inspeccionar fichas con los cinco campos del requisito y probar productos agotados. |
| RQ-02 · Búsqueda y detalle | Hay rutas de búsqueda y producto. | Usar diez productos de prueba y verificar consultas con y sin coincidencias. |
| RQ-03 · Carrito | Hay carrito con cantidades. El servidor calcula el total al confirmar. | Agregar, quitar y cambiar cantidad. Verificar persistencia y contraste con total de servidor. |
| RQ-04 · Checkout | Hay captura de dirección y selección de zona. | Probar campos faltantes, zona inválida y envío correcto. Separar validación del navegador de validación del servidor. |
| RQ-05 · Pago | El expediente histórico contemplaba PayPal. Para ISC-1205 se acordó efectivo contraentrega como único método para pedidos nuevos. | Verificar que el checkout solo ofrezca efectivo y que el servidor rechace transferencia o pago en línea sin crear un pedido. Verificar el registro de cobro y la entrega cuando estén implementados. |
| RQ-06 · Registro de pedidos | La acción registra líneas e importes y compara el total confirmado. CP-001 se comprobó con persistencia simulada. | Ejecutar CP-001 en PostgreSQL y comprobar folio, detalle, total, stock y reintentos. |
| RQ-07 · Gestión de estados | El panel lista pedidos. El flujo histórico tenía pago y envío antes de la entrega. | Acordar transiciones según método de pago y probar permisos, estados válidos, cancelación y reposición. |
| RQ-08 · Administración de productos | Existen alta y edición. Desactivación pendiente de verificar en el catálogo. | Crear, editar y desactivar un producto de prueba. Comprobar qué ve el cliente. |
| RQ-09 · Stock | La acción valida talla y descuenta condicionalmente el stock global. El stock por talla es una ampliación propuesta. | Ejecutar compras concurrentes por la última unidad. Verificar variantes cuando el alcance las incluya. |
| RQ-10 · Seguridad administrativa | Hay control de sesión y rol en middleware y acciones. | Probar acceso anónimo, cliente, administrador y revocación de rol en acciones del servidor. |
| RQ-11 · Despliegue | Se propuso una vista previa privada para la escuela. | Abrir la demo desde la MacBook fuera de la red doméstica y ejecutar un pedido ficticio. |
| RQ-12 · Manuales | El expediente histórico los plantea como entregables. | Recorrer el manual de usuario y reproducir la instalación con el manual técnico. |

### Decisiones de alcance

- **D-01 · Pago. Confirmada por el usuario.** Efectivo contraentrega en la versión actual. Una integración de pago electrónico podrá evaluarse más adelante, únicamente en sandbox si se requiere para pruebas. La validación del cliente evaluador forma parte de la Actividad 09.
- **D-02 · Cliente confirmado por el alumno el 17/11/2026.** El negocio debe identificarse como Tienda Ortiz y su representante es Zoila Ortiz. El docente de ISC-1205 es MTI. Raúl Cruz Romero. Las necesidades operativas, zonas y criterios de aceptación se contrastarán con la cliente mediante entrevista. La identificación del cliente y docente procede de la respuesta del alumno en este chat.
- **D-03 · Inventario.** Confirmar si se exige disponibilidad independiente por talla en el primer incremento. Conservar la distinción entre el modelo actual y el propuesto.

## 3. Plan de trabajo para la materia actual

| Incremento | Documentación y evidencia | Trabajo técnico |
| --- | --- | --- |
| 1 · Definición | Actualizar la Actividad 06 desde el problema histórico. Comparar los cuatro diagramas con Prisma y la operación acordada. Preparar el plan maestro y los casos de la Actividad 05 con sus plantillas. | Verificar instalación, compilación y base de pruebas. Ejecutar CP-001 y casos de catálogo, carrito y permisos. |
| 2 · Verificación | Actividad 07 con cronograma y costo actualizados, pantallas y código. Actividad 08 con capturas completas. Actividad 09 con entrevista, requisitos verificables y evidencia de validación. | Resolver defectos de los requisitos comunes y desarrollar el pago y los estados según el alcance confirmado. |
| 3 · Modelado | Actividad 10 con actualización del proyecto, diagramas UML y tres aserciones. Actividad 11 con diez requisitos analizados y trazados a técnicas de verificación. | Ejecutar el escenario modelado y actualizar trazabilidad y regresión. |
| 4 · Validación | Registrar casos ejecutados, defectos y correcciones. Preparar evidencia de aceptación, manuales y cierre conforme aparezcan las consignas de los temas V y VI. | Desplegar demo privada y validar en dispositivos. Registrar versión, entorno y resultados. |

Para cada cambio, registrar **requisito → caso de prueba → versión → resultado → evidencia → defecto**, cuando corresponda. Usar datos ficticios. Separar observaciones de revisión, resultados con simulación y resultados de extremo a extremo. Incorporar firmas y aceptación cuando exista evidencia.

Las consignas verificadas y sus plantillas se recogen en la [guía de entregables de ISC-1205](entregables-verificacion-validacion.md).

## 4. Seguimiento del 17 de noviembre de 2026

La Unidad II tiene un [plan maestro de pruebas](actividad-05-plan-maestro.md), el caso CP-001 con resultados de integración y el borrador de la Actividad 06. Para cerrar la unidad faltan revisión del alumno, maquetación con las plantillas y logotipos, PDF y las evidencias que correspondan a la entrega.

El alumno confirmó que el material de la Actividad 15 se elaboró con Antigravity usando este proyecto. Se conserva como antecedente técnico. El avance de las unidades sigue la secuencia de las consignas de ISC-1205.

| Unidad | Estado del expediente | Pendiente inmediato |
| --- | --- | --- |
| II · Pruebas | Plan maestro y caso de integración redactados. Proyecto con cuatro diagramas en borrador. | Revisar consistencia de diagramas con la versión, detallar casos pendientes y preparar PDF con formatos oficiales. |
| III · Verificación | Requisitos históricos y diferencias documentados. | Entrevista o cuestionario con evidencia, requisitos actuales validados, costo y cronograma revisados, pantallas completas. |
| IV · Modelado | Diagramas históricos disponibles como insumo. | Caso de uso y secuencia de prueba crítica con tres aserciones, análisis de diez requisitos y trabajos específicos de las actividades 12 y 13. |
| V · Implementación | Existe informe complementario de seguridad. | Repetir casos para el ciclo actual y confirmar las consignas que apliquen. |
| VI · Validación | Criterios de salida propuestos. | Aceptación del evaluador, cierre, seguimiento de defectos y cambios conforme a las consignas. |

En el producto, la siguiente función operativa pendiente es la gestión administrativa del pedido contraentrega. Debe permitir preparación, entrega con registro de cobro y cancelación con reposición una sola vez, con permisos comprobados en el servidor. Los casos CP-010 y CP-011 del plan guiarán su implementación.
