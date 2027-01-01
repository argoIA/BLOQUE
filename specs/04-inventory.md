# 04 · Inventario

> El dueño carga lo que compra, sabe cuánto queda y cuánto le cuesta. Parte de [product.md](product.md).
> Diseño y plan aprobados por Andrés el 2026-12-29.

## Objetivo
María compra 10 sacos de ajo a Agro Mérida y los carga con su precio. Bloque le dice a cuánto le sale el kilo, cuánto queda y si el proveedor subió el precio. Si un saco se daña, lo saca y ve cuánto perdió.

## Reglas: qué se guarda

### INV-01 · Un insumo es lo que se compra para hacer productos
Tiene nombre, forma de venir (saco, caja, suelto o paquete) y medida: kilos o unidades. Nace en su primera compra. Dos insumos del mismo negocio no se llaman igual, sin distinguir mayúsculas ni acentos. Cargar un nombre que ya existe suma a ese insumo. Si el nombre se parece a otro, se sugiere usarlo.

### INV-02 · La medida de un insumo no cambia
Lo que se mide en kilos no se carga por unidades, ni al revés.

### INV-03 · Un proveedor es opcional y no se repite
Se registra solo al escribirlo en una compra. Dos proveedores del mismo negocio no se llaman igual, con el criterio de INV-01.

### INV-04 · Lo que queda y el costo salen de los movimientos
Los movimientos son compras, salidas y, cuando exista Pedidos, ventas. No se guarda un total aparte. El costo es el promedio ponderado: cada compra se mezcla con lo que quedaba, y una salida no lo cambia. Los movimientos cuentan por su fecha. En el mismo día, primero las compras y después las salidas, cada una por el orden en que se guardó.

### INV-05 · El dinero se guarda exacto
Con decimales, nunca en coma flotante. Cabe hasta un millón de millones, con 8 decimales como máximo. Una compra conserva la moneda, el precio que se pagó y la tasa. Los costos se comparan y se muestran en dólares.

## Reglas: cargar

### INV-06 · Hay una sola forma de cargar
Se piden proveedor, insumo, cómo viene, fecha, moneda, contenido, precio y cantidad. Sin proveedor también se guarda. Con un solo insumo se guarda en esa pantalla. Con varios, se revisa la lista antes.

### INV-07 · La cantidad, el contenido y el precio son mayores que cero
Se escribe con coma o con punto. `1.500` es mil quinientos, y `1.500,50` lleva decimales. En una compra repetida, la cantidad vacía significa que ese insumo no llegó. Debe llegar al menos uno.

### INV-08 · La fecha es hoy o un día anterior
Viene puesta la de hoy, en la hora de Venezuela.

### INV-09 · Se paga en dólares o en bolívares
En bolívares se elige la tasa: dólar BCV, euro BCV u otra, que se escribe. Cambiar de moneda convierte los precios escritos y lo avisa. Volver a la moneda anterior recupera el precio original si no se tocó. El costo en dólares es el precio en bolívares entre la tasa elegida. Con euro BCV se supone un precio en dólares cobrado a la tasa del euro (falta que Andrés lo confirme).

### INV-10 · La tasa del BCV se consulta sola
Una vez al día, y se guarda con su fecha y su fuente. Se usa la del día de la compra. Si es un día pasado que no está guardado, se busca en el historial y se guarda también. Si ese día no se publicó, como un domingo, se usa la última anterior. Si la consulta falla, se usa la última guardada y se dice de qué día es. Si falla o la del día aún no salió, se vuelve a consultar pasados 30 minutos. Una tasa que salta un solo día y vuelve a su valor se toma por un error de la fuente y se usa la anterior. Si no hay ninguna anterior a la compra, se pide escribirla.

### INV-11 · Comprar otra vez a un proveedor trae sus insumos
Con el último precio en dólares. Si se paga en bolívares, el precio se deja vacío. Se recuerdan la moneda y el tipo de tasa.

### INV-12 · Una carga a medias no pasa sola a otro proveedor
Si hay cantidades escritas y se elige otro proveedor, se pregunta: seguir con la carga, pasarla al otro o descartarla. Salir de la pantalla la conserva. Descartarla pide confirmación. Quitar un insumo de la lista se puede recuperar.

### INV-35 · Cargar desde la ficha de un proveedor lo trae puesto
Con sus insumos, como en INV-11. Si hay otra carga con cantidades, se pregunta como en INV-12.

### INV-13 · Una carga sin proveedor propone el costo promedio
Si el insumo ya existe. Se puede aceptar o escribir otro precio.

### INV-14 · Repetir el envío no carga dos veces
El identificador se crea en el dispositivo. Si llega el mismo con otro contenido, se rechaza: nada se pierde en silencio.

## Reglas: sacar

### INV-15 · Sacar pide insumo, cantidad y motivo
Los motivos son "Se dañó", "Lo devolví" y "Otra cosa". El último exige una nota. La cantidad se escribe en kilos, en unidades o en la forma en que viene, como sacos.

### INV-16 · No se saca más de lo que queda
Lo comprueba el servidor, aunque dos personas saquen a la vez.

### INV-17 · Antes de sacar se ve cuánto cuesta
Se muestra cuánto queda después y el valor de lo que sale, al costo promedio.

## Reglas: corregir

### INV-18 · Una compra se corrige entera
Proveedor, fecha, moneda, tasa, contenido, cantidades y precios. También se quita uno de sus insumos. De una salida se corrige la cantidad.

### INV-19 · Ninguna corrección deja el inventario en negativo
Ni ahora ni en ningún día pasado. Si pasa, no se guarda y se dice por qué: cuánto salió ya, o que ese día todavía no había mercancía.

### INV-20 · Anular deja el movimiento tachado
Pide confirmación y dice qué cantidad cambia. No cuenta en el inventario ni en el historial de precios. Solo vuelve si se deshace justo después (INV-21).

### INV-21 · Deshacer revierte lo último que se guardó
Cargar, sacar, corregir, anular o dejar de usar. Se ofrece justo después de guardar y pide confirmación. Si fue una carga o una salida, desaparece de la pantalla. Si fue una corrección o una anulación, el movimiento queda como estaba. No se puede si otro cambio posterior depende de él. Cada persona deshace lo último que guardó ella.

### INV-22 · Cada cambio guarda quién, cuándo y qué decía antes
Nada se borra de la base de datos.

### INV-23 · Si dos personas corrigen lo mismo, gana la primera
A la segunda se le pide recargar.

## Reglas: ver

### INV-24 · Un insumo avisa cuando queda poco
En la cantidad que elija el dueño. Si no la elige, cuando queda la quinta parte de lo que había tras la última compra. Los que tienen poco salen primero. La lista muestra el insumo con su proveedor, cuánto está disponible para vender, cuánto hay en el almacén, con lo apartado (INV-36), y su costo: el total de lo que hay en el almacén y, debajo, el costo promedio por kilo o por unidad. Los totales de la lista suman el total en mercancía. Arriba van ese total y, en la computadora, de cuántos insumos queda poco.

### INV-25 · La ficha de un insumo muestra sus movimientos
Cuánto hay disponible, apartado y en el almacén, costo promedio, valor, los pedidos que lo tienen apartado, último precio de cada proveedor, del más barato al más caro, y los movimientos. Cada movimiento dice en la tabla la fecha, qué fue y la cantidad. "Ver" abre el resto: precio, tasa, persona, nota, qué decía antes y "Corregir". En un pedido entregado, abre el pedido.

### INV-26 · Cada proveedor tiene su historial de precios
Por insumo, con el precio de cada compra por kilo o unidad y cuánto cambió frente a la anterior del mismo proveedor. No cuentan las compras anuladas. La lista de proveedores dice la última compra y cuántos de sus últimos precios subieron o bajaron. En su ficha, "Ver" abre cada compra, con "Corregir".

### INV-27 · Se avisa cuando un proveedor sube el precio
Al escribirlo y al guardar. Si con el costo nuevo un producto deja menos ganancia, se dice cuánto y se ofrece revisar su precio (PROD-07).

### INV-28 · Un insumo se puede dejar de usar
Sale de las listas y del total, conserva su historial y se puede recuperar. No se puede mientras lo use un producto activo ni mientras lo tenga apartado un pedido. Volver a comprarlo lo recupera.

### INV-29 · Con más de 10 insumos o proveedores aparece un buscador
No distingue mayúsculas ni acentos.

### INV-36 · Lo apartado está en el almacén, pero no se vende
Lo apartado es lo que llevan los pedidos sin entregar. Disponible para vender es lo que hay en el almacén menos lo apartado, y nunca menos de cero. Un icono de información explica qué es lo apartado. La ficha dice qué pedidos lo tienen, con su cliente, solo al dueño.

## Reglas: permisos

### INV-30 · Solo un dueño activo cambia el inventario
Cargar, sacar, corregir, anular, deshacer y dejar de usar. A un vendedor, el servidor se lo rechaza.

### INV-31 · El vendedor ve cuánto queda, sin costos
Ve el insumo, cuánto está disponible y apartado, cuánto hay en el almacén y si queda poco. El servidor no le envía costos, valores, proveedores ni movimientos.

## Reglas: sin conexión

### INV-32 · Cargar y sacar aguantan un corte
Lo guardado queda en el dispositivo como "por enviar", sigue ahí si se apaga y se envía una sola vez al volver la conexión con la app abierta. Se envía en el orden en que se guardó. La pantalla dice cuántos cambios faltan. Si el servidor rechaza uno, se dice por qué y se puede corregir o descartar. Si un insumo cargado sin conexión ya existía, lo que espera pasa a usar el que ya estaba. Cada usuario ve solo lo suyo, en su negocio. Sin conexión se puede ir entre Inicio, Inventario, Productos, cargar, sacar y crear un producto con lo último que se vio.

- **De cuándo es el dato.** Sin conexión, Inicio, Inventario, la ficha del insumo, sacar y Productos dicen una vez cuándo dio el servidor lo que se ve: "Según la última conexión, hoy a las 15:10". También sale si el equipo cree tener red pero no llega a Bloque. Se quita cuando llegan datos nuevos.
- **Lo mío ya cuenta.** Lo que falta por enviar suma y resta en listas, fichas, formularios y en los avisos de Inicio, y se dice aparte: "Sin enviar: −20 kg". Lo rechazado no cuenta. Ningún cambio cuenta dos veces, aunque se pierda la respuesta: el servidor dice cuáles tiene ya. Un insumo nuevo sin enviar sale en la lista, sin ficha.
- **Lo que no se puede saber no se inventa.** Una carga sin enviar no cambia el costo de un insumo que ya lo tiene: se ve el confirmado y se avisa de que no la cuenta.
- **Si dos salidas chocan, entra la primera que llega** y la otra se rechaza con su motivo, aunque se hiciera antes. Confirmado por Andrés el 2026-12-30.
- Si vuelve la conexión con un formulario abierto, lo escrito se queda.

### INV-33 · Corregir, anular, deshacer y dejar de usar necesitan conexión
Cambian algo que otra persona pudo tocar.

### INV-34 · Salir con cambios sin guardar pregunta antes
Al sacar, corregir una compra o una salida y editar un insumo o un producto, si se cambió algo y se toca un enlace para salir. Cerrar o recargar la página también avisa. El botón de atrás del navegador pregunta igual y, si se confirma, lleva a donde lleva "Volver".

## Cuando sale mal
| Situación | Qué pasa |
|---|---|
| Saca 80 kg y quedan 58 | No se guarda: "Solo tienes 58 kg" |
| Corrige una compra a 10 kg y ya salieron 44 | No se guarda: "De ajo criollo ya salieron 44 kg. No pueden entrar menos" |
| Se va la luz al cargar | Al volver a abrir, la carga sigue ahí, por enviar |
| Quedan 50 kg y, sin conexión, una persona saca 20 y otra 40 | Entra la que llega primero. La otra no se guarda: "Solo tienes 30 kg" |
| No hay tasa para la fecha | Se pide escribirla |

## Fuera de alcance
- Lotes, vencimientos y varios almacenes.
- Teléfono y RIF del proveedor.
- Foto de la factura.
- Abrir Bloque desde cero sin internet.

## Code
| Regla | Archivos |
|---|---|
| INV-01 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `apps/web/src/app/app/[businessId]/inventory/similarTo.ts`, `apps/web/src/app/app/[businessId]/inventory/components/SimilarNames/` |
| INV-02 | `supabase/migrations/20261229201500_add_purchases.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/checkLoad.ts`, `apps/web/src/app/app/[businessId]/inventory/refusals.ts` |
| INV-03 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/components/SupplierStep/`, `apps/web/src/app/app/[businessId]/inventory/components/EntryStep/` |
| INV-04 | `supabase/migrations/20261229201000_calculate_stock.sql`, `supabase/migrations/20261229231000_price_in_usd.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/materialFacts.ts`, `apps/web/src/app/app/[businessId]/inventory/components/InventoryTable/`, `apps/web/src/app/app/[businessId]/inventory/components/StockSummary/` |
| INV-05 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229230500_limit_amounts.sql`, `supabase/migrations/20261229201200_keep_exchange_rates.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `apps/api/src/lib/validate.ts`, `apps/api/src/modules/inventory/`, `apps/web/src/lib/amounts.ts` |
| INV-06 | `apps/web/src/app/app/[businessId]/inventory/new/`, `apps/web/src/app/app/[businessId]/inventory/components/LoadFlow/`, `apps/web/src/app/app/[businessId]/inventory/components/EntryStep/`, `apps/web/src/app/app/[businessId]/inventory/components/LinesStep/` |
| INV-07 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `apps/api/src/lib/validate.ts`, `apps/api/src/modules/inventory/`, `apps/web/src/lib/parseDecimal.ts`, `apps/web/src/app/app/[businessId]/inventory/checkLoad.ts` |
| INV-08 | `supabase/migrations/20261229201000_calculate_stock.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `supabase/migrations/20261229202000_correct_purchases.sql`, `apps/api/src/lib/validate.ts`, `apps/api/src/modules/inventory/`, `apps/web/src/lib/days.ts`, `apps/web/src/app/app/[businessId]/inventory/components/DayField/` |
| INV-09 | `supabase/migrations/20261229201200_keep_exchange_rates.sql`, `supabase/migrations/20261229231000_price_in_usd.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/convertPrices.ts`, `apps/web/src/app/app/[businessId]/inventory/changeLoad.ts`, `apps/web/src/app/app/[businessId]/inventory/rates.ts`, `apps/web/src/app/app/[businessId]/inventory/components/PaymentFields/` |
| INV-10 | `supabase/migrations/20261229201200_keep_exchange_rates.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/useLoad.ts`, `apps/web/src/app/app/[businessId]/inventory/ratesMemory.ts`, `apps/web/src/app/app/[businessId]/inventory/components/RateFields/` |
| INV-11 | `supabase/migrations/20261229231000_price_in_usd.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/load.ts` |
| INV-12 | `apps/web/src/app/app/[businessId]/inventory/changeLoad.ts`, `apps/web/src/app/app/[businessId]/inventory/components/LoadDialogs/`, `apps/web/src/app/app/[businessId]/inventory/components/LineNote/`, `apps/web/src/lib/drafts.ts` |
| INV-13 | `supabase/migrations/20261229205000_read_inventory.sql`, `apps/web/src/app/app/[businessId]/inventory/entryCosts.ts`, `apps/web/src/app/app/[businessId]/inventory/components/EntryFields/` |
| INV-14 | `supabase/migrations/20261229230000_refuse_reused_ids.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/load.ts`, `apps/web/src/app/app/[businessId]/inventory/useSendLoad.ts` |
| INV-15 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/out/`, `apps/web/src/app/app/[businessId]/inventory/stockOut.ts`, `apps/web/src/app/app/[businessId]/inventory/components/StockOutForm/` |
| INV-16 | `supabase/migrations/20261229201000_calculate_stock.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/stockOut.ts`, `apps/web/src/app/app/[businessId]/inventory/refusals.ts` |
| INV-17 | `supabase/migrations/20261229205000_read_inventory.sql`, `apps/web/src/app/app/[businessId]/inventory/stockOut.ts`, `apps/web/src/app/app/[businessId]/inventory/components/StockOutForm/` |
| INV-18 | `supabase/migrations/20261229202000_correct_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/purchases/`, `apps/web/src/app/app/[businessId]/inventory/correction.ts`, `apps/web/src/app/app/[businessId]/inventory/components/PurchaseForm/`, `apps/web/src/app/app/[businessId]/inventory/components/StockOutFix/` |
| INV-19 | `supabase/migrations/20261229201000_calculate_stock.sql`, `supabase/migrations/20261229202000_correct_purchases.sql`, `supabase/migrations/20261229202500_cancel_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/refusals.ts`, `apps/web/src/app/app/[businessId]/inventory/useCorrection.ts` |
| INV-20 | `supabase/migrations/20261229202500_cancel_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `supabase/migrations/20261229231500_read_costs_in_usd.sql`, `supabase/migrations/20261229220000_undo_last_change.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/components/VoidDialog/`, `apps/web/src/app/app/[businessId]/inventory/components/MovementList/` |
| INV-21 | `supabase/migrations/20261229202500_cancel_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `supabase/migrations/20261229220000_undo_last_change.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/undoChange.ts`, `apps/web/src/app/app/[businessId]/components/Notices/`, `apps/web/src/app/app/[businessId]/components/UndoDialog/`, `apps/web/src/app/app/[businessId]/inventory/useCorrection.ts` |
| INV-22 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229201000_calculate_stock.sql`, `supabase/migrations/20261229205000_read_inventory.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/movementText.ts`, `apps/web/src/app/app/[businessId]/inventory/components/MovementList/` |
| INV-23 | `supabase/migrations/20261229202000_correct_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/useAction.ts`, `apps/web/src/app/app/[businessId]/notice.ts` |
| INV-24 | `supabase/migrations/20261229205000_read_inventory.sql`, `supabase/migrations/20261229233000_show_stock_after_purchase.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/materialFacts.ts`, `apps/web/src/app/app/[businessId]/inventory/components/StockCost/`, `apps/web/src/app/app/[businessId]/inventory/components/MaterialForm/`, `apps/web/src/app/app/[businessId]/components/LowStock/` |
| INV-25 | `supabase/migrations/20261229205000_read_inventory.sql`, `supabase/migrations/20261229231500_read_costs_in_usd.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/[materialId]/`, `apps/web/src/app/app/[businessId]/inventory/components/MaterialBoard/`, `apps/web/src/app/app/[businessId]/inventory/components/MovementList/`, `apps/web/src/app/app/[businessId]/inventory/components/MovementDialog/`, `apps/web/src/app/app/[businessId]/inventory/components/DetailDialog/` |
| INV-26 | `supabase/migrations/20261229231500_read_costs_in_usd.sql`, `supabase/migrations/20261230100000_tell_what_each_price_bought.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/suppliers/`, `apps/web/src/app/app/[businessId]/inventory/supplierPrices.ts`, `apps/web/src/app/app/[businessId]/inventory/components/SupplierBoard/`, `apps/web/src/app/app/[businessId]/inventory/components/PriceHistory/`, `apps/web/src/app/app/[businessId]/inventory/components/SupplierList/`, `apps/web/src/app/app/[businessId]/inventory/components/LatestChanges/` |
| INV-27 | `supabase/migrations/20261229231500_read_costs_in_usd.sql`, `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/savedMessages.ts`, `apps/web/src/app/app/[businessId]/inventory/priceNote.ts`, `apps/web/src/app/app/[businessId]/inventory/components/SupplierList/` |
| INV-28 | `supabase/migrations/20261229202500_cancel_purchases.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `supabase/migrations/20261229201500_add_purchases.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/archived/`, `apps/web/src/app/app/[businessId]/inventory/components/RetireDialog/`, `apps/web/src/app/app/[businessId]/inventory/useMaterialEdit.ts`, `apps/web/src/app/app/[businessId]/components/RetiredList/` |
| INV-29 | `apps/web/src/app/app/[businessId]/components/SearchField/` |
| INV-30 | `supabase/migrations/20261229201500_add_purchases.sql`, `supabase/migrations/20261229202000_correct_purchases.sql`, `supabase/migrations/20261229202500_cancel_purchases.sql`, `supabase/migrations/20261229203000_take_out_stock.sql`, `supabase/migrations/20261229203500_change_materials.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/readOwner.ts` |
| INV-31 | `supabase/migrations/20261229200000_create_inventory.sql`, `supabase/migrations/20261229205000_read_inventory.sql`, `supabase/migrations/20261229233000_show_stock_after_purchase.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/components/SellerInventory/` |
| INV-32 | `apps/web/src/app/app/[businessId]/components/HomeBoard/`, `supabase/migrations/20261230110000_tell_which_changes_are_saved.sql`, `apps/api/src/modules/inventory/materials.repository.ts`, `apps/web/src/app/app/[businessId]/components/LastSeen/`, `apps/web/src/app/app/[businessId]/inventory/unsentText.ts`, `apps/web/src/app/app/[businessId]/inventory/readInventory.ts`, `apps/web/src/app/app/[businessId]/outbox/`, `apps/web/src/app/app/[businessId]/components/OutboxProvider/`, `apps/web/src/app/app/[businessId]/components/Outbox/`, `apps/web/src/app/app/[businessId]/components/Workspace/`, `apps/web/src/app/app/[businessId]/components/OfflinePage/`, `apps/web/src/app/app/[businessId]/components/Remember/`, `apps/web/src/app/api/outbox/`, `apps/web/src/app/api/ping/`, `apps/web/src/lib/serverTime.ts`, `apps/web/src/app/app/[businessId]/inventory/components/LoadBoard/`, `apps/web/src/app/app/[businessId]/inventory/components/NewStockOut/` |
| INV-33 | `apps/web/src/app/app/[businessId]/inventory/correctionActions.ts`, `apps/web/src/app/app/[businessId]/inventory/materialActions.ts`, `apps/web/src/app/app/[businessId]/undoChange.ts` |
| INV-34 | `apps/web/src/app/app/[businessId]/components/LeaveGuard/`, `apps/web/src/app/app/[businessId]/components/InnerView/` |
| INV-35 | `apps/web/src/app/app/[businessId]/inventory/openLoad.ts`, `apps/web/src/app/app/[businessId]/inventory/components/LoadBoard/`, `apps/web/src/app/app/[businessId]/inventory/components/LoadFlow/` |
| INV-36 | `supabase/migrations/20270101156000_show_reserved_stock.sql`, `apps/api/src/modules/inventory/`, `apps/web/src/app/app/[businessId]/inventory/stockParts.ts`, `apps/web/src/app/app/[businessId]/inventory/components/StockLeft/`, `apps/web/src/app/app/[businessId]/inventory/components/Reservations/`, `apps/web/src/components/InfoTip/` |
