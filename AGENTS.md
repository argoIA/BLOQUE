# Bloque

Sistema administrativo inteligente para negocios. Empieza por las distribuidoras de Venezuela. Visión: los agentes preparan el trabajo y la persona lo acepta. Son una segunda capa: la primera versión va sin ellos.

## Dónde está cada cosa
| Busco | Voy a |
|---|---|
| Qué construimos y qué no | `specs/product.md` |
| Cómo se llama algo en código | `specs/glossary.md` |
| Con qué está hecho y qué librerías usamos | `specs/stack.md` |
| Decisiones de arquitectura | `specs/architecture.md` |
| Tipografía, colores y logo | `specs/brand.md` |
| Cómo funciona el sector | `specs/research.md` |
| En qué archivos vive una regla | Sección `## Code` de su spec |
| Todo lo de un tema (reglas, endpoints, datos) | `apps/api/src/modules/{tema}/` |
| Esquema de la base de datos | `supabase/migrations/` |
| Tests de la base de datos | `supabase/tests/` |
| Pantallas | `apps/web/src/app/` |
| Componentes | `apps/web/src/components/` |
| Reglas de accesibilidad (WCAG 2.2, nivel AA) | [WCAG Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) |
| Cómo hacer accesible un componente (teclado, ARIA) | [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/) |

## Reglas
- Método: skill `spec-first`. Spec → plan → OK → código.
- Las specs mandan. Si cambia un comportamiento, cambia su spec en el mismo commit.
- Una spec por sesión. Un componente o página a la vez.
- Ahora: Negocio y equipo, Productos e Inventario. Después, Clientes. Pedidos y Entregas esperan las respuestas de All Fresco. Andrés confirmó el 2026-12-29 que Inventario ya no las espera y que con ellos toca evaluar la interfaz.
- Crear datos aguanta cortes de luz y de internet (`specs/architecture.md`).
- Componentes y pantallas se diseñan y aprueban en Claude Design. En este proyecto no se usa Paper.
- Accesibilidad siempre: cada componente y cada pantalla se diseñan y se programan pensando en ella (teclado, foco, lector de pantalla, contraste, zoom, alto contraste y movimiento reducido). Objetivo: WCAG 2.2 nivel AA. Antes de programar, se revisa y se corrige el diseño si hace falta.
- Nombres del glosario. Archivos, código y URLs en inglés; specs en español.
- Máximo 200 líneas por archivo. Sin comentarios. Componentes agnósticos en `components/`: uno por carpeta en PascalCase con su `index.tsx` (`components/Button/index.tsx`). El nombre en PascalCase lo comprueba ESLint.
- Colores por su token semántico (`bg-action`), nunca por su valor ni por el nombre de la marca.
- Siempre `pnpm`, nunca `npm`.
- No es un MVP: la primera versión es sencilla en alcance, no en calidad. Todo va a producción.
- Hasta que la primera versión sea estable, todo se commitea en `main`, sin ramas.
- Antes de escribir código de Next.js, lee su guía en `apps/web/node_modules/next/dist/docs/`.
- Nada de "Fuera de alcance", dependencias nuevas ni cambios en remoto sin preguntar.
- Respuestas en TL;DR.

## Comandos
- `pnpm dev`: Supabase local, web en el puerto 4000 y API en el 4001. Necesita Docker abierto. Al arrancar muestra los enlaces a los componentes (`/dev`) y al buzón local, donde llegan los códigos de entrada. La primera vez: `cp apps/web/.env.example apps/web/.env.local` y `cp apps/api/.env.example apps/api/.env.local` · `pnpm test` · `pnpm build`
- `pnpm db:reset`: borra la base local y aplica las migraciones · `pnpm db:stop`: apaga Supabase y conserva los datos
- `pnpm test:db`: tests de las reglas que viven en la base de datos (`supabase/tests/`), con pgTAP, y de los cambios simultáneos, en una base temporal que se borra al terminar. Necesita Supabase encendido y no deja datos. Pasa antes de cada commit que toque `supabase/`.
- `pnpm check`: lint, tipos y tests. Pasa antes de cada commit.
