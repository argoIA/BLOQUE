# 01 · Negocio y equipo

> Un dueño registra su negocio e invita a su equipo. Parte de [product.md](product.md).
> Aprobada por Andrés el 2026-12-19.

## Objetivo
María registra Distribuidora Caracas e invita a Luis. Luis acepta desde el enlace, entra con un código, pone su nombre y queda como vendedor activo.

## Reglas: entrar

### TEAM-01 · Se entra con el correo y un código, sin contraseña
Se envía un código de 6 dígitos al correo. Con el código correcto, la persona entra. Ninguna cuenta guarda una contraseña, aunque alguien intente ponerla sin pasar por Bloque. Quien no tiene cuenta la crea en el mismo paso, y la pantalla lo dice. Si el dominio del correo parece mal escrito, se sugiere el correcto y se deja continuar.

### TEAM-02 · El código caduca a los 10 minutos
Un código incorrecto o caducado no deja entrar, y la pantalla ofrece pedir otro. La pantalla dice que vence en 10 minutos.

### TEAM-03 · Se puede pedir otro código pasados 60 segundos
Antes de ese tiempo no se envía, y la pantalla muestra cuánto falta.

### TEAM-04 · La primera vez se piden nombre y apellido
Sin ellos no se puede crear un negocio ni aceptar una invitación.

### TEAM-29 · La sesión no caduca sola
Dura hasta que la persona la cierra o se revoca. Lo que corta el acceso a un negocio es la baja (TEAM-21), no el paso del tiempo.

### TEAM-30 · Cada persona elige su color de perfil
Es el fondo de sus iniciales. Se elige entre seis, junto al nombre, y ya viene uno puesto, que cambia según la persona. Dos personas pueden tener el mismo, así que el nombre va siempre al lado de las iniciales.

### TEAM-32 · Al entrar, cada persona llega a donde le toca
| Situación | Llega a |
|---|---|
| No ha puesto su nombre | Tu perfil |
| Tiene nombre, ningún negocio y una invitación vigente a su correo | Su invitación |
| Tiene nombre, ningún negocio y ninguna invitación vigente | Tu negocio |
| Tiene nombre y negocio | Su negocio |

Quien ya tiene negocio no vuelve a los pasos del registro. Quien llega a su invitación y no tiene negocio puede seguir a "Tu negocio" para registrar el suyo.

### TEAM-35 · Cada negocio tiene su propia dirección
La dirección dice en qué negocio se está. Al aceptar una invitación se entra a ese negocio, aunque la persona ya tenga otro. Un negocio ajeno responde "no encontrado". Quien tiene varios elige al entrar.

### TEAM-36 · El menú lleva a las secciones del negocio
Está en todas las páginas, igual para todos los roles, y marca la sección actual: Inicio, Pedidos, Clientes, Inventario, Pagos, Productos y Equipo. El nombre de cada sección se lee también en el teléfono, donde Pagos, Productos y Equipo están en "Más". Una sección aparece cuando existe. Inicio saluda con el primer nombre y muestra lo que hay por atender: a un dueño, las invitaciones que fallaron o caducaron y los insumos de los que queda poco (si son más de tres, en una sola línea), contando lo que falta por enviar (INV-32); si no hay nada, el paso que le falta: cargar el inventario, crear su primer producto o invitar a su equipo. A un vendedor, lo que puede hacer: pedidos, clientes, pagos, productos, inventario y su equipo. También dice si hay cambios por enviar. Cerrar sesión está en la cuenta, arriba a la derecha. Si quedan cambios sin enviar en el dispositivo, avisa antes de cerrarla, porque se pierden.

## Reglas: negocio

### TEAM-05 · Para registrar un negocio basta su nombre comercial
Sin él no se crea. El tipo es siempre "distribuidora" y no se pregunta.

### TEAM-06 · Si se escribe un RIF, debe tener un formato válido
Una letra (V, E, J, P, G o C) y 9 números, como `J-00006372-9`. Se acepta con o sin guiones y en minúscula, y se guarda siempre igual. Con otro formato no se guarda. Si está bien, el campo muestra solo un visto, y el lector de pantalla lo dice.

### TEAM-07 · Quien crea el negocio es su dueño
Queda como miembro activo con rol de dueño.

### TEAM-08 · Repetir el envío no crea dos negocios
Si el registro se envía dos veces, se crea un solo negocio.

### TEAM-25 · Los datos fiscales son opcionales
Razón social, RIF y domicilio fiscal se piden al registrar el negocio, pero se pueden dejar vacíos y completar después.

### TEAM-26 · Si el último número del RIF no cuadra, se avisa y se deja guardar
Ese número se calcula a partir de los demás y sirve para detectar errores al escribir. No bloquea porque no encontramos el cálculo en una fuente oficial.

### TEAM-33 · Lo escrito al registrar el negocio no se pierde
Si la persona vuelve a su perfil, cierra la página o se va la luz, al volver encuentra lo que escribió en ese dispositivo. Se borra al crear el negocio o al cerrar sesión.

## Reglas: permisos

### TEAM-09 · Solo un dueño activo gestiona el negocio y el equipo
Gestionar es editar el negocio, invitar, cancelar invitaciones, cambiar roles y dar de baja, con el límite de TEAM-28. A un vendedor, el servidor se lo rechaza aunque no use la pantalla.

### TEAM-10 · Cada persona edita solo su propio nombre
Nadie edita el nombre de otra persona, tampoco el dueño.

### TEAM-31 · Los miembros de un negocio se ven entre ellos
Ven el nombre, el correo, el rol y el color de perfil de los demás, sea cual sea su rol. Las invitaciones solo las ve un dueño. Lo que se limita por rol es el acceso a los módulos. En la tabla, el correo va debajo del nombre. En el teléfono, un dueño ve el correo al tocar "Gestionar".

## Reglas: invitar

### TEAM-11 · Invitar exige correo y rol
El rol es dueño o vendedor. La invitación llega por correo y dice qué negocio invita y con qué rol. El correo se compara sin distinguir mayúsculas. Si el correo no se pudo enviar, la invitación queda guardada como "No se pudo enviar" y el dueño puede reenviarla o cancelarla.

### TEAM-12 · La invitación caduca a los 7 días

### TEAM-37 · Se puede invitar a varias personas a la vez
Hasta 100, cada una con su rol. Antes de enviar se confirman los correos y los roles. Si falla un correo, los demás se envían igual. Repetir el envío no duplica invitaciones. Si un dominio parece mal escrito, como `gmial.com`, se avisa y se deja enviar.

### TEAM-13 · A un correo con invitación vigente no se le envía otra
Se avisa al dueño, y la invitación sigue igual. Solo se reenvían las caducadas y las que no se pudieron enviar: conservan su rol, y los 7 días vuelven a empezar. Para cambiar el rol, se cancela y se invita de nuevo. Las que tienen un problema salen primero. Cada una dice su estado con icono y color y, debajo, su día: "No se pudo enviar" con el del envío, "Venció hace 2 días" o "Vence en 5 días" con el del vencimiento.

### TEAM-14 · No se invita a quien ya es miembro activo
No se envía nada y se avisa al dueño.

### TEAM-15 · Si la invitación caducó o se canceló, invitar crea una nueva
La anterior no vuelve a ser válida.

### TEAM-16 · Solo se cancela una invitación pendiente
Una aceptada no se cancela: se da de baja al miembro. Una caducada también se cancela, para sacarla de la lista.

## Reglas: aceptar

### TEAM-34 · Quien viene de una invitación no escribe su correo
El enlace lleva a la invitación. Antes de crear ninguna cuenta se comprueba que siga vigente, y se muestran quién invita, el negocio, el rol y el correo invitado, que no se puede cambiar. El recorrido es: aceptar, código, nombre si falta, y entra al negocio. No hay botón para rechazar.

| Al abrir el enlace | Qué pasa |
|---|---|
| Sin sesión | Al aceptar, el código se envía al correo invitado |
| Con sesión de ese correo | Al aceptar, entra sin código |
| Con sesión de otro correo | TEAM-18 |
| Ya la había aceptado | Entra al negocio. Sin sesión, antes pasa por el login |

### TEAM-17 · Aceptar convierte al invitado en miembro activo
Recibe el rol de la invitación, que no se puede cambiar al aceptar. El miembro se crea al final, cuando la persona ya entró con el código y tiene nombre. Si lo deja a medias, la invitación sigue pendiente y al volver retoma lo que falta.

### TEAM-18 · Solo acepta el correo invitado
Con otro correo no se acepta, y la invitación sigue vigente. Pasa cuando el enlace se abre con otra cuenta abierta: la pantalla dice qué cuenta está abierta en ese dispositivo y para qué correo es la invitación, y ofrece cambiar de cuenta o seguir con la actual.

### TEAM-19 · Una invitación caducada o cancelada no se acepta
Se lee: "Esta invitación ya no es válida. Venció o la cancelaron. Habla con la persona que te invitó para que te envíe una nueva". Se avisa al abrir el enlace, antes de crear una cuenta. La pantalla ofrece ir a Bloque.

### TEAM-20 · Aceptar dos veces no crea dos miembros
La segunda vez, la persona entra al negocio sin ver un error. Si ya le dieron de baja, la invitación aceptada no le devuelve el acceso: necesita otra.

## Reglas: cambiar de rol

### TEAM-27 · Un dueño puede hacer dueño a un vendedor activo desde la aplicación
No hace falta otra invitación. El cambio vale desde la siguiente petición de esa persona, y lo que hizo antes sigue a su nombre.

### TEAM-28 · Nadie le quita el rol ni el acceso a otro dueño
Solo el propio dueño, desde su sesión, puede pasar a vendedor o darse de baja. Si otro dueño lo intenta, el servidor lo rechaza.

## Reglas: irse y volver

### TEAM-21 · Dar de baja deja al miembro inactivo
Pierde el acceso desde su siguiente petición. No se borra, y sigue como autor de lo que hizo. Si atiende clientes, antes se elige quién los recibe (CLI-07).

### TEAM-22 · La baja afecta solo a ese negocio
Si Luis está también en Distribuidora Valencia, allí sigue activo.

### TEAM-23 · Quien vuelve recupera su mismo miembro
Se le invita otra vez. Al aceptar, queda activo con su historial y con el rol de la nueva invitación.

### TEAM-24 · Un negocio tiene siempre al menos un dueño activo
El único dueño activo no puede darse de baja ni pasar a vendedor. Antes tiene que hacer dueño a un vendedor o invitar a otra persona como dueña.

| Situación | Resultado |
|---|---|
| La invitación de dueño sigue pendiente | No cuenta: no puede irse hasta que se acepte |
| Los dos últimos dueños se van a la vez | Solo se acepta la primera baja |

## Fuera de alcance
- Rechazar una invitación. Quien no la quiere no la acepta, y caduca sola.
- Emitir facturas: va después de la primera versión. Entonces los datos fiscales serán necesarios para facturar.
- Comprobar el RIF con el SENIAT o impedir que dos negocios usen el mismo.
- Más roles, como contable. Se prevé añadirlos después de la primera versión.
- Cambiar el correo de un usuario o eliminar su cuenta. Por ahora, solo se da de baja en un negocio.
- Quitar a un dueño que perdió su correo o no quiere irse. Se resuelve a mano con soporte.

## Code
| Regla | Archivos |
|---|---|
| TEAM-01 | `apps/web/src/app/login/`, `apps/web/src/lib/emailTypos.ts`, `apps/web/src/lib/supabase/`, `supabase/templates/login-code.html`, `supabase/migrations/20261224200000_block_passwords.sql` |
| TEAM-02 | `supabase/config.jsonc` (`otp_expiry`), `apps/web/src/app/login/authErrors.ts`, `apps/web/src/app/login/verify/` |
| TEAM-03 | `supabase/config.jsonc` (`max_frequency`), `apps/web/src/app/login/countdown.ts`, `apps/web/src/app/login/components/ResendCode/` |
| TEAM-04 | `apps/web/src/app/onboarding/`, `apps/api/src/modules/users/`, `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/`, `supabase/migrations/20261224180000_accept_invitations.sql` |
| TEAM-05 | `supabase/migrations/20261220204927_create_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` |
| TEAM-06 | `supabase/migrations/20261220204927_create_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/`, `apps/web/src/components/TextField/` |
| TEAM-07 | `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/` |
| TEAM-08 | `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` |
| TEAM-09 | `supabase/migrations/20261224120000_invite_members.sql`, `supabase/migrations/20261228191000_invite_several_members.sql`, `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` (falta editar el negocio) |
| TEAM-10 | `supabase/migrations/20261223210000_add_profile_to_users.sql`, `apps/api/src/lib/session.ts`, `apps/api/src/modules/users/` |
| TEAM-11 | `supabase/migrations/20261228191000_invite_several_members.sql`, `apps/api/src/modules/businesses/`, `apps/api/src/lib/mail.ts`, `apps/web/src/app/app/[businessId]/team/` (falta marcar los correos que rebotan) |
| TEAM-12 | `supabase/migrations/20261228191000_invite_several_members.sql`, `supabase/migrations/20261224180000_accept_invitations.sql` |
| TEAM-13 | `supabase/migrations/20261228191000_invite_several_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-14 | `supabase/migrations/20261228191000_invite_several_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-15 | `supabase/migrations/20261228191000_invite_several_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-16 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-17 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/invitations/` |
| TEAM-18 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/`, `supabase/config.jsonc` (`enable_confirmations`), `apps/web/src/app/invitations/` |
| TEAM-19 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/invitations/`, `supabase/migrations/20261224210000_preview_invitations.sql`, `supabase/migrations/20261229190000_preview_inviter.sql` |
| TEAM-20 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/invitations/` |
| TEAM-21 | `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-22 | `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/` |
| TEAM-23 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/` |
| TEAM-24 | `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-25 | `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` (falta la pantalla para completarlos después) |
| TEAM-26 | `apps/web/src/app/onboarding/business/taxId.ts` |
| TEAM-27 | `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-28 | `supabase/migrations/20261228192000_change_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-29 | `apps/web/src/proxy.ts`, `apps/web/src/lib/supabase/` |
| TEAM-30 | `apps/web/src/components/Avatar/`, `apps/web/src/components/AvatarColorPicker/`, `apps/web/src/app/onboarding/profile/`, `apps/api/src/modules/users/`, `supabase/migrations/20261223210000_add_profile_to_users.sql` |
| TEAM-31 | `supabase/migrations/20261228190000_list_team.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/` |
| TEAM-32 | `apps/web/src/app/onboarding/nextStep.ts`, `apps/web/src/app/onboarding/progress.ts`, `apps/web/src/app/app/`, `apps/api/src/modules/businesses/`, `apps/web/src/app/invitations/` |
| TEAM-33 | `apps/web/src/lib/drafts.ts`, `apps/web/src/app/onboarding/business/businessDraft.ts`, `apps/web/src/app/login/components/SignOutButton/` |
| TEAM-34 | `supabase/migrations/20261224210000_preview_invitations.sql`, `supabase/migrations/20261229190000_preview_inviter.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/invitations/` |
| TEAM-35 | `apps/web/src/app/app/`, `apps/web/src/app/onboarding/nextStep.ts` (falta la lista para elegir; por ahora se entra al más antiguo) |
| TEAM-36 | `apps/web/src/components/Navigation/`, `apps/web/src/app/app/[businessId]/`, `apps/web/src/app/app/[businessId]/home.ts`, `apps/web/src/app/app/[businessId]/error.tsx`, `apps/web/src/components/PageError/`, `apps/web/src/app/app/[businessId]/components/HomeBoard/`, `apps/web/src/app/app/[businessId]/components/HomeView/`, `apps/web/src/app/app/[businessId]/components/SellerHome/`, `apps/web/src/app/app/[businessId]/components/HomeList/`, `apps/web/src/app/app/[businessId]/components/HomeClear/`, `apps/web/src/lib/shortName.ts`, `apps/web/src/app/app/[businessId]/components/Outbox/`, `apps/web/src/app/login/components/SignOutButton/`, `apps/web/src/app/login/components/SignOutDialog/` |
| TEAM-37 | `supabase/migrations/20261228191000_invite_several_members.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/app/[businessId]/team/`, `apps/web/src/lib/emailTypos.ts` |
