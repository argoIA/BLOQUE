# Arquitectura

> Decisiones que cuesta cambiar después. Las tecnologías están en [stack.md](stack.md).
> **A** = acordado con Andrés · **P** = propuesta pendiente de su OK.

## Decisiones

### 1. Separar los datos de cada negocio
| Decisión | Por qué | |
|---|---|---|
| Una sola base de datos. Todo cliente, producto y pedido pertenece a un negocio | Simple de mantener, y cada dato tiene dueño | A |
| El servidor sabe quién eres por la sesión, nunca por un dato que envíe el navegador | Si no, cualquiera podría hacerse pasar por otro | P |
| Cada petición dice en qué negocio estás, y el servidor comprueba que seas miembro activo | Evita mezclar negocios | A |
| El negocio va en la URL | Se sabe siempre en cuál se está, y permite tener dos en dos pestañas | A |
| La invitación se identifica por el id de su enlace, sin cookie ni cabecera. Sin sesión, ese enlace muestra solo negocio, rol, correo invitado y si sigue vigente | El enlace llega a ese correo y su id no se puede adivinar. Para aceptar hace falta el código | A |
| Lo que no es de tu negocio responde "no encontrado" | No confirma que exista | A |
| Todo lo que lleva un pedido es del mismo negocio que el pedido | María está en dos negocios y podría cruzarlos | P |
| La base de datos repite el control (RLS): solo un miembro activo opera sobre los datos de su negocio | Protege si el código se equivoca | A |

### 2. Qué ve y hace cada rol
| Decisión | Por qué | |
|---|---|---|
| El dueño ve y hace todo | Es su negocio | A |
| El vendedor ve solo sus clientes y los pedidos de esos clientes | Cada uno lleva su cartera | A |
| Cada cliente tiene un vendedor asignado. La lista del vendedor se calcula | Un solo sitio que actualizar | P |
| Si un vendedor se va, sus clientes pasan a otro. Si el dueño no elige, pasan a él | Ningún cliente queda sin atender | A, y P el reparto por defecto |
| Quien recibe un cliente ve sus pedidos anteriores. El autor de cada pedido no cambia | Necesita el historial, y lo vendido es historia | P |
| El vendedor no recibe costos, ganancias ni proveedores. El servidor no se los envía, ni consultando las tablas | Son datos del dueño, y esconderlos solo en la pantalla no los protege | A |
| El vendedor no cambia precios ni hace descuentos | Descuentos fuera de la primera versión | P los precios, A los descuentos |

### 3. Dinero
| Decisión | Por qué | |
|---|---|---|
| El pedido copia el precio al crearse. Un cambio posterior no lo toca | Se vendió a ese precio | A |
| Precios y deudas en dólares. Los bolívares se calculan con la tasa del día | Fijarlos en bolívares obligaría a cambiarlos a diario | A |
| Un pago guarda monto y moneda recibidos, fecha, tasa, fecha y fuente de la tasa, y equivalente en dólares | Se puede explicar un año después | A la tasa, P el resto |
| Una compra guarda la moneda, el precio pagado y, en bolívares, la tasa con su tipo y su fecha. El costo en dólares se calcula | Se puede explicar un año después | A |
| El costo de un insumo es el promedio ponderado de sus movimientos. Se calcula y no se guarda | Un solo sitio que corregir | A |
| Los importes nunca se guardan en coma flotante | Se pierden céntimos | A |

### 4. Historial: qué no se borra
| Decisión | Por qué | |
|---|---|---|
| Un pedido nunca se borra: se cancela con un motivo | Queda registro | A |
| Un pedido entregado no se edita. Se corrige con una operación aparte | Lo entregado ya ocurrió | A |
| Esa operación es un **ajuste** con tipo: `return` (volvió mercancía) o `correction` (se anotó mal) | Llamar devolución a un error falsearía las devoluciones del cliente | P |
| Cada cambio de un pedido guarda quién, cuándo, qué cambió y la nota | Responde a "¿quién tocó esto?" | A |
| La nota es obligatoria al cancelar o ajustar un pedido y al archivar un cliente. Dejar de usar un insumo o de vender un producto solo pide confirmación. Al editar un pedido pendiente es opcional | Pedirla siempre acaba en notas vacías | P |
| Productos, insumos y clientes se archivan, no se borran: no salen en pedidos nuevos, pero siguen en los antiguos | Los pedidos viejos siguen completos | A |
| Una compra o una salida se corrige, se anula o se deshace. Nunca se borra, y ningún cambio deja el inventario en negativo en ningún día | Se sabe quién la tocó y qué decía antes | A |
| Archivar un producto no cancela sus pedidos pendientes. Se avisa al dueño y él decide | Puede quedar mercancía para cumplirlos | P |

### 5. Cortes de luz y de internet
| Decisión | Por qué | |
|---|---|---|
| Bloque necesita conexión. No es offline-first | Varios vendedores venden del mismo inventario a la vez | A |
| Crear productos, compras, salidas, clientes y pedidos aguanta cortes: lo creado se guarda en el dispositivo como "por enviar" y se sincroniza al volver la conexión | En Venezuela la luz y la señal fallan a menudo | A, y P los clientes |
| Corregir, anular, deshacer, editar y archivar necesitan conexión | Cambian algo que otra persona pudo tocar | A |
| Lo "por enviar" se guarda en disco, no en memoria. Si se apaga el equipo, sigue ahí al volver a abrir la app | Un corte de luz apaga el ordenador | P |
| La sincronización ocurre con la app abierta | Es lo que funciona en todos los dispositivos sin una app nativa (por comprobar) | P |
| Lo "por enviar" vive en IndexedDB, separado por usuario y negocio. Cerrar sesión lo borra, y antes avisa | Son costos y proveedores: no se quedan en un equipo que usa otra persona | P |
| Entrar, registrarse e invitar sí necesitan conexión | Dependen de un correo | P |
| Un pedido "por enviar" no está confirmado, y la pantalla lo dice claro | El teléfono no sabe qué queda en el almacén | A |
| El servidor confirma los pedidos por orden de llegada, y solo si hay suficiente | Es el único que ve todo el inventario | A |
| Si no alcanza, el pedido no se crea. El vendedor cambia las cantidades o lo descarta | Primero tiene que hablar con su cliente | A |
| Confirmar un pedido y apartar su mercancía es una sola operación: ocurren las dos o ninguna | Dos pedidos no pueden llevarse las mismas cajas | P |
| El identificador de lo creado se genera en el dispositivo | Si se envía dos veces, se guarda uno solo | P |

### 6. Preparados para los agentes
Los agentes son la segunda capa ([visión](product.md)). Ahora no se construye nada para ellos, solo se evita cerrarles el paso:

| Decisión | Por qué | |
|---|---|---|
| **Desde ahora:** todo lo que se puede hacer en una pantalla se puede hacer por la API, y las reglas viven en el servidor | Un agente usará las mismas operaciones que una persona, sin reglas duplicadas | A |
| **Con los agentes:** el agente propone y una persona acepta antes de tocar dinero, inventario o escribir a un cliente | Un error de la IA no llega solo a los datos ni al cliente | A |
| **Con los agentes:** actúa con los permisos de quien lo usa, y queda registrado qué propuso y quién lo aceptó | El vendedor no ve más por usar un agente, y se puede explicar después | A |
| **Con los agentes:** las cuentas las hace el código, nunca la IA | Un importe tiene que ser exacto | A |
| **Con los agentes:** si la IA falla, todo se puede hacer a mano | El negocio no se para | A |

### 7. Lo demás
Todo es **P**:

| Pregunta | Decisión | Qué nos haría cambiarla |
|---|---|---|
| ¿Dos personas cambian lo mismo? | Se rechaza el segundo cambio y se pide recargar | Que pase a menudo |
| ¿Conexiones externas? | El correo de invitación, el código de acceso y la consulta diaria de la tasa del BCV. Si la consulta falla, se usa la última guardada | Facturación digital |
| ¿Tamaño del primer año? | Hasta 20 negocios y 200 usuarios | Superarlo |
| ¿Entornos? | `staging` y producción separados antes del primer usuario real | |

## Módulos
| Módulo | De qué se encarga | Usa a |
|---|---|---|
| `businesses` | Negocio, miembros e invitaciones | |
| `inventory` | Insumos, proveedores, compras, salidas y tasas | `businesses` |
| `products` | Productos, precio actual, insumos que llevan y ganancia | `businesses`, `inventory` |
| `clients` | Clientes y su vendedor asignado | `businesses` |
| `orders` | Pedidos, ajustes e historial | `clients`, `products`, `inventory` |

## Antes de publicar
- **Correo:** configurar Resend con un dominio propio y pasar al Supabase remoto los ajustes de `supabase/config.jsonc`: caducidad del código, espera entre envíos, confirmación del correo y plantilla. Las invitaciones solo se envían al buzón local (`apps/api/src/lib/mail.ts`). Falta enviarlas con Resend en un solo lote de hasta 100, con clave de idempotencia, y recibir su webhook de rebotes para marcar como "No se pudo enviar" la invitación cuyo correo rebota.
- **Tasa del BCV:** la API guarda la tasa con la clave secreta de Supabase (`SUPABASE_SECRET_KEY`), que solo usa el módulo de tasas y nunca llega al navegador. Producción necesita la suya. Sin ella todo funciona, pero la tasa no se actualiza sola.
- **Límite de intentos por IP:** Supabase cuenta por IP los códigos que se piden y se comprueban, y todas las peticiones salen desde la IP de nuestro servidor. Sin resolverlo, unos usuarios pueden bloquear a otros.
