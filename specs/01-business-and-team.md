# 01 · Negocio y equipo

> Un dueño registra su negocio e invita a su equipo. Parte de [product.md](product.md).
> Aprobada por Andrés el 2026-12-19.

## Objetivo
María registra Distribuidora Caracas e invita a Luis. Luis entra con su correo, acepta y queda como vendedor activo.

## Reglas: entrar

### TEAM-01 · Se entra con el correo y un código, sin contraseña
Se envía un código de 6 dígitos al correo. Con el código correcto, la persona entra. Ninguna cuenta guarda una contraseña, aunque alguien intente ponerla sin pasar por Bloque.

### TEAM-02 · El código caduca a los 10 minutos
Un código incorrecto o caducado no deja entrar, y la pantalla ofrece pedir otro.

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
| Tiene nombre y negocio | La aplicación |

Quien ya tiene negocio no vuelve a los pasos del registro.

## Reglas: negocio

### TEAM-05 · Para registrar un negocio basta su nombre comercial
Sin él no se crea. El tipo es siempre "distribuidora" y no se pregunta.

### TEAM-06 · Si se escribe un RIF, debe tener un formato válido
Una letra (V, E, J, P, G o C) y 9 números, como `J-00006372-9`. Se acepta con o sin guiones y en minúscula, y se guarda siempre igual. Con otro formato no se guarda.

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
Ven el nombre y el color de perfil de los demás, sea cual sea su rol. Lo que se limita por rol es el acceso a los módulos.

## Reglas: invitar

### TEAM-11 · Invitar exige correo y rol
El rol es dueño o vendedor. La invitación llega por correo y dice qué negocio invita y con qué rol. El correo se compara sin distinguir mayúsculas. Si el correo no se pudo enviar, la invitación queda guardada, se avisa al dueño y puede volver a invitar.

### TEAM-12 · La invitación caduca a los 7 días

### TEAM-13 · Volver a invitar a un correo con invitación vigente reenvía la misma
Conserva su rol, y los 7 días vuelven a empezar. Para cambiar el rol, se cancela y se invita de nuevo.

### TEAM-14 · No se invita a quien ya es miembro activo
No se envía nada y se avisa al dueño.

### TEAM-15 · Si la invitación caducó o se canceló, invitar crea una nueva
La anterior no vuelve a ser válida.

### TEAM-16 · Solo se cancela una invitación pendiente
Una aceptada no se cancela: se da de baja al miembro.

## Reglas: aceptar

### TEAM-17 · Aceptar convierte al invitado en miembro activo
Recibe el rol de la invitación, que no se puede cambiar al aceptar. Primero entra con su correo y pone su nombre; aceptar es el último paso.

### TEAM-18 · Solo acepta el correo invitado
Con otro correo no se acepta, y la invitación sigue vigente. Se lee: "Esta invitación es para otro correo. Entra con el correo que la recibió".

### TEAM-19 · Una invitación caducada o cancelada no se acepta
Se lee: "Esta invitación ya no es válida. Pide otra al dueño del negocio".

### TEAM-20 · Aceptar dos veces no crea dos miembros
La segunda vez, la persona entra al negocio sin ver un error. Si ya le dieron de baja, la invitación aceptada no le devuelve el acceso: necesita otra.

## Reglas: cambiar de rol

### TEAM-27 · Un dueño puede hacer dueño a un vendedor activo desde la aplicación
No hace falta otra invitación. El cambio vale desde la siguiente petición de esa persona, y lo que hizo antes sigue a su nombre.

### TEAM-28 · Nadie le quita el rol ni el acceso a otro dueño
Solo el propio dueño, desde su sesión, puede pasar a vendedor o darse de baja. Si otro dueño lo intenta, el servidor lo rechaza.

## Reglas: irse y volver

### TEAM-21 · Dar de baja deja al miembro inactivo
Pierde el acceso desde su siguiente petición. No se borra, y sigue como autor de lo que hizo.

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
- Emitir facturas: va después del MVP. Entonces los datos fiscales serán necesarios para facturar.
- Comprobar el RIF con el SENIAT o impedir que dos negocios usen el mismo.
- Reasignar los clientes de un vendedor que se va: va en `03-clients.md`.
- Más roles, como contable. Se prevé añadirlos después del MVP.
- Cambiar el correo de un usuario o eliminar su cuenta. Por ahora, solo se da de baja en un negocio.
- Quitar a un dueño que perdió su correo o no quiere irse. Se resuelve a mano con soporte.
- Pantalla para cambiar de negocio.

## Code
| Regla | Archivos |
|---|---|
| TEAM-01 | `apps/web/src/app/login/`, `apps/web/src/lib/supabase/`, `supabase/templates/login-code.html`, `supabase/migrations/20261224200000_block_passwords.sql` |
| TEAM-02 | `supabase/config.jsonc` (`otp_expiry`), `apps/web/src/app/login/authErrors.ts` |
| TEAM-03 | `supabase/config.jsonc` (`max_frequency`), `apps/web/src/app/login/countdown.ts`, `apps/web/src/app/login/components/ResendCode/` |
| TEAM-04 | `apps/web/src/app/onboarding/`, `apps/api/src/modules/users/`, `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/`, `supabase/migrations/20261224180000_accept_invitations.sql` |
| TEAM-05 | `supabase/migrations/20261220204927_create_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` |
| TEAM-06 | `supabase/migrations/20261220204927_create_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` |
| TEAM-07 | `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/` |
| TEAM-08 | `supabase/migrations/20261223220000_register_businesses.sql`, `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` |
| TEAM-09 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/` (invitar y cancelar; falta editar el negocio, cambiar roles y dar de baja) |
| TEAM-10 | `supabase/migrations/20261223210000_add_profile_to_users.sql`, `apps/api/src/lib/session.ts`, `apps/api/src/modules/users/` |
| TEAM-11 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/`, `apps/api/src/lib/mail.ts` (falta la pantalla y el envío en producción) |
| TEAM-12 | `supabase/migrations/20261224120000_invite_members.sql`, `supabase/migrations/20261224180000_accept_invitations.sql` |
| TEAM-13 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/` |
| TEAM-14 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/` |
| TEAM-15 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/` |
| TEAM-16 | `supabase/migrations/20261224120000_invite_members.sql`, `apps/api/src/modules/businesses/` |
| TEAM-17 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/` (falta la pantalla) |
| TEAM-18 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/`, `supabase/config.jsonc` (`enable_confirmations`) (falta la pantalla) |
| TEAM-19 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/` (falta la pantalla) |
| TEAM-20 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/` |
| TEAM-21 | pendiente |
| TEAM-22 | pendiente |
| TEAM-23 | `supabase/migrations/20261224180000_accept_invitations.sql`, `apps/api/src/modules/businesses/` |
| TEAM-24 | pendiente |
| TEAM-25 | `apps/api/src/modules/businesses/`, `apps/web/src/app/onboarding/business/` (falta la pantalla para completarlos después) |
| TEAM-26 | `apps/web/src/app/onboarding/business/taxId.ts` |
| TEAM-27 | pendiente |
| TEAM-28 | pendiente |
| TEAM-29 | `apps/web/src/proxy.ts`, `apps/web/src/lib/supabase/` |
| TEAM-30 | `apps/web/src/components/Avatar/`, `apps/web/src/components/AvatarColorPicker/`, `apps/web/src/app/onboarding/profile/`, `apps/api/src/modules/users/`, `supabase/migrations/20261223210000_add_profile_to_users.sql` |
| TEAM-31 | pendiente |
| TEAM-32 | `apps/web/src/app/onboarding/nextStep.ts`, `apps/web/src/app/onboarding/progress.ts`, `apps/web/src/app/app/`, `apps/api/src/modules/businesses/` (falta llevar a la invitación) |
| TEAM-33 | `apps/web/src/lib/drafts.ts`, `apps/web/src/app/onboarding/business/businessDraft.ts`, `apps/web/src/app/login/components/SignOutButton/` |
