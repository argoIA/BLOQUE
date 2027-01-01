# 02 · Productos

> El dueño dice qué vende, a cuánto y qué usa. Bloque calcula cuánto gana. Parte de [product.md](product.md) y usa los insumos de [04-inventory.md](04-inventory.md).
> Diseño y plan aprobados por Andrés el 2026-12-29.

## Objetivo
María crea "Malla de ajo 100 g": usa 105 g de ajo criollo y la vende a $0,70. Bloque le dice que le cuesta $0,44 y que gana $0,26 antes de gastos.

## Reglas

### PROD-01 · Un producto tiene nombre, precio y al menos un insumo
El precio está en dólares y es mayor que cero. Dos productos del mismo negocio no se llaman igual, sin distinguir mayúsculas ni acentos.

### PROD-02 · De cada insumo se dice cuánto lleva
En gramos o kilos si se pesa, en unidades si se cuenta. Es mayor que cero e incluye lo que siempre se pierde, como la cáscara. Un insumo no se repite en el mismo producto. No se elige un insumo que ya no se usa.

### PROD-03 · El costo se calcula con el costo promedio de sus insumos
Cambia solo cuando cambia el inventario. No se guarda. Al crear o editar un producto se ve cada insumo con su cantidad y lo que cuesta, y debajo el total. Cada línea se redondea al céntimo por separado, y el total se calcula sin redondear: pueden diferir en algún céntimo.

### PROD-04 · La ganancia es el precio menos el costo
Se dice que es antes de gastos. Si se vende por menos de lo que cuesta, se avisa y se deja guardar.

### PROD-05 · Los productos se ven en tarjetas o en tabla
En la computadora se elige y el dispositivo lo recuerda. Se ven los insumos, sus proveedores, el costo, el precio y la ganancia, que dice "Ganas" o "Pierdes" en la tabla. En el teléfono, siempre la tabla, con un dato por línea: nombre, precio, costo y ganancia. Los insumos y proveedores se ven al editar.

### PROD-06 · Se avisa si no alcanza para hacer uno
Cuando lo que queda de alguno de sus insumos no llega para una unidad. Cuenta también lo que falta por enviar (INV-32).

### PROD-07 · Tras una subida de costo se propone un precio
El que mantiene la ganancia anterior en dólares, redondeado hacia arriba al céntimo. El precio nunca cambia solo.

### PROD-08 · Un producto se puede dejar de vender
Sale de las listas, conserva su historial y se puede recuperar. Pide confirmación, y también se puede deshacer justo después.

### PROD-09 · Solo un dueño activo crea y cambia productos
A un vendedor, el servidor se lo rechaza.

### PROD-10 · El vendedor ve el nombre y el precio
Y si no alcanza para hacer uno. El servidor no le envía costos, ganancias, insumos ni proveedores.

### PROD-11 · Crear un producto aguanta un corte
Queda "por enviar" en el dispositivo, como en INV-32. Si usa un insumo con una carga sin enviar, se avisa de que el costo no la cuenta. Editarlo o dejar de venderlo necesita conexión.

### PROD-15 · Un producto a medias no se pierde
Lo escrito en "Nuevo producto" queda en el dispositivo aunque se salga o se vaya la luz. Al volver se avisa y se puede empezar de cero. Al editar, INV-34.

### PROD-12 · Repetir el envío no crea dos productos
El identificador se crea en el dispositivo. Si llega el mismo con otro contenido, se rechaza.

### PROD-13 · Si dos personas cambian el mismo producto, gana la primera
A la segunda se le pide recargar.

### PROD-14 · Cada cambio guarda quién, cuándo y qué decía antes
Crear, editar, dejar de vender y recuperar. Todavía no se ve en ninguna pantalla.

## Fuera de alcance
- Descuentos y precios por cliente.
- Precio en bolívares: se calculará con la tasa del día al vender.

## Code
| Regla | Archivos |
|---|---|
| PROD-01 | `supabase/migrations/20261229200500_create_products.sql`, `supabase/migrations/20261229204000_save_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/new/`, `apps/web/src/app/app/[businessId]/products/components/ProductForm/`, `apps/web/src/app/app/[businessId]/products/product.ts` |
| PROD-02 | `supabase/migrations/20261229200500_create_products.sql`, `supabase/migrations/20261229204000_save_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/components/UseFields/`, `apps/web/src/app/app/[businessId]/products/product.ts` |
| PROD-03 | `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/product.ts`, `apps/web/src/app/app/[businessId]/products/productFacts.ts`, `apps/web/src/app/app/[businessId]/products/components/CostLines/`, `apps/web/src/app/app/[businessId]/products/components/ProductForm/` |
| PROD-04 | `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/components/Gain/`, `apps/web/src/app/app/[businessId]/products/components/ProductForm/` |
| PROD-05 | `apps/web/src/app/app/[businessId]/products/(list)/page.tsx`, `apps/web/src/app/app/[businessId]/products/productsView.ts`, `apps/web/src/app/app/[businessId]/products/components/ProductsBoard/`, `apps/web/src/app/app/[businessId]/products/components/ProductCards/`, `apps/web/src/app/app/[businessId]/products/components/ProductTable/`, `apps/web/src/app/app/[businessId]/products/components/GainText/` |
| PROD-06 | `apps/web/src/app/app/[businessId]/products/stockedProducts.ts`, `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/components/ProductCards/`, `apps/web/src/app/app/[businessId]/products/components/ProductTable/`, `apps/web/src/app/app/[businessId]/products/components/SellerProducts/` |
| PROD-07 | `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/[productId]/`, `apps/web/src/app/app/[businessId]/products/components/PriceAdvice/`, `apps/web/src/app/app/[businessId]/products/product.ts`, `apps/web/src/app/app/[businessId]/inventory/savedMessages.ts` |
| PROD-08 | `supabase/migrations/20261229204500_archive_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/archived/`, `apps/web/src/app/app/[businessId]/products/useProductSave.ts`, `apps/web/src/app/app/[businessId]/components/RetiredList/`, `apps/web/src/app/app/[businessId]/undoChange.ts` |
| PROD-09 | `supabase/migrations/20261229204000_save_products.sql`, `supabase/migrations/20261229204500_archive_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/readOwner.ts` |
| PROD-10 | `supabase/migrations/20261229200500_create_products.sql`, `supabase/migrations/20261229210500_read_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/(list)/page.tsx`, `apps/web/src/app/app/[businessId]/products/components/SellerProducts/` |
| PROD-11 | `apps/web/src/app/app/[businessId]/outbox/`, `apps/web/src/app/app/[businessId]/components/Outbox/`, `apps/web/src/app/app/[businessId]/products/components/NewProduct/` |
| PROD-15 | `apps/web/src/app/app/[businessId]/useKeptDraft.ts`, `apps/web/src/app/app/[businessId]/products/components/NewProduct/`, `apps/web/src/app/app/[businessId]/components/LeaveGuard/` |
| PROD-12 | `supabase/migrations/20261229232000_keep_product_changes.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/useProductSave.ts`, `apps/web/src/app/api/outbox/` |
| PROD-13 | `supabase/migrations/20261229204000_save_products.sql`, `supabase/migrations/20261229204500_archive_products.sql`, `apps/api/src/modules/products/`, `apps/web/src/app/app/[businessId]/products/useProductSave.ts`, `apps/web/src/app/app/[businessId]/useAction.ts` |
| PROD-14 | `supabase/migrations/20261229232000_keep_product_changes.sql`, `supabase/migrations/20261229232500_keep_product_archiving.sql` |
