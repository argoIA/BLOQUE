# 06 · Pagos

> Quién debe, cuánto y desde cuándo, y qué se recibió. Parte de [product.md](product.md).
> Diseño y plan aprobados por Andrés el 2026-12-31 y el 2027-01-01, sin esperar a All Fresco.

## Objetivo
María abre Pagos y ve primero lo más vencido. Supermercado El Ávila le paga $100 de un pedido de $180: toca "Registrar pago" en ese pedido, escribe la parte, la revisa y la confirma. El pedido queda debiendo $80.

## Reglas

### PAY-01 · Un pago es de un solo pedido entregado
No hay un cobro general del cliente que se reparta, ni saldo a favor. Un pedido sin entregar o cancelado no se cobra.

### PAY-02 · Se paga todo lo que falta o una parte
Nunca más de lo que falta. Lo comprueba el servidor, aunque dos personas registren a la vez: entra el primero y al otro se le dice cuánto falta ahora.

### PAY-03 · Un pago dice cuánto, cuándo y cómo
Monto, moneda, método (efectivo, transferencia, pago móvil o Zelle), día y quién lo registró. El día es hoy o uno anterior.

### PAY-04 · La deuda está en dólares
En bolívares se elige la tasa, como en INV-09, con la del día del pago (INV-10). El pago guarda los bolívares, la tasa y su fecha, y lo que descuenta en dólares. Si paga todo, el pedido queda en cero aunque la conversión redondee.

### PAY-05 · Un pedido está pagado cuando no le falta nada
Se dice el día del último pago. Un pago que cubre él solo el pedido es "Pago completo"; los demás son "Pago parcial", con lo que falta.

### PAY-06 · Registrar un pago aguanta un corte y no se duplica
Queda "por enviar", como en INV-32. El identificador se crea en el dispositivo. Si llega el mismo con otro contenido, se rechaza. Antes de confirmar se revisa.

### PAY-07 · Anular un pago lo deja tachado
Solo un dueño y con conexión. El pedido vuelve a deber ese monto. El pago sigue en la lista como anulado y todo queda en el historial del pedido. No se puede deshacer.

### PAY-08 · El vendedor ve y registra los pagos de sus clientes
El dueño, los de todos. Lo ajeno responde "no encontrado".

### PAY-09 · Quien paga al entregar paga al entregar
Entregar su pedido pregunta cómo pagó y registra el pago completo, en dólares, en el mismo paso.

### PAY-10 · Cada cliente dice cuánto debe y cuánto tiene vencido
Un pedido vence al día siguiente de su fecha. Vence el pedido, no el cliente: en Clientes se ve cuántos tiene vencidos y cuánto suman. Una deuda vencida avisa y no impide vender.

### PAY-11 · "Por cobrar" empieza por lo más vencido
Con el total por cobrar y el vencido. "Recibidos" va del más reciente al más antiguo, con su total, y se filtra por método. Los anulados se ven y no suman. Se busca por cliente o número.

### PAY-12 · También se ve en columnas
Vencidos, por vencer y recibidos, con su suma. En columnas, recibidos solo trae el mes actual. El dispositivo recuerda la vista elegida.

## Cuando sale mal
| Situación | Qué pasa |
|---|---|
| Luis y María registran el mismo pago a la vez | Entra el primero. Al otro se le dice cuánto falta |
| El pago se registró sin conexión y ya no falta tanto | Vuelve con el motivo para corregirlo o descartarlo |
| No hay tasa para el día del pago | Se pide escribirla |
| Se anotó mal un pago | Un dueño lo anula y se registra otra vez |

## Fuera de alcance
- Saldo a favor, abonos sin pedido y pagos por adelantado.
- Comprobantes y conciliación con el banco.
- Avisar al cliente de que debe.

## Code

- Pantallas: `apps/web/src/app/app/[businessId]/payments/`. Por cobrar, recibidos y columnas en `components/PaymentsBoard/`; registrar en `components/PaymentForm/`; anular en `components/VoidPayment/`. El pago al entregar (PAY-09), en `apps/web/src/app/app/[businessId]/orders/components/DeliverForm/`.
- Sin conexión (PAY-06): `apps/web/src/app/app/[businessId]/outbox/` y `apps/web/src/app/app/[businessId]/payments/usePaymentSave.ts`.
- API: `apps/api/src/modules/payments/`.
- Base de datos: `supabase/migrations/20270101150500_create_payments.sql` y `20270101152500_register_payments.sql`.
- Tests: `apps/web/src/app/app/[businessId]/payments/*.test.ts`, `apps/api/src/modules/payments/*.test.ts`, `supabase/tests/payments.test.sql` y `supabase/tests/concurrency.sh`.
