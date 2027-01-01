# Glosario

> Cómo habla el usuario y cómo se llama en el sistema. Si una palabra no está aquí, se añade antes de usarla en código.

| El usuario dice | Código | Tabla | Qué es | No confundir con |
|---|---|---|---|---|
| Negocio | `Business` | `businesses` | La distribuidora que usa Bloque. Es quien nos paga | `Client`: a quien le vende el negocio, aunque también sea una empresa |
| Razón social | `legalName` | | Nombre legal del negocio | Nombre comercial (`name`): el que ven el equipo y los invitados |
| RIF | `taxId` | | Identificador fiscal del negocio en Venezuela. Opcional. Una letra y 9 números | |
| Domicilio fiscal | `fiscalAddress` | | Dirección del negocio ante el SENIAT | |
| Usuario | `User` | `users` | La persona que inicia sesión | `Member`: esa persona dentro de un negocio concreto |
| Color de perfil | `profileColor` | | Fondo de las iniciales de una persona. Se guarda en `users` y es el mismo en todos sus negocios | |
| Miembro, equipo | `Member` | `members` | Une a un usuario con un negocio. Guarda rol y estado | `User` |
| Dueño, socio | rol `owner` | | Miembro con acceso a todo. También puede vender | Un tipo de usuario: el rol depende del negocio |
| Vendedor | rol `seller` | | Miembro que vende para el negocio | `Client` |
| Invitación | `Invitation` | `invitations` | Propuesta a un correo para unirse a un negocio con un rol. Guarda quién la envió | `Member`: solo existe cuando se acepta |
| Cliente | `Client` | `clients` | La empresa que compra al negocio: un supermercado o un restaurante | `Business`: nuestro cliente |
| Vendedor asignado | `seller` | | El miembro que atiende a un cliente. También puede ser un dueño | Rol `seller`. El autor de un pedido, que no cambia |
| Plazo | `creditDays` | | Días que tiene el cliente para pagar desde la entrega. Vacío: paga al entregar | |
| Cambio de cliente | `ClientChange` | `client_changes` | Quién registró o editó un cliente, o cambió quién lo atiende, cuándo y qué decía antes | Cambio de producto |
| Producto | `Product` | `products` | Lo que vende el negocio, con su precio actual en dólares | `Material`: lo que compra para hacerlo. La línea del pedido, que guarda el precio de ese día |
| Insumo de un producto | `ProductMaterial` | `product_materials` | Cuánto lleva una unidad del producto de un insumo | `PurchaseLine`: cuánto se compró |
| Insumo | `Material` | `materials` | Lo que el negocio compra para hacer sus productos: ajo, mallas, etiquetas | `Product`: lo que vende. No se llama `Supply` porque se parece a `Supplier` |
| Proveedor | `Supplier` | `suppliers` | A quien el negocio le compra insumos | `Client`: a quien le vende |
| Compra, carga | `Purchase` | `purchases` | Insumos que entraron un día, con su moneda y su tasa. El proveedor es opcional | `Order`: lo que un cliente le compra al negocio |
| Línea de la compra | `PurchaseLine` | `purchase_lines` | Un insumo de la compra: cómo viene, contenido, cantidad y precio pagado | `Material` |
| Medida | `measure` | | En qué se cuenta un insumo: kilos (`kg`) o unidades (`unit`) | Cómo viene |
| Cómo viene | `packaging` | | Saco (`sack`), caja (`box`), suelto (`loose`) o paquete (`pack`) | Medida |
| Contenido | `content` | | Cuántos kilos o unidades trae cada saco, caja o paquete. Suelto es 1 | `packages`: cuántos sacos, cajas o paquetes llegaron |
| Salida, sacar | `StockOut` | `stock_outs` | Insumo que se fue sin venderse, con su motivo | Una venta: la resta el pedido al entregarse |
| Cambio de inventario | `StockChange` | `stock_changes` | Quién guardó, corrigió, anuló o deshizo algo del inventario, cuándo y qué decía antes | El movimiento: la compra o la salida |
| Cambio de producto | `ProductChange` | `product_changes` | Quién creó, editó, dejó de vender o recuperó un producto, cuándo y qué decía antes | Cambio de inventario |
| Tasa | `ExchangeRate` | `exchange_rates` | Bolívares por dólar o por euro que publica el BCV un día | La tasa de una compra, que se copia y no cambia |
| Pedido | `Order` | `orders` | Lo que un cliente compra, con su autor. Nunca se borra | Factura: Bloque no la emite en la primera versión |
| Línea del pedido | `OrderLine` | `order_lines` | Un producto del pedido, con cantidad y precio copiado | `Product` |
| Número del pedido | `code` | | Iniciales del cliente y un contador de todo el negocio: `MLC-122` | `number`: solo el contador |
| Apartado | `reserved` | | Lo que llevan los pedidos sin entregar. Se calcula y no tiene tabla | Lo que ya salió |
| Disponible para vender | `available` | | Lo que queda menos lo apartado | `Stock`: lo que hay en el almacén |
| Pago | `Payment` | `payments` | Lo que un cliente paga de un solo pedido entregado, con su moneda, su tasa, su método y su día | Un cobro general del cliente: no existe |
| Método de pago | `method` | | Efectivo (`cash`), transferencia (`transfer`), pago móvil (`mobile_payment`) o Zelle (`zelle`) | La moneda del pago |
| Falta, debe | `owed` | | Lo entregado menos lo pagado. Se calcula y no tiene tabla | El total del pedido |
| Insumo de una línea | `OrderLineMaterial` | `order_line_materials` | Lo que llevaba el producto al venderse. Copia que no cambia | `ProductMaterial`: lo que lleva hoy |
| Ajuste | `OrderAdjustment` | `order_adjustments` | Corrige un pedido ya entregado, con nota | Editar el pedido |
| Devolución | ajuste `return` | | Volvió mercancía | `correction`: se anotó mal y no volvió nada |
| Por enviar | | | Producto, compra, salida, cliente o pedido guardado solo en el dispositivo, sin sincronizar | Pedido `pending`: confirmado por el servidor y sin entregar |
| Inventario, lo que queda | `Stock` | | Cuánto queda de un insumo. Se calcula con sus movimientos y no tiene tabla | `Material` |
| Historial | `OrderEvent` | `order_events` | Cada cambio de un pedido: quién, cuándo, qué y nota | `OrderAdjustment`: cambia lo que se debe |

## Estados
| Entidad | Estados |
|---|---|
| `Member` | `active`, `inactive` |
| `Invitation` | `pending`, `accepted`, `cancelled`. No se guardan `expired`, que se calcula con `expires_at`, ni `failed`, que es una `pending` sin `emailed_at`: su correo no se pudo enviar |
| `Order` | `pending`, `delivered`, `cancelled` |
| `Purchase`, `StockOut` | `active`, `cancelled` (anulada, se ve tachada), `undone` (deshecha, no se ve) |
| `Payment` | `active`, `cancelled` (anulado, se ve tachado y no suma) |
| `Product`, `Material` | `active`, `archived`. Un `Material` también puede estar `undone`: nació en una compra que se deshizo, no se ve y su nombre queda libre |
