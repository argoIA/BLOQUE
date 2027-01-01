# 07 · Copias de seguridad

> Si se pierde la base de datos, Bloque vuelve con lo que había hace unas horas. Parte de [product.md](product.md).
> Plan aprobado por Andrés el 2027-01-01, con una copia cada 6 horas.

## Objetivo
Una mañana la base de datos de producción no responde y no se puede recuperar. Andrés descarga la última copia, la abre con su llave y la restaura en una base vacía. María entra con su correo y encuentra sus pedidos de la noche anterior.

## Reglas

### BAK-01 · Se copia toda la base cada 6 horas
A las 00:17, 06:17, 12:17 y 18:17 de Venezuela, con los negocios y también los usuarios: sin ellos nadie podría entrar. En el peor caso se pierden unas 6 horas, algo más si la tarea se retrasa. Lo "por enviar" de un dispositivo no está en ninguna copia hasta que se sincroniza.

### BAK-02 · La copia sale cifrada
Se cifra con una llave pública antes de guardarla. Solo la abre la privada, que guarda Andrés en dos sitios y no está en ningún servicio. Si se pierde, las copias no se pueden abrir.

### BAK-03 · Se guardan las últimas y una al mes
Cada copia se guarda 35 días. La primera de cada mes, 12 meses. Antes de facturar, las mensuales pasan a 10 años.

### BAK-04 · Una copia guardada no se puede borrar ni pisar
Durante 30 días las de cada día y 12 meses las mensuales, aunque alguien tenga la clave con la que se suben.

### BAK-05 · Una copia incompleta no se guarda
Si faltan los usuarios, los negocios, los pedidos o los pagos, la tarea falla.

### BAK-06 · Si falta una copia, llega un correo
Lo comprueba otro servicio, no el que copia: avisa si la última tiene más de 8 horas.

### BAK-07 · Solo se restaura en una base vacía
Al terminar se comparan las filas de cada tabla con las de la copia. Si alguna no coincide, se dice cuál y la restauración no vale.

### BAK-08 · La restauración se ensaya
Antes de tener datos reales y después cada tres meses.

## Cuando sale mal
| Situación | Qué pasa |
|---|---|
| La tarea no corre o falla | Llega el correo de BAK-06 |
| Un error borró datos hace días | Se restaura en otra base una copia anterior y se recupera lo que falta |
| Se filtra la clave que sube las copias | No abre ninguna ni borra las bloqueadas. Se cambia |

## Fuera de alcance
- Copias separadas por negocio.
- Que el cliente descargue o recupere su propia copia.

## Code
- Todo vive en un repositorio privado, `argoIA/bloque-backups`: la copia, la restauración, el aviso y la guía para restaurar.
- Un disparador nuevo en `auth` o `storage` no entra en la copia: se añade a `scripts/auth-triggers.sql` de ese repositorio.
