# Plan maestro de pruebas de Delfi Store

**PP-DS-001 · Versión 0.1 · 17 de noviembre de 2026 · Borrador para revisión**

Instituto Tecnológico Superior de la Montaña  
Ingeniería en Sistemas Computacionales · 9.º A  
Verificación y Validación del Software · ISC-1205  
Tema II · Pruebas · Actividad 05  
Alumno y responsable del proyecto · José Luis Casarez Ortiz  
Docente · MTI. Raúl Cruz Romero  
Cliente · Tienda Ortiz, representada por Zoila Ortiz  
Entrega prevista · PDF individual, nombre Apellido_Nombre_U2_Act_05.pdf

## Historial de cambios

| Fecha | Versión | Cambio | Responsable |
| --- | --- | --- | --- |
| 17/11/2026 | 0.1 | Integración del alcance contraentrega, estrategia, recursos, criterios, secuencia y trazabilidad. | Codex, como apoyo de elaboración. Revisión pendiente del alumno. |

## Introducción y objetivo

Este plan organiza la verificación de la tienda y la validación de su uso por el cliente evaluador. Busca obtener evidencia de que los pedidos conservan importes correctos, las existencias permanecen consistentes y cada usuario accede únicamente a las operaciones permitidas.

Los campos se basan en la consigna de la Actividad 05 y en los apartados identificados en los anexos del profesor. La maquetación con los formatos originales y logotipos se realizará antes de exportar el PDF. [Consigna de la Actividad 05](https://moodle.itsm-tlapa.edu.mx/mod/assign/view.php?id=81166)

## Alcance del proyecto y del plan

El producto permite consultar ropa, registrarse, usar el carrito, capturar una dirección y confirmar pedidos con efectivo contraentrega. El operador debe gestionar su preparación, cobro, entrega y cancelación. El pago electrónico queda como ampliación opcional de pruebas en sandbox, de acuerdo con la decisión del alumno.

Se probarán catálogo, búsqueda, autenticación, carrito, dirección, cotización, registro de pedidos, inventario y acceso administrativo. La verificación de entrega y cancelación comenzará cuando estén implementadas sus acciones. Las métricas de rendimiento se medirán en el entorno declarado y se acordarán con el evaluador antes de usarlas como criterio de aceptación.

Las operaciones de pagos electrónicos y los envíos fuera del alcance local se registran como trabajo futuro. Los ensayos técnicos de este plan utilizan información ficticia y una base de pruebas.

## Artefactos y módulos

| Artefacto | Uso |
| --- | --- |
| Línea base y requisitos RQ-01 a RQ-12 | Origen del comportamiento esperado y registro de cambios de alcance. |
| Actividad 06 | Problema, objetivos y diagramas de la versión a evaluar. |
| Código y migraciones de Prisma | Identificación de la implementación y las reglas de persistencia. |
| Casos de prueba y bitácora de ejecución | Pasos, datos, resultados y referencias a evidencias. |
| Registro de defectos | Severidad, reproducción, corrección y repetición del caso. |
| Informe de cierre y aceptación | Resultados del ciclo y validación del cliente evaluador. |

Los módulos a evaluar son GUI pública, cuentas y sesión, carrito, checkout, pedidos, panel administrativo y persistencia. La documentación técnica se comprobará reproduciendo instalación y migraciones. El manual de usuario se comprobará recorriendo compra y operación desde sus instrucciones.

## Estrategia

| Nivel o técnica | Aplicación | Evidencia |
| --- | --- | --- |
| Revisión estática | Comparar requisitos y diagramas con el código. Ejecutar tipos, lint y compilación. | Registro de comandos, versión y salida. |
| Integración | Acciones con Prisma y PostgreSQL. Probar importes, reversión y competencia por stock. | Datos iniciales y finales, resultado de las aserciones y folio ficticio. |
| Sistema y caja negra | Compra desde navegador con inicio de sesión real. Probar datos válidos, faltantes y límites. | Capturas completas, entradas y resultado observado. |
| Seguridad funcional | Acceso anónimo, cliente, administrador, pedido ajeno y métodos de pago alterados. | Respuestas y comprobación de ausencia de efectos indebidos. |
| Compatibilidad y GUI | PC, Safari de iPhone y MacBook y Chrome de Android. | Dispositivo, navegador y versión, pasos y captura. |
| Regresión | Repetir los casos afectados por cada cambio y el recorrido de compra antes de entregar. | Comparación por versión y ciclo. |
| Aceptación | El cliente evaluador verifica catálogo, compra, consulta y operación de pedidos. | Lista de aceptación revisada y fecha. |

## Recursos, roles y ambientes

| Recurso o rol | Responsabilidad |
| --- | --- |
| Alumno | Revisar requisitos, preparar datos, ejecutar o supervisar pruebas, analizar defectos y preparar la entrega. |
| Zoila Ortiz, representante de Tienda Ortiz | Confirmar necesidades y criterios y validar los resultados de aceptación. |
| Codex | Apoyar elaboración, implementación y ejecución técnica, registrando el alcance real de cada comprobación. |
| PC Windows | Desarrollo local con Node, dependencias bloqueadas, Prisma y PostgreSQL. |
| MacBook, iPhones y Androids del alumno | Compatibilidad y recorridos en dispositivos. |
| Base temporal de pruebas | Productos, cuentas y direcciones ficticias. Anotar puerto y conexión sin publicar secretos. |
| Demo privada | Pruebas remotas cuando el despliegue esté disponible. |

Un mismo alumno asume desarrollo y pruebas. La revisión del cliente evaluador aporta una segunda comprobación de aceptación. Antes de cada ejecución se registrarán la revisión de Git, los archivos modificados, las versiones de las herramientas y el navegador. El estado actual del repositorio debe acompañar las evidencias para identificar el código evaluado.

## Criterios de entrada, aprobación y salida

**Entrada.** Base de pruebas identificada, datos ficticios cargados, aplicación accesible, requisitos del caso definidos y valores iniciales registrados. Una prueba de navegador requiere el permiso de acceso correspondiente.

**Aprobación de cada caso.** El resultado y los efectos persistidos coinciden con lo esperado. Los errores controlados conservan la integridad de pedido y existencias. El resultado ejecutado con sesión simulada se identifica como integración.

**Salida del ciclo de prueba.** Todos los casos prioritarios aplicables están ejecutados y se dispone de evidencia. Los fallos críticos de acceso, importes o integridad bloquean la aceptación. Cada defecto corregido tiene repetición de prueba. Los casos pendientes o bloqueados se incluyen en el informe con su causa.

**Salida hacia demo escolar.** Tipos, lint y compilación aprobados, compra completa desde navegador y funcionamiento de los requisitos de la versión presentada. Los modelos describen esa versión o identifican explícitamente las ampliaciones propuestas.

**Salida hacia operación real.** Además de la demo, verificar cobro y entrega, cancelación con reposición, inventario real, respaldo recuperable y reglas de operación validadas por el negocio.

## Suspensión y reanudación

Suspender la ejecución si se desconoce la base conectada, falta el ambiente, la migración falla o el sistema no permite alcanzar la precondición del caso. Una falla crítica suspende los escenarios que dependan de su corrección. Reanudar al resolver y registrar la causa, preparar datos consistentes y repetir los casos afectados.

## Cronograma por dependencias

Las fechas se asignarán después de confirmar la disponibilidad del alumno y el calendario de entrega. Las duraciones son estimaciones iniciales por bloque, sujetas a defectos encontrados.

| Bloque | Trabajo | Estimación | Condición de inicio |
| --- | --- | --- | --- |
| B1 | Revisar línea base, problema, diagramas y criterios. | 1–2 sesiones de 60 minutos | Documentación histórica disponible. |
| B2 | Preparar entorno, datos y ejecutar compra y accesos. | 2 sesiones de 60 minutos | B1 y acceso al ambiente. |
| B3 | Corregir y comprobar cobro, entrega y cancelación. | 3–5 sesiones de 60 minutos | Casos diseñados y acciones implementadas. |
| B4 | Regresión, dispositivos e informe. | 2 sesiones de 60 minutos | Defectos bloqueantes corregidos. |
| B5 | Revisión con evaluador y PDF. | 1 sesión de 60 minutos | Evidencias y resultados disponibles. |

## Riesgos y contingencias

| Riesgo observado | Efecto | Tratamiento |
| --- | --- | --- |
| Permiso del navegador bloqueado | Impide completar pruebas por interfaz. | Registrar bloqueo y reanudar cuando el usuario habilite el acceso. |
| Proceso local detenido | Tienda inaccesible. | Comprobar PostgreSQL y Next.js antes de ejecutar. |
| Función prevista pendiente | Impide probar estados y reposición. | Implementar con su caso de prueba antes del cierre. |
| Evidencia anterior sin ejecución reproducible | Reduce la capacidad de repetir el resultado. | Identificar su procedencia y repetir los casos del ciclo actual. |
| Diferencias entre modelo histórico y Prisma | Puede invalidar criterios. | Conservar requisitos históricos y registrar el cambio de diseño correspondiente. |

## Trazabilidad y estado de casos

| Caso | Requisitos | Escenario y resultado esperado | Estado de evidencia |
| --- | --- | --- | --- |
| CP-001 | RQ-03, RQ-06 | Total manipulado rechazado con reversión. Total correcto persiste pedido y líneas. | Integración aprobada el 05/11/2026. [Registro detallado](actividad-05-caso-cotizacion.md). |
| CP-002 | RQ-01, RQ-02 | Catálogo con campos completos y búsqueda de diez productos, sin coincidencias y detalle válido. | Pendiente en el ciclo actual. |
| CP-003 | RQ-03 | Agregar, modificar, quitar y recargar conserva cantidades y resumen correctos. | Pendiente en el ciclo actual. |
| CP-004 | RQ-04 | Dirección incompleta y zona inválida son rechazadas. Dirección válida llega al resumen. | Pendiente en el ciclo actual. |
| CP-005 | RQ-05, RQ-06 | Checkout permite contraentrega. Acción rechaza transferencia y pago en línea. | Rechazo de métodos aprobado por integración el 05/11/2026. Interfaz pendiente. |
| CP-006 | RQ-09 | Dos confirmaciones por una unidad generan un pedido y stock cero. | Integración aprobada el 05/11/2026. Repetir tras cambios de inventario. |
| CP-007 | RQ-09 | Cantidad cero, negativa, fraccionaria o talla no disponible se rechazan sin modificar stock. | Pendiente. |
| CP-008 | RQ-06, RQ-10 | Sin sesión y con pedido ajeno se deniega acceso. | Rechazo sin sesión aprobado por integración. Consulta ajena pendiente. |
| CP-009 | RQ-10 | Cliente no puede ejecutar cambios administrativos, incluido acceso directo a la acción. | Pendiente en el ciclo actual. |
| CP-010 | RQ-07 | Operador prepara y entrega, registrando efectivo y fecha de cobro. | Pendiente de implementación y prueba. |
| CP-011 | RQ-07, RQ-09 | Cancelar repone stock una vez. Un segundo intento y solicitudes concurrentes conservan el resultado. | Pendiente de implementación y prueba. |
| CP-012 | RQ-06 | Reintentar una confirmación tras perder respuesta devuelve el mismo folio. | Pendiente de implementación y prueba. |
| CP-013 | RQ-08 | Crear, editar y desactivar producto actualiza lo visible en catálogo. | Pendiente. |
| CP-014 | RQ-11, RQ-12 | Reproducir instalación, abrir demo remota y completar manual de compra y operación. | Pendiente. |

Los escenarios pendientes son un catálogo de pruebas para desarrollar con los campos de la plantilla. CP-001 contiene el caso detallado disponible. Para los siguientes se registrarán identificador, objetivo, precondiciones, datos, pasos, resultado esperado, obtenido, estatus, observaciones, responsable y fecha.

## Defectos, informe y métricas

Cada defecto registra ID, caso, versión, entorno, precondición, pasos, esperado, observado, evidencia, severidad, responsable, estado y repetición. Usar estados Abierto, En corrección, Listo para repetir y Cerrado. Cerrar únicamente al pasar el caso correspondiente.

El informe registra casos planeados, ejecutados, aprobados, fallidos y bloqueados. Calcular cobertura de requisitos como requisitos con caso ejecutado sobre requisitos aplicables, y aprobación como casos aprobados sobre ejecutados. Los porcentajes de ciclos con sesión simulada y de navegador se reportarán por separado. Registrar cantidades y denominadores para que las métricas sean verificables.

## Aprobaciones

| Participante | Validación | Estado |
| --- | --- | --- |
| Alumno y responsable | Revisa alcance, casos y recursos. | Pendiente. |
| Zoila Ortiz por Tienda Ortiz | Valida necesidades y aceptación del sistema. | Pendiente. |
| MTI. Raúl Cruz Romero | Revisa los entregables de ISC-1205. | Pendiente. |

## Antecedente de la Actividad 15

El archivo actividad-15-seguridad.md, elaborado con Antigravity según el alumno, describe cambios de seguridad y seis regresiones el 13/11/2026. La imagen 08_regression_tests.png consolida resultados y un folio. Se leyó el informe y se inspeccionó la imagen el 17/11/2026. Esa revisión verifica el contenido del registro. La repetición de sus pruebas queda pendiente en este ciclo.
