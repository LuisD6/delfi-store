# Delfi Store

**Instituto Tecnológico Superior de la Montaña**  
Ingeniería en Sistemas Computacionales · 9.º A  
Verificación y Validación del Software · ISC-1205  
Tema II · Pruebas · Subtema 2.6 · Plan de pruebas  
Actividad 06 · Proyecto  
Alumno · José Luis Casarez Ortiz  
Docente · MTI. Raúl Cruz Romero  
Cliente · Tienda Ortiz, representada por Zoila Ortiz  
Versión de trabajo · 4 de noviembre de 2026

> Portada de trabajo. Incorporar los logotipos institucionales oficiales y confirmar el subtema y los datos requeridos antes de exportar a PDF.

> La [línea base de verificación y validación](linea-base-verificacion-validacion.md) documenta el antecedente de séptimo semestre y las decisiones pendientes de validación. El flujo local contraentrega se presenta como propuesta.

## Introducción

Delfi Store es una aplicación web de venta de ropa para una operación local en Tlapa de Comonfort. Retoma el proyecto Tesla | Store, documentado para Pedidos-Ortiz en Gestión de Proyectos de Software, y continúa su desarrollo en Verificación y Validación. La primera versión usa efectivo contraentrega como único método de pago. El pago electrónico queda como ampliación opcional para pruebas en sandbox.

## Índice

1. [Planteamiento del problema](#1-planteamiento-del-problema)
2. [Objetivo general](#2-objetivo-general)
3. [Objetivos específicos](#3-objetivos-específicos)
4. [Justificación](#4-justificación)
5. [Diagrama de casos de uso](#5-diagrama-de-casos-de-uso)
6. [Diagrama entidad-relación](#6-diagrama-entidad-relación)
7. [Diagrama relacional](#7-diagrama-relacional)
8. [Diagrama de estados](#8-diagrama-de-estados)

## 1. Planteamiento del problema

El cliente actual se identifica como Tienda Ortiz y está representado por Zoila Ortiz. El expediente anterior utilizaba el nombre Pedidos-Ortiz y describe pedidos recibidos principalmente por WhatsApp y anotados en libretas o notas. El cálculo de importes y el seguimiento de pagos y entregas se realizaban manualmente. Este antecedente orienta el diseño y será contrastado con Zoila Ortiz durante el levantamiento de requisitos.

La aplicación registra pedidos y ofrece un panel para consultarlos. La revisión inicial detectó que el servidor guardaba importes enviados por el navegador, que las existencias se registraban por producto y que el panel carecía de acciones para cerrar una entrega o cancelar un pedido. Estos problemas dificultan asegurar cuánto debe cobrar el operador, cuántas unidades quedan de cada talla y qué pedidos siguen pendientes.

## 2. Objetivo general

Diseñar y verificar una tienda web que permita registrar pedidos de ropa con importes calculados en el servidor y dar seguimiento a su preparación, entrega o cancelación.

## 3. Objetivos específicos

- Validar la talla, la cantidad y la zona al confirmar el pedido.
- Calcular el importe con precios y tarifas de la base de datos y solicitar una nueva confirmación si cambia el total mostrado.
- Controlar existencias por talla y recuperar unidades cuando se cancela un pedido.
- Registrar la preparación, entrega y cobro de pedidos contraentrega.
- Diseñar casos de prueba trazables y registrar sus resultados con evidencia.

## 4. Justificación

Una tienda local puede gestionar el catálogo y los pedidos desde el mismo panel. Un total verificable reduce discrepancias al cobrar. El stock por talla evita ofrecer una combinación agotada. El historial permite reconstruir la entrega o cancelación. Para la materia, estos comportamientos ofrecen escenarios reproducibles con datos ficticios en la PC y, al desplegar la demo, en la MacBook y los móviles.

Los cuatro diagramas describen el **MVP propuesto**. El código actual ya incluye catálogo, cuentas, carrito y pedidos. El inventario por variante y el ciclo operativo representados aquí forman parte del diseño pendiente.

## 5. Diagrama de casos de uso

```mermaid
flowchart LR
  C["Cliente"]
  O["Operador"]
  subgraph S["Delfi Store"]
    A(["CU-01 · Consultar catálogo"])
    B(["CU-02 · Confirmar pedido"])
    D(["CU-03 · Consultar pedido propio"])
    E(["CU-04 · Gestionar catálogo y stock"])
    F(["CU-05 · Preparar pedido"])
    G(["CU-06 · Entregar y registrar cobro"])
    H(["CU-07 · Cancelar pedido"])
    I(["Validar y calcular total"])
    J(["Reponer existencias"])
    B -. "«include»" .-> I
    H -. "«include»" .-> J
  end
  C --- A & B & D
  O --- E & F & G & H
```

En CU-02 el cliente tiene sesión, carrito y zona válida. Un pedido exitoso genera un folio y descuenta existencias. Una cotización diferente requiere confirmación. En CU-07 el operador tiene permiso y el pedido está recibido o en preparación. Una cancelación válida registra el motivo y repone las unidades una vez.

## 6. Diagrama entidad-relación

```mermaid
erDiagram
  CATEGORIA ||--o{ PRODUCTO : agrupa
  PRODUCTO ||--o{ VARIANTE : ofrece
  PRODUCTO ||--o{ FOTO : muestra
  USUARIO ||--o{ PEDIDO : realiza
  PEDIDO ||--|{ LINEA : contiene
  VARIANTE ||--o{ LINEA : identifica
  PEDIDO ||--|| DIRECCION_PEDIDO : conserva
  ZONA ||--o{ DIRECCION_PEDIDO : cubre
  PEDIDO ||--o{ MOVIMIENTO : origina
  VARIANTE ||--o{ MOVIMIENTO : afecta
  PEDIDO ||--|{ HISTORIAL : registra
  USUARIO ||--o{ HISTORIAL : ejecuta
```

## 7. Diagrama relacional

```mermaid
flowchart LR
  C["Categoria · PK id"]
  P["Producto · PK id · FK categoriaId"]
  F["Foto · PK id · FK productoId"]
  V["Variante · PK id · FK productoId · UQ productoId + talla"]
  U["Usuario · PK id"]
  Z["Zona · PK id"]
  O["Pedido · PK id · FK usuarioId · UQ usuarioId + claveReintento"]
  L["Linea · PK id · FK pedidoId · FK varianteId"]
  A["DireccionPedido · PK id · FK pedidoId única · FK zonaId"]
  M["Movimiento · PK id · FK pedidoId · FK varianteId"]
  H["Historial · PK id · FK pedidoId · FK usuarioId"]
  P --> C
  F & V --> P
  O --> U
  L & M --> V
  L & M & H & A --> O
  H --> U
  A --> Z
```

PK identifica la fila, FK referencia otra tabla y UQ impone unicidad. Cada línea conserva talla, cantidad y precio aplicado. Pedido conserva subtotal, impuestos, envío y total. Movimiento impone unicidad por pedido, variante y motivo para confirmar y reponer una sola vez. El historial conserva estados, fecha y responsable.

## 8. Diagrama de estados

```mermaid
stateDiagram-v2
  [*] --> Recibido: Confirmar y descontar stock
  Recibido --> EnPreparacion: Iniciar preparación
  EnPreparacion --> Entregado: Entregar y registrar cobro
  Recibido --> Cancelado: Registrar motivo y reponer stock
  EnPreparacion --> Cancelado: Registrar motivo y reponer stock
  Entregado --> [*]
  Cancelado --> [*]
```

Fuente de la estructura de entrega. [Actividad 06 en Moodle](https://moodle.itsm-tlapa.edu.mx/mod/assign/view.php?id=81167)
