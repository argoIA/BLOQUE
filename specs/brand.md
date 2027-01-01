# Marca

> Aprobada por Andrés el 2026-12-18. Contrastes medidos con la fórmula de WCAG 2, redondeados hacia abajo. AA pide 4,5 en texto.

## TL;DR
Grafito, blanco y un solo color propio: el verde tornasol del bloque. Archivo para el logo y los títulos, IBM Plex Sans para textos y cifras.

## Idea
- **Qué cuenta:** el primer bloque de un negocio exitoso son unas finanzas claras.
- **Carácter:** experto moderno. Da confianza con el dinero, pero es joven y nada aburrido.
- **Independiente** de Punteko, y sin atarse a la distribución ni al ajo.

## Tokens
En código los colores se usan por su papel, nunca por su nombre: `bg-action`, no `bg-graphite`. Viven en `apps/web/src/app/globals.css`.

| Token | Valor |
|---|---|
| `surface` · `surface-muted` · `surface-subtle` | Blanco · Fondo suave · Fondo muy suave |
| `content` · `content-muted` · `content-disabled` | Tinta · Texto secundario · Borde de control |
| `line` · `line-strong` | Línea · Borde de control |
| `action` · `action-hover` · `action-active` · `action-disabled` | Grafito · Grafito claro · Tinta · Línea |
| `on-action` · `on-action-disabled` | Blanco · Texto secundario |
| `focus` | Grafito |
| `danger` · `danger-hover` · `danger-active` | El rojo de error, solo en el botón final que le quita el acceso a alguien o borra datos. Los cambios de rol van en oscuro con un aviso ámbar. Cancelar una invitación o un pedido, cerrar sesión y las opciones que solo abren una confirmación van sin rojo |
| `error` · `warning` · `success` · `pending` · `to-send` | Colores de estado |
| `profile-*` · `on-profile` | Color de perfil · Blanco |

## Tipografía
| Letra | Dónde | Valores | Por qué |
|---|---|---|---|
| Archivo | Logo | Peso 640, ancho 114 %, separación −0,012 em | Firme y ancha, sin verse gorda ni infantil |
| Archivo | Títulos | Peso 600, ancho 106 %, separación −0,012 em | Une la app con el logo |
| IBM Plex Sans | Textos, botones y cifras | Pesos 400, 500 y 600 | Distingue I, l y 1, y sus cifras miden lo mismo |

- Los montos van siempre con `font-variant-numeric: tabular-nums` y alineados a la derecha. En las tablas de Inventario, Productos y precios de un proveedor van a la izquierda, con su dato secundario debajo.
- Las dos tienen acentos y ñ, y licencia SIL OFL 1.1, que permite uso comercial en web: [Archivo](https://github.com/google/fonts/blob/main/ofl/archivo/OFL.txt) · [IBM Plex Sans](https://github.com/google/fonts/blob/main/ofl/ibmplexsans/OFL.txt).
- Peso de descarga (caracteres latinos): unos 90 KB y 40 KB.

## Colores
### Neutros
| Nombre | Valor | Uso | Contraste |
|---|---|---|---|
| Grafito | `#2b2f33` | Botón principal con letras blancas, sección actual, logo | 13,4 con blanco |
| Grafito claro | `#4b5157` | Botón al pasar el cursor, inicio del degradado oscuro | 8,0 con blanco |
| Tinta | `#1d2023` | Texto | 16,3 sobre blanco · 14,0 sobre fondo suave |
| Texto secundario | `#5b6167` | Etiquetas, montos en bolívares | 6,2 sobre blanco · 5,3 sobre fondo suave |
| Borde de control | `#858c93` | Borde de campos | 3,4 sobre blanco (pide 3) |
| Línea | `#dfe2e5` | Separadores, solo decorativa | |
| Fondo suave | `#eceef0` | Zonas de apoyo | |
| Fondo muy suave | `#f6f7f8` | Superficie del menú | |
| Blanco | `#ffffff` | Fondo de la app | |

### Verde tornasol
`linear-gradient(135deg, #d6ff4f, #2fec7f 55%, #14cfa6)`. Si hace falta un verde plano: `#2fec7f`.

- **Solo en:** el bloque del logo, la cabecera del teléfono, la base de bloques del arte de entrada y el dato de hoy en los gráficos.
- **Encima va grafito.** Contraste: 11,7 en la lima, 8,6 en el verde y 6,7 en el turquesa.
- **Nunca** como texto sobre blanco (1,5), en letras de botones ni como estado.

### Estados
Icono y texto, sin etiquetas de color. Solo tiene color lo que pide atención.

| Estado | Color | Icono | Sobre blanco |
|---|---|---|---|
| Por enviar | `#0a598f` | Flecha arriba en hexágono discontinuo | 7,3 |
| Error, "No cuadra" | `#b3261e` | Exclamación en hexágono | 6,5 |
| Aviso | `#774800` | Triángulo | 7,7 |
| Éxito, "Entregado" | `#0b6e3a` | Visto en hexágono | 6,3 · 5,4 sobre fondo suave |
| Pendiente | `#5b6167` | Reloj en hexágono | 6,2 |

- El éxito es verde en todas las pantallas. Es un verde oscuro propio, no el tornasol, que como texto no se lee (1,5).
- "Por enviar" se repite arriba en un aviso con borde discontinuo. No es lo mismo que "Pendiente" (`glossary.md`).

### Color de perfil
El fondo de las iniciales de cada persona. Solo para personas: ninguno repite un color de estado. Encima van letras blancas.

| Nombre | Token | Valor | Contraste con blanco |
|---|---|---|---|
| Violeta | `profile-violet` | `#7a4fd0` | 5,4 |
| Índigo | `profile-indigo` | `#34307e` | 11,2 |
| Petróleo | `profile-teal` | `#0f7285` | 5,5 |
| Ciruela | `profile-plum` | `#6a1f5c` | 10,7 |
| Fucsia | `profile-fuchsia` | `#c42d86` | 5,1 |
| Naranja | `profile-orange` | `#bf4d0b` | 4,9 |

- Son seis porque con más, algunos se confunden con daltonismo. Comprobados simulando protanopia y deuteranopia.
- El color nunca identifica solo a una persona: su nombre va siempre al lado.

## Forma
- Radio de 4 px en botones, campos, avisos y tarjetas. Bloque es una herramienta precisa: esquinas casi rectas.
- Campos y botones principales miden 60 px de alto (48 en las filas de una tabla), con letra de 18 px; las cajitas del código, 68 px. Se usa con el pulgar, a veces en la calle.

## Espaciado
Vertical, en múltiplos de 4 px. Con dos cifras: teléfono · escritorio.

| Entre | px |
|---|---|
| Etiqueta y campo · campo y su ayuda o error | 8 |
| Campos | 28 |
| Último campo y botón principal | 32. En el código de 6 números, 24 |
| Botones apilados | 16 |
| Título de página y contenido | 32 · 40 |
| Título de página y su botón, en el teléfono | 24 |
| Secciones | 40 · 48 |
| Título de sección y contenido | 16 |
| Título de diálogo y formulario | 24 |

| Por dentro, arriba y abajo | px |
|---|---|
| Avisos y opciones de un diálogo | 20 |
| Paneles grises | 24 |
| Celdas de tabla y filas de una lista | 32. Entre sus líneas, 12. Entre el texto y su botón de debajo, 24 (`Table/cell.ts`) |
| Tarjetas con borde | 32, con 12 entre sus líneas. En la de un producto, 28 entre sus grupos y 8 entre etiqueta y dato |
| Filas de Inicio y de los miembros por invitar | 28. Entre sus líneas, 8 |
| Cabecera de una tabla | 16 |
| Resumen gris (`Summary`), entre sus filas | 20 |
| Cuerpo de un diálogo | 24 · 32 |
| Pie de un diálogo | 20 y 24 · 24 y 24 |
| Página con menú, en el teléfono | 32 y 120, para que el menú no tape nada |

**Un dato por línea.** Nada de unir cantidad, fecha y persona con puntos, comas o guiones: primero qué, después cuándo y al final quién ("Por Andrés Argote", con `lib/shortName.ts`). Pueden seguir juntos dos datos que se leen como uno, como "5 sacos a $34,00". En los textos corridos lo hace `Lines`; en una tabla con sitio, cada dato va en su columna.

**Tablas** (aprobado por Andrés el 2026-12-31). Pocas columnas: solo lo que ayuda a decidir. Lo demás, al abrir la fila. El nombre lleva debajo su dato secundario, y un estado lleva icono y color. Las fechas van en corto: "31 dic", con el año solo si es otro y queda a medio año o más. Por debajo de `lg` (`isStacked` en `Table`) no hay cabecera: cada fila es una celda con un dato por línea y su botón al lado.

## Botones
| Botón | Para qué |
|---|---|
| `primary` | La acción que avanza o resuelve. Una por grupo: página, formulario, diálogo, aviso o fila de tabla. Puede repetirse en cada fila |
| `secondary` | Volver, cancelar, corregir, deshacer, una alternativa o abrir opciones |
| `danger` | Su regla está en los tokens |
| `ghost` | Acciones menores dentro del texto |

**Solo icono en el teléfono** (`mobileIcon`, en `Button` y `ButtonLink`): para acciones que cualquiera reconoce, como ver (`eye`), editar (`pencil`) y gestionar (`gear`). Por debajo de `lg` se ve el icono en un cuadro de 48 px, y desde `lg` el texto. El lector de pantalla oye siempre la acción con el nombre de la fila: "Ver Ajo criollo". Si el icono no se entiende solo (corregir, anular, recuperar, reenviar), se queda el texto. También se queda en un botón a todo el ancho.

Los enlaces de volver con flecha, encima de un formulario, se quedan como enlaces: son navegación.

## Elegir y escribir números
- **Grupo de opciones** (`OptionGroup`): de dos a cinco respuestas a la vista. La elegida se distingue por cuatro señales, no solo por el color: fondo muy suave, borde de 2 px en grafito, letra 600 y una marca de verificación en la esquina. Miden al menos 48 px de alto, con 8 px entre ellas. Todas miden lo mismo: en una fila, o de dos en dos (`pairs`).
- **Cantidades y dinero** (`DecimalField`): el símbolo va delante y dentro del campo, en texto secundario. El lector de pantalla oye la moneda completa. La coma separa los decimales y `1.500` es mil quinientos (`lib/parseDecimal.ts`). En todo campo de número, también en las celdas (`CellField`), solo entran cifras, coma y punto: una letra no hace nada y al pegar "Bs 1.500,50" queda `1.500,50` (`lib/onlyNumbers.ts`).
- **Filtros y selector de vista** (`SwitchGroup`): un solo componente, con texto o con icono. Botones de 44 px de alto, con 4 px entre ellos, sobre fondo muy suave. La marca se desliza de una opción a otra como la del menú, también si pasan a otra línea, y tarda siempre 250 ms.
- En alto contraste, lo elegido lleva un borde de 3 px y el foco va por fuera, para que se vean los dos.

## Iconos
Propios, de trazo, como un dibujo técnico.
- Cuadrícula de 24 y trazo de 1,75. El trazo crece con el icono, así el punto sigue siendo cuadrado.
- Puntas rectas y esquinas en ángulo: nada redondeado. Los puntos son cuadrados, del mismo ancho que el trazo, con aire entre la barra y el punto.
- Los estados van dentro del hexágono del bloque, no en un círculo. Las acciones (volver, cerrar, añadir, ver, gestionar) van sin contenedor.
- Toman el color del texto que acompañan.
- Una línea que muere en la punta de una flecha o dentro de otro trazo lleva punta plana, para que no asome.
- El hexágono discontinuo empieza a mitad de lado: así cada esquina queda entera.

## Movimiento
- En el menú, la marca de la sección actual se desliza hasta la nueva, en vertical y en horizontal. Tarda 250 ms a la de al lado y 50 ms más por cada sección de distancia, con la curva `cubic-bezier(0.4, 0, 0.2, 1)`.
- Mientras carga una página, el menú y la cabecera siguen ahí, y se muestra la misma pantalla con sus componentes reales dentro de `Loading`: lo que falta se ve en gris y no se puede pulsar. Lo que ya se sabe (título, botones, encabezados y etiquetas) se muestra desde el principio.
- El hueco en gris no lleva medidas propias: cada `loading.tsx` usa los componentes de su `page.tsx`, con los últimos datos vistos o con los de `samples.ts`. Así no se separan al cambiar un espaciado. Lo comprueba `loading.test.ts`.
- Cada `loading.tsx` cubre solo su página: si una sección tiene páginas dentro, su `page.tsx` y su `loading.tsx` van en un grupo de rutas, como `(home)`. Los últimos datos vistos se guardan por pantalla (`lastPages.ts`), así que un skeleton nunca recibe los de otra.
- Si una página falla, el menú y la cabecera siguen ahí. El mensaje dice si falló Bloque o la conexión, y «Reintentar» la vuelve a cargar sin recargar.
- Respeta el rol (un vendedor no ve huecos de costos) y la vista elegida en Productos.
- Con movimiento reducido, los cambios son inmediatos.

## Logo
BLOQUE en mayúsculas, con un bloque en lugar de la O. El bloque solo es el icono. Sus tres caras van separadas y por el hueco se ve el fondo.

| Archivo en `apps/web/public/brand/` | Cuándo |
|---|---|
| `logo.svg` | El logo, sobre fondo claro |
| `mark.svg` | El bloque solo, sin fondo: en el teléfono, en lugar del logo |
| `icon.svg` | El bloque sobre grafito: pestaña del navegador |

- Solo existen estos tres. Otra versión (fondo oscuro, un solo color, icono en PNG) se crea cuando una pantalla la necesite.
- Las letras son trazados: no hace falta tener la fuente.
- Espacio libre alrededor: al menos medio bloque.
- No cambiar los colores, no juntar las caras, no inclinar y no añadir sombras.

## Pendiente
- **Marca registrada:** nadie la ha buscado. Un cubo es una forma común en tecnología, así que hay que consultar el nombre y el símbolo antes de usarlos en público.

## Prueba final
- **A pleno sol:** cuando los vendedores usen la primera versión en la calle, con sus teléfonos, preguntarles si leen bien letras y colores. No bloquea el diseño ni el código.
