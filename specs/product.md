# Producto

> **Provisional** (2027-01-01). Lo supuesto sobre plazos y deudas se confirma con All Fresco. Investigación en [research.md](research.md).
> **A** = acordado con Andrés · **P** = propuesta sin confirmar · **H** = hipótesis por validar con un cliente real.

## TL;DR
Bloque será un sistema administrativo inteligente basado en agentes: ellos preparan el trabajo y la persona lo revisa y lo acepta. La primera versión va sin agentes, que llegan como segunda capa. Empieza por las distribuidoras de Venezuela y después seguirá con Latinoamérica. El caso base es All Fresco, una marca de ajo que vende a supermercados y empieza con restaurantes. El dolor más probable es no saber quién debe, cuánto y por qué un pago no cuadra (**H**). Construimos primero la base: negocio, equipo, productos, inventario, clientes y pedidos.

## Visión
**El trabajo de la persona es decidir, no escribir.** Queremos que pase el 90 % de su tiempo en Bloque viendo reportes y aceptando lo que los agentes prepararon. No siempre se podrá: lo que un agente no resuelva se hace a mano. (**A**)

| Capa | Qué es | Cuándo |
|---|---|---|
| 1. Sistema | Los módulos de la primera versión, usados a mano | Ahora (**A**) |
| 2. Agentes | Preparan el trabajo sobre esos mismos módulos, y la persona acepta, corrige o rechaza | Más adelante (**A**) |

La primera versión es sencilla en alcance, no en calidad: todo lo que se construye va a producción y tiene que funcionar muy bien. (**A**)

**Qué prepararán los agentes (A)**, sin orden ni fecha. Cada uno tendrá su spec:
- **Carga:** productos y clientes a partir de un Excel o una foto.
- **Pedidos:** un pedido a partir de un texto, un audio o una foto.
- **Cobranza:** qué deuda cubre un pago y el recordatorio para quien debe.
- **Reportes:** qué pasó, qué no cuadra y qué conviene decidir.

## Problema
Todo es **H** hasta hablar con All Fresco:
- Lo que deben los clientes está repartido entre Excel, WhatsApp y papeles.
- Los pagos llegan tarde y sin decir qué facturas cubren.
- Las devoluciones se descubren al cobrar, y no hay prueba de lo que se entregó.

## Cliente
- **Quién paga:** el dueño de una distribuidora pequeña en Venezuela (**H** el tamaño).
- **Quién lo usa:** el dueño y sus vendedores. All Fresco tiene vendedores. Un negocio sin ellos funciona igual: vende el dueño (**A**). Falta saber si chofer y administración necesitan entrar.

## Solución (primera versión)
Se construye por módulos. Hechos Negocio y equipo, Productos e Inventario. Ahora, Clientes, Pedidos y Pagos, sin esperar a All Fresco: con ellos toca evaluar la interfaz. Inventario y Productos salen a los clientes junto con Pedidos. (**A**, 2027-01-01)

| # | Módulo | Qué resuelve | Estado |
|---|---|---|---|
| 1 | Negocio y equipo | El dueño registra su negocio e invita a sus vendedores | Spec aprobada |
| 2 | Productos | Qué vende el negocio, a qué precio, qué insumos lleva y cuánto gana con cada uno. Crear productos aguanta cortes de luz y de internet | Spec aprobada |
| 3 | Clientes | A quién le vende el negocio, quién lo atiende y a qué plazo paga. Después, sucursales | Spec aprobada |
| 4 | Inventario | Qué insumos se compran, a qué proveedor, cuánto queda y cuánto cuesta. Cargar y sacar aguantan cortes. Después, lotes y vencimientos | Spec aprobada |
| 5 | Pedidos | Qué vendedor vendió qué y a quién. Se confirma solo si hay inventario, y aguanta cortes de internet. Entregar lo descuenta | Diseño y plan aprobados |
| 6 | Pagos | Qué se debe, qué venció y qué se recibió, pedido a pedido | Diseño y plan aprobados |

### Módulo 1: negocio y equipo
**Modelo (A)**
- **Usuario:** la persona que inicia sesión. Nombre, apellido y correo.
- **Negocio:** nombre, tipo y datos fiscales opcionales (razón social, RIF y domicilio fiscal). Son opcionales porque muchos negocios empiezan sin registro fiscal. (**A**)
- **Miembro:** une a un usuario con un negocio y guarda su rol y su estado. Un usuario puede ser miembro de varios negocios con roles distintos.
- **Invitación:** correo, rol, estado, caducidad y quién la envió. Existe antes que la cuenta del invitado.

**Reglas** (detalle en [01-business-and-team.md](01-business-and-team.md))
- El rol vive en Miembro, nunca en Usuario. (**A**)
- El dueño también puede vender, sin un segundo perfil. (**A**)
- Se entra con correo y un código OTP, sin contraseña. (**A**)
- Al aceptar la invitación se crea el Miembro activo. Si la persona no tenía cuenta, también se crea su Usuario. (**A**)
- La invitación solo la acepta el correo invitado. (**A**)
- Caduca a los 7 días. Mientras esté vigente, al mismo correo no se le envía otra; se reenvía si caducó o no se pudo enviar. (**A**)
- Si caducó o se canceló, se crea una nueva. (**A**)
- Un miembro que se va queda inactivo: no entra, y sus ventas siguen a su nombre. (**A**)
- Un negocio siempre tiene al menos un dueño activo. (**A**)
- Hay dos roles fijos, dueño y vendedor. Los socios son dueños. El dueño accede a todo. Lo que puede hacer el vendedor se concreta en cada módulo. (**A**)
- Un dueño puede hacer dueño a un vendedor desde la aplicación, sin otra invitación. (**A**)
- Ningún dueño le quita el rol ni el acceso a otro: cada dueño renuncia desde su propia sesión. (**A**)

## Operación de ejemplo
María registra "Distribuidora Caracas" e invita a Luis, con su correo, como vendedor. Luis recibe "Distribuidora Caracas te invita como vendedor", abre el enlace y acepta. Escribe el código OTP que le llega a ese mismo correo y completa su nombre. Queda como vendedor activo.

**Cuando sale mal:** Luis abre el enlace con otra cuenta abierta. No puede aceptar con ella: ve para qué correo es la invitación y cambia de cuenta.

## Diferencia
**La visión (A):** la persona acepta trabajo ya preparado, en vez de cargarlo a mano. Llega con la segunda capa: la primera versión todavía no se diferencia por esto.

**H:** pensado para quien vende fresco a cadenas, con cobro lento, devoluciones y merma. Los competidores que leímos se centran en bebidas y camiones. El módulo 1 no diferencia el producto: lo tiene cualquier sistema.

## Reglas del país
La primera versión **no emite facturas (A)**. Emitirlas exigirá un medio autorizado por el SENIAT cuando rija la nueva norma, hacia el 19-04-2027. Detalle en [research.md](research.md).

## Común y propio de esta vertical
| Parece común a cualquier negocio | Propio de las distribuidoras |
|---|---|
| Usuario, Negocio, Miembro, Invitación, Producto | Cliente que es otra empresa, con sucursales, crédito y entregas |

## Fuera de alcance
De la primera versión. Todo es **P**, salvo lo marcado:
- Agentes: son la segunda capa (**A**).
- Emitir facturas: depende de un proveedor autorizado. La facturación electrónica va después de la primera versión (**A**).
- Permisos editables por vendedor: bastan dos roles hasta que alguien lo pida. Después de la primera versión, probablemente habrá un rol de contable, con acceso a las finanzas y no a los usuarios (**H**).
- Otros tipos de negocio: primero, distribución.

## Negocio
- **Precio:** sin definir. Referencia: Movilprofit publica 30 y 50 €/mes.
- **Primer cliente:** All Fresco (**P**).
- **Métrica de éxito:** sin definir.

## Riesgos e hipótesis
| Hipótesis | Si es falsa | Qué veríamos en la primera versión |
|---|---|---|
| Cobrar y cuadrar pagos es el dolor principal | Hay que buscar otro dolor antes del módulo 6 | El dueño no mira quién le debe |
| Pagarían por saber quién debe y cuánto | No hay producto que vender | Lo usan gratis, pero no pagan |
| Las distribuidoras pequeñas tienen vendedores que usarían la app | El módulo 1 se queda solo con el dueño | Nadie envía invitaciones |
| La gente confía en lo que prepara un agente y lo acepta | La segunda capa no ahorra tiempo | No se ve todavía: se prueba con el primer agente |

## Preguntas abiertas
- ¿El chofer y administración necesitan su propio rol?
- Las demás preguntas para All Fresco están en [research.md](research.md).

## Mapa de specs
Provisional hasta elegir stack y arquitectura.

| Spec | Prefijo | Depende de |
|---|---|---|
| [`01-business-and-team.md`](01-business-and-team.md) | TEAM | |
| [`02-products.md`](02-products.md) | PROD | 01, 04 |
| [`03-clients.md`](03-clients.md) | CLI | 01 |
| [`04-inventory.md`](04-inventory.md) | INV | 01 |
| [`05-orders.md`](05-orders.md) | ORD | 02, 03, 04 |
| [`06-payments.md`](06-payments.md) | PAY | 03, 05 |
| [`07-backups.md`](07-backups.md) | BAK | |
| `06-payments.md` | PAY | 05 |
