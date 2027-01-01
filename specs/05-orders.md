# 05 · Pedidos

> Qué se vendió, a quién, quién lo vendió y si ya se entregó. Parte de [product.md](product.md).
> Diseño y plan aprobados por Andrés el 2026-12-31 y el 2027-01-01, sin esperar a All Fresco.

## Objetivo
Luis abre a Supermercado El Ávila y toca "Nuevo pedido". Ya viene lo mismo de la última vez: cambia dos cantidades, lo revisa y lo confirma. La mercancía queda apartada. Al entregarla, sale del almacén y el cliente la debe.

## Reglas: crear

### ORD-01 · Un pedido es de un cliente y lleva al menos un producto
Cada producto va una sola vez, con una cantidad entera mayor que cero. Queda quién lo creó, y eso no cambia.

### ORD-02 · Empieza igual que el último pedido del cliente
No cuenta uno cancelado ni los productos que ya no se venden. Se cambian cantidades, se quitan productos o se agregan otros.

### ORD-03 · Guardar pide revisar antes
"Revisar pedido" muestra los productos con su cantidad, el total y cómo paga. "Confirmar pedido" lo guarda. Entregar y cancelar también enseñan qué va a pasar antes de confirmar.

### ORD-04 · El pedido copia el precio y lo que lleva cada producto
Un cambio posterior del precio o de los insumos del producto no lo toca. Si el precio cambió entre que se escribió y se guardó, no se guarda: se dice cuál cambió y cuánto vale ahora.

### ORD-05 · Crear aparta la mercancía
Sigue en el almacén, pero no está disponible para vender. Disponible es lo que queda menos lo apartado.

### ORD-06 · Solo se confirma si alcanza
Lo comprueba el servidor, aunque dos personas vendan a la vez: entra la que llega primero. Si no alcanza, el pedido no se crea y se dice para cuántos alcanza de cada producto.

### ORD-07 · El número es único en todo el negocio
Las iniciales de hasta tres palabras del nombre del cliente, o las dos primeras letras si es una sola, y un contador que siempre aumenta: `MLC-122`, `SEA-123`. No cambia si el cliente cambia de nombre. Lo pone el servidor.

### ORD-08 · Crear un pedido aguanta un corte
Queda "por enviar", sin número, como en INV-32. La pantalla dice que todavía no está confirmado. Lo escrito a medias se conserva por cliente. Un cliente creado sin conexión no aparece para venderle hasta que se envía.

### ORD-09 · Repetir el envío no crea dos pedidos
El identificador se crea en el dispositivo. Si llega el mismo con otro contenido, se rechaza.

## Reglas: cambiar

### ORD-10 · Un pedido sin entregar se corrige
Cambian los productos y las cantidades, y lo apartado se ajusta. Los productos que ya estaban conservan su precio; los nuevos toman el de hoy. Uno entregado o cancelado no se corrige.

### ORD-11 · Entregar descuenta la mercancía
Sale del almacén ese día, que siempre es hoy. El pedido copia el plazo del cliente, y desde entonces se debe. Vence ese mismo día más el plazo.

### ORD-12 · Si recibió menos, se debe lo que recibió
Se escribe cuánto recibió de cada producto, nunca más de lo pedido. El resto vuelve a estar disponible. Si no recibió nada, no es una entrega: se deja pendiente o se cancela.

### ORD-13 · Cancelar pide el motivo
Solo un pedido sin entregar. La mercancía vuelve a estar disponible. Queda en la lista como cancelado, con su día. No se puede deshacer.

### ORD-14 · Corregir, entregar y cancelar necesitan conexión
Cambian algo que otra persona pudo tocar. Si dos lo cambian, gana la primera y a la segunda se le pide recargar.

### ORD-15 · Nada se borra y todo queda en el historial
Crear, corregir, entregar y cancelar: qué, cuándo y quién, con el total antes y después.

## Reglas: ver

### ORD-16 · La lista dice lo justo
Día en que se creó, cliente con su número, estado y total. Un pedido entregado dice siempre su día y cuánto le falta para vencer o cuánto lleva vencido, con la fecha. Lo demás, con "Ver".

### ORD-17 · Se filtra por estado y se busca por cliente o número
Todos, por entregar, por cobrar y pagados. También se ven en columnas, con las mismas tres divisiones y sin arrastrar. El dispositivo recuerda la vista elegida.

### ORD-18 · El vendedor ve los pedidos de sus clientes
También los que creó otra persona. El dueño los ve todos. Lo ajeno responde "no encontrado". Quien ve un pedido puede corregirlo, entregarlo y cancelarlo.

### ORD-19 · Sacar mercancía apartada se permite
Si se dañó, ya no está. El pedido se conserva, y al entregar se comprueba que alcance: si no, se entrega menos.

## Cuando sale mal
| Situación | Qué pasa |
|---|---|
| Luis y Ana venden las últimas 40 mallas a la vez | Entra el primer pedido. Al otro se le dice para cuántas alcanza |
| Luis vendió sin conexión y ya no alcanza | El pedido vuelve con el motivo para corregirlo o descartarlo |
| María cambió el precio mientras Luis escribía | No se guarda: se dice el precio nuevo y se revisa otra vez |
| Se entrega un pedido que otro acaba de cancelar | No se guarda y se pide recargar |

## Fuera de alcance
- Cobrar: va en `06-payments.md`.
- Ajustar un pedido entregado (devolución o error). Falta diseñarlo.
- Descuentos, impuestos y facturas.
- Entregar por partes en varios días.
- Avisar, al sacar mercancía, de que estaba apartada. Falta diseñarlo.

## Code

- Pantallas: `apps/web/src/app/app/[businessId]/orders/`. Lista y columnas en `components/OrdersBoard/`; crear y corregir en `components/OrderForm/`; entregar en `components/DeliverForm/`; cancelar en `components/CancelForm/`.
- Sin conexión (ORD-08, ORD-09): `apps/web/src/app/app/[businessId]/outbox/` y `apps/web/src/app/app/[businessId]/orders/useSale.ts`.
- API: `apps/api/src/modules/orders/`.
- Base de datos: `supabase/migrations/20270101150000_create_orders.sql` a `20270101155000_sell_what_is_available.sql`.
- Tests: `apps/web/src/app/app/[businessId]/orders/*.test.ts`, `apps/api/src/modules/orders/*.test.ts`, `supabase/tests/orders.test.sql` y `supabase/tests/concurrency.sh`.
