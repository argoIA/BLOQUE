# Stack

> Con qué construimos y por qué. Una librería que no está aquí no se instala sin preguntar.
> Aprobado por Andrés el 2026-12-18. Las versiones se vuelven a comprobar al instalar.

## Base
| Parte | Tecnología | Por qué en este producto | Límite o coste | Alternativa descartada |
|---|---|---|---|---|
| Gestor de paquetes | pnpm 12 | Rápido y maduro para web y API en un repo | Siempre `pnpm`, nunca `npm`. Versión fijada en `package.json` | Bun: más rápido desde cero según sus datos, con menos recorrido en monorepos |
| Entorno | Node.js 26 LTS | Es lo que usa Hono en Vercel por defecto | | Bun: en beta en Vercel |
| Lenguaje | TypeScript **6.0**, estricto | Mismos tipos en web y API | No usar la 7 todavía: `typescript-eslint` y `eslint-config-next` piden una versión menor que 6.1 | TypeScript 7.1 |
| Web | Next.js 16 (App Router), React 19 | Se puede instalar en el móvil como PWA, sin pasar por tiendas | El modo sin conexión no viene completo: hay que construirlo | App nativa: más coste antes de validar |
| Estilos | Tailwind 4 | Estilos junto al componente | | CSS a mano |
| API | Hono 5 | Separa las reglas del negocio de la web y comparte tipos con ella | Versión mayor reciente. Web y API deben usar la misma | API dentro de Next.js: menos piezas, pero ata las reglas a la web |
| Datos | Supabase (Postgres) | Negocios, miembros y pedidos son datos relacionados | El plan Free se pausa tras 1 semana sin uso y no tiene copias de seguridad: las hacemos nosotros | Base de datos y login por separado |
| Login | Supabase Auth, código por correo | Trae el código de 6 dígitos, sin contraseñas | El código caduca en 1 hora por defecto y se puede pedir uno cada 60 s | Login propio |
| Tasa del BCV | [DolarAPI](https://ve.dolarapi.com) | Da el dólar y el euro oficiales sin registro. El 2026-12-29 coincidió con la web del BCV. También da las de días pasados, desde 2023 | Servicio de terceros, sin garantía. Si falla, se usa la última tasa guardada | Leer la web del BCV: se rompe si cambia su diseño |
| Correo | Resend | El correo de Supabase solo llega al equipo, 2 por hora, y no sirve para producción | Gratis: 3.000 al mes y 100 al día. Necesita un dominio propio | Correo integrado de Supabase |
| Copias de seguridad | GitHub Actions en un repositorio privado, `age` y Cloudflare R2 | El plan Free de Supabase no las tiene. No depende de Vercel y el mismo script sirve en un VPS | Gratis hasta 10 GB en R2 y 12 $ al mes de uso en GitHub. Reglas en [07-backups.md](07-backups.md) | Supabase Pro: desde 25 $ al mes |

## Librerías
| Librería | Para qué | Por qué no hacerlo a mano | Alternativa descartada |
|---|---|---|---|
| `zod` 4 | Validar lo que entra en la API | Valida y genera los tipos a la vez | Validación propia |
| `@hono/node-server` 2 | Arrancar la API en local con Node | Pieza oficial de Hono | Adaptador propio sobre `node:http` |
| `@hono/zod-validator` | Unir Zod con Hono | Los tipos llegan hasta la web | |
| `@supabase/supabase-js`, `@supabase/ssr` | Datos y sesión | Cliente oficial; las cookies de sesión son delicadas | |
| `vitest` 5 | Tests de las reglas de negocio | | |
| `eslint` 10, `eslint-config-next`, `typescript-eslint` | Revisar el código | Tres plugins de Next.js aún no declaran soporte para ESLint 10. Comprobado el 2026-12-18 que funcionan | ESLint 9, si alguno falla |
| `@tailwindcss/postcss`, `@types/*` | Piezas que piden Tailwind y TypeScript | | |

## Para más adelante
No se instala hasta que lo pida su módulo:
- **Aguantar cortes:** guardar en el dispositivo lo creado sin conexión y enviarlo después. Hace falta desde el módulo 2 (productos). Candidatas: Serwist, que Next.js menciona como opción, y Dexie para los datos locales.
- **Por comprobar entonces:** qué permite el iPhone con la app cerrada. Si no basta, habría que valorar una app nativa. La API separada serviría igual.
- **Leer el papel (OCR):** sin investigar.

## Dónde se despliega
| Parte | Servicio | Mientras desarrollamos | Con clientes reales |
|---|---|---|---|
| Web y API | Vercel | 0 $ (Hobby) | 20 $/mes (Pro, por persona) |
| Datos y login | Supabase | 0 $ (Free) | Desde 25 $/mes (Pro, copias diarias de 7 días) |
| Correo | Resend | 0 $ | 0 $ hasta 3.000 al mes |
| **Total** | | **0 $** | **Desde 45 $/mes, más el dominio** |

**Sin confirmar:** si Vercel Hobby permite uso comercial. Sus páginas de precios y límites no lo dicen; hay que leer los términos antes del primer cliente.

## Fuentes
[pnpm](https://pnpm.io/benchmarks) · [Next.js PWA](https://nextjs.org/docs/app/guides/progressive-web-apps) · [Hono y tipos](https://hono.dev/docs/guides/rpc) · [Hono en Vercel](https://vercel.com/docs/frameworks/backend/hono) · [Precios de Supabase](https://supabase.com/pricing) · [Código por correo](https://supabase.com/docs/guides/auth/auth-email-passwordless) · [Correo en Supabase](https://supabase.com/docs/guides/auth/auth-smtp) · [Precios de Vercel](https://vercel.com/pricing) · [Precios de Resend](https://resend.com/pricing) · Versiones: registro de npm
