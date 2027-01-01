# 03 · Clientes

> El negocio sabe a quién le vende, quién lo atiende y cómo paga. Parte de [product.md](product.md).
> Diseño y plan aprobados por Andrés el 2026-12-31 y el 2027-01-01.

## Objetivo
Luis registra "Supermercado El Ávila", que paga a 15 días de cada entrega, con el teléfono de Carmen. Desde su ficha le monta los pedidos. Si Luis se va, María elige quién atiende a sus clientes.

## Reglas

### CLI-01 · Un cliente tiene nombre y forma de pagar
El nombre, de 120 caracteres como máximo, no se repite en el mismo negocio, sin distinguir mayúsculas ni acentos. Contacto y teléfono son opcionales.

### CLI-02 · Se paga al entregar o a un plazo
El plazo es de 1 a 365 días y cuenta desde la entrega. Viene puesto a 15 días. Falta confirmarlo con All Fresco.

### CLI-03 · Cambiar el plazo no toca lo ya entregado
Cada pedido copia el plazo al entregarse.

### CLI-04 · Cada cliente tiene un vendedor
Es un miembro activo del negocio, también un dueño. Si lo crea un vendedor, es suyo. Un dueño elige, y viene puesto él mismo. Solo un dueño lo cambia.

### CLI-05 · El vendedor ve y cambia solo sus clientes
El dueño los ve todos. Para un vendedor, el cliente de otro no existe: el servidor responde "no encontrado".

### CLI-06 · Un nombre que ya existe no se registra dos veces
Si el cliente es suyo, se ofrece abrirlo. Si lo atiende otra persona, al vendedor solo se le dice que ya está registrado y que hable con el dueño.

### CLI-07 · Al dar de baja a un vendedor se elige quién atiende a sus clientes
Viene puesto el dueño que lo hace. La baja y el cambio ocurren juntos o no ocurren. Si un dueño se va, elige a quién se los deja. Para repartirlos entre varios, se cambian antes en la ficha de cada cliente. Quien recibe un cliente ve también sus pedidos anteriores.

### CLI-08 · Crear un cliente aguanta un corte
Queda "por enviar" en el dispositivo, como en INV-32. Lo escrito no se pierde al salir. Editarlo necesita conexión.

### CLI-09 · Repetir el envío no crea dos clientes
El identificador se crea en el dispositivo. Si llega el mismo con otro contenido, se rechaza.

### CLI-10 · Si dos personas cambian el mismo cliente, gana la primera
A la segunda se le pide recargar.

### CLI-11 · Cada cambio guarda quién, cuándo y qué decía antes
Crear, editar y cambiar de vendedor. Todavía no se ve en ninguna pantalla.

### CLI-12 · La lista se busca por nombre y dice cuánto debe cada uno
El buscador aparece con más de 10 clientes y no distingue mayúsculas ni acentos. Quien no debe nada muestra "$0". Lo vencido va aparte (PAY-10).

### CLI-13 · La ficha junta lo que debe, sus pedidos y sus datos
Desde ella se crea un pedido para ese cliente y se registra el pago de cada pedido por cobrar.

## Cuando sale mal
| Situación | Qué pasa |
|---|---|
| Luis registra un cliente que ya atiende Ana | No se guarda: "Ya está registrado. Habla con el dueño" |
| María da de baja a Luis, que tiene 4 clientes | Se pregunta quién los atiende antes de confirmar |
| Se va la luz al registrar | Al volver a abrir, el cliente sigue ahí, por enviar |

## Fuera de alcance
- Sucursales, RIF y dirección del cliente.
- Límite de crédito. Una deuda vencida avisa y no impide vender.
- Archivar un cliente: no está diseñado.

## Code
| Regla | Archivos |
|---|---|
| CLI-01 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/components/ClientForm/`, `apps/web/src/app/app/[businessId]/clients/client.ts` |
| CLI-02 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/client.ts` |
| CLI-04 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/client.ts`, `apps/web/src/app/app/[businessId]/clients/readClients.ts` |
| CLI-05 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/(list)/`, `apps/web/src/app/app/[businessId]/clients/[clientId]/` |
| CLI-06 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/lib/businessError.ts`, `apps/web/src/app/app/[businessId]/clients/useClientSave.ts`, `apps/web/src/app/app/[businessId]/outbox/words.ts` |
| CLI-07 | `supabase/migrations/20270101141000_hand_over_clients.sql`, `apps/api/src/modules/businesses/members.repository.ts`, `apps/web/src/app/app/[businessId]/team/components/ChangeDialog/` |
| CLI-08 | `apps/web/src/app/app/[businessId]/outbox/`, `apps/web/src/app/app/[businessId]/useKeptDraft.ts`, `apps/web/src/app/app/[businessId]/clients/components/NewClient/` |
| CLI-09 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/useClientSave.ts` |
| CLI-10 | `supabase/migrations/20270101140000_create_clients.sql`, `apps/api/src/modules/clients/`, `apps/web/src/app/app/[businessId]/clients/useClientSave.ts` |
| CLI-11 | `supabase/migrations/20270101140000_create_clients.sql`, `supabase/migrations/20270101141000_hand_over_clients.sql` |
| CLI-12 | `apps/web/src/app/app/[businessId]/clients/components/ClientsBoard/`, `apps/web/src/app/app/[businessId]/clients/components/ClientTable/`, `apps/web/src/app/app/[businessId]/components/SearchField/` |
| CLI-13 | `apps/web/src/app/app/[businessId]/clients/components/ClientBoard/`, `apps/web/src/app/app/[businessId]/clients/components/ClientOrders/` |
