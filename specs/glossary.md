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
| Producto | `Product` | `products` | Lo que vende el negocio, con su precio actual en dólares | La línea del pedido, que guarda el precio de ese día |
| Pedido | `Order` | `orders` | Lo que un cliente compra, con su autor. Nunca se borra | Factura: Bloque no la emite en la primera versión |
| Línea del pedido | `OrderLine` | `order_lines` | Un producto del pedido, con cantidad y precio copiado | `Product` |
| Ajuste | `OrderAdjustment` | `order_adjustments` | Corrige un pedido ya entregado, con nota | Editar el pedido |
| Devolución | ajuste `return` | | Volvió mercancía | `correction`: se anotó mal y no volvió nada |
| Por enviar | | | Producto, cliente o pedido guardado solo en el dispositivo, sin sincronizar | Pedido `pending`: confirmado por el servidor y sin entregar |
| Inventario | `Stock` | `stock` | Cantidad disponible de un producto | `Product` |
| Historial | `OrderEvent` | `order_events` | Cada cambio de un pedido: quién, cuándo, qué y nota | `OrderAdjustment`: cambia lo que se debe |

## Estados
| Entidad | Estados |
|---|---|
| `Member` | `active`, `inactive` |
| `Invitation` | `pending`, `accepted`, `cancelled`. No se guardan `expired`, que se calcula con `expires_at`, ni `failed`, que es una `pending` sin `emailed_at`: su correo no se pudo enviar |
| `Order` | `pending`, `delivered`, `cancelled` |
| `Product`, `Client` | `active`, `archived` |
