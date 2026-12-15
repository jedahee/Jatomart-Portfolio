# Portfolio de José Antonio Tomás Naranjo

Portfolio editorial de **José Antonio Tomás Naranjo — 3D Artist & Rigger**. Aplicación SvelteKit/TypeScript con panel de administración privado, PostgreSQL, Supabase Auth y Storage privado. El proyecto está pensado para ejecutarse localmente con Docker y Supabase CLI, sin una cuenta de Supabase Cloud.

## Identidad y contenidos

- Toda la interfaz está en inglés, incluido el panel de administración.
- La dirección visual toma del PDF de referencia su cabecera negra, logotipo blanco, tipografía condensada y acento rojo. El PDF original se conserva en `docs/referencias/`.
- El logo de LinkedIn y la foto de perfil disponible están guardados en `static/images/`. La foto es de 200 × 200 px y no se amplía como imagen principal. El hero usa la fotografía real `static/images/linkedin-banner.jpg`, no una ilustración generada.
- El fondo gráfico del Hero y la tarjeta social se sirven localmente; no dependen de la disponibilidad de LinkedIn.
- `supabase/seed.sql` carga contenido de demostración claramente marcado como placeholder para revisar el diseño: seis proyectos públicos, un proyecto protegido, cuatro publicaciones y seis recursos. No representa trabajo real, clientes ni trayectoria confirmados; sustitúyelo desde el panel antes de publicar.
- Los enlaces sociales son los cinco perfiles oficiales facilitados. Se mantienen en el componente `src/lib/content.ts`.

## Requisitos

- Docker Engine y Docker Compose.
- Node.js **22.17 o superior** para desarrollo local y scripts de npm. La imagen Docker ya usa Node 22.
- OpenSSL para generar secretos.

El equipo de desarrollo usado durante la implementación tenía Node 20; las comprobaciones se ejecutaron con Node 22.17. El proyecto requiere Node 22 por la versión mantenida de SvelteKit y sus dependencias.

## Arranque local con Supabase y Docker

Desde esta carpeta:

1. Instala dependencias y prepara el entorno:

   ```bash
   npm install
   cp .env.example .env
   ```

2. Inicia Supabase local (Docker):

   ```bash
   npm run supabase:start
   npm run db:reset
   npx supabase@latest status -o env
   ```

Supabase CLI levanta PostgreSQL, Auth, Storage, API, Studio y Mailpit para correos de prueba. En la salida de `status -o env`, copia `API_URL`, `ANON_KEY` y `SERVICE_ROLE_KEY` a `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` de `.env`.

3. Genera el secreto para los accesos temporales a proyectos protegidos:

   ```bash
   openssl rand -base64 48
   ```

   Copia el resultado a `PROTECTED_CONTENT_SECRET`. No lo publiques ni lo reutilices.

4. Crea la primera cuenta administradora:

   ```bash
   npm run admin:create
   ```

   El script solicita el correo real del propietario; no usa una dirección predeterminada. Solo acepta Supabase local por defecto, crea un usuario Auth confirmado con `app_metadata.role=admin` y genera una contraseña aleatoria que se muestra una sola vez. Guárdala en un gestor de contraseñas. El registro público está desactivado.

5. Construye y levanta la aplicación:

   ```bash
   docker compose up --build -d
   docker compose logs -f portfolio
   ```

   - Web: <http://localhost:3000>
   - Panel: <http://localhost:3000/admin>
   - Supabase Studio: <http://localhost:54323>
   - Mailpit local: <http://localhost:54324>

### Contenido de demostración

`npm run db:reset` aplica las migraciones y `supabase/seed.sql`. El seed es idempotente y está pensado solo para revisión local. Incluye:

- Proyectos, publicaciones y recursos con textos `Demo`/`Placeholder` visibles.
- Seis publicaciones reales (dos de ArtStation y cuatro vídeos de YouTube de JATOMART) con enlace oficial y portada. Sus portadas viven en `supabase/seed-assets/social/`. Tras el reset, ejecuta `npx --yes node@22.17.0 scripts/seed-demo-covers.mjs` (o `npm run db:demo-covers` con Node 22) para subirlas al bucket privado local.
- Enlaces reales a los perfiles de JATOMART en ArtStation, Instagram, YouTube, LinkedIn y Threads.
- Un proyecto protegido de prueba: `/privado/client-rig-preview`, contraseña `jatomart-demo-2026`.
- Un recurso de descarga de prueba (`Test download — sample PDF`, PDF sin datos de proyecto) que se publica con `npm run db:demo-assets` tras el reset.
- Textos legales de demostración claramente marcados. El formulario de contacto funciona en local con ellos, pero **deben sustituirse por textos revisados antes de publicar**.

   Docker Compose conecta el contenedor de la web con Supabase local mediante `host.docker.internal`. Si cambias los puertos, ajusta `SUPABASE_DOCKER_URL`, `PUBLIC_SITE_URL` y `ORIGIN` en `.env`.

Para detener servicios:

```bash
docker compose down
npm run supabase:stop
```

`docker compose down` no elimina los volúmenes de Supabase. No uses `docker compose down -v` salvo que quieras borrar intencionadamente los datos locales.

## Desarrollo sin contenedor de la aplicación

Supabase continúa en Docker; SvelteKit puede ejecutarse directamente con Node 22:

```bash
npm run supabase:start
npm run db:reset
npm run dev
```

Para esta modalidad cambia temporalmente en `.env`:

```dotenv
PUBLIC_SITE_URL=http://localhost:5173
ORIGIN=http://localhost:5173
SUPABASE_URL=http://127.0.0.1:54321
```

## Variables de entorno

`.env.example` contiene las variables disponibles. Las claves de Supabase se obtienen del entorno local con `npx supabase@latest status -o env`.

| Variable | Uso |
|---|---|
| `PUBLIC_SITE_URL` | Origen canónico de metadatos, sitemap y robots. |
| `SUPABASE_URL` | URL de API que ve el servidor. En el contenedor la sobrescribe `SUPABASE_DOCKER_URL`. |
| `PUBLIC_SUPABASE_URL` | URL de Storage que puede resolver el navegador para mostrar descargas firmadas. En Docker local suele ser `http://localhost:54321`; en producción, la URL pública de Supabase. |
| `SUPABASE_ANON_KEY` | Clave pública de Supabase; las operaciones siguen sujetas a RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor: URLs firmadas y acceso autorizado a contenido protegido. El script local de creación de administrador también la utiliza. Nunca se serializa al navegador. |
| `PROTECTED_CONTENT_SECRET` | Firma cookies de acceso por proyecto. Debe ser aleatorio y tener al menos 32 bytes. |
| `CONTACT_TO_EMAIL` | Destinatario de avisos de contacto; no se fija una dirección inventada. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Transporte SMTP opcional. Sin SMTP, los mensajes quedan en la bandeja del panel. |
| `CONTACT_RATE_LIMIT` | Límite por IP en la ventana local de 15 minutos. |
| `ORIGIN` | Origen de la aplicación para el adaptador Node. En producción debe ser el origen HTTPS externo. |
| `ADDRESS_HEADER`, `XFF_DEPTH` | Opcionales para limitar por IP detrás de un proxy confiable. No aceptes cabeceras reenviadas de clientes no confiables. |

No guardes `.env` en Git. `.gitignore` ya excluye los ficheros de entorno.

Para probar SMTP localmente desde el contenedor, configura `SMTP_HOST=host.docker.internal`, `SMTP_PORT=54325`, `SMTP_FROM` y `CONTACT_TO_EMAIL` con datos de prueba. Mailpit captura el correo en <http://localhost:54324> y no lo envía al exterior. Si la app corre directamente con `npm run dev`, usa `SMTP_HOST=127.0.0.1`. El formulario sigue guardando mensajes en el panel aunque SMTP esté vacío.

## Cuenta y gestión

- La ruta `/admin` requiere una sesión Auth verificada y `app_metadata.role=admin`.
- No se ofrece registro público.
- El dashboard permite crear proyectos, publicaciones, vídeos y recursos.
- Los proyectos pueden ser públicos, solo-admin o protegidos para clientes. Las contraseñas se guardan mediante `scrypt`; cookies firmadas son HttpOnly y SameSite Strict.
- Los objetos de Storage están en el bucket privado `portfolio-private`. Las páginas públicas solo reciben URLs firmadas tras una consulta pública permitida por RLS; proyectos protegidos solo las reciben tras verificar la contraseña. Las URL de archivos caducan en 5 minutos.
- Los mensajes de contacto son accesibles solo desde administración. No se guarda la IP del remitente.
- Las imágenes nuevas se normalizan en el servidor a WebP de 640, 1200 y 1920 px; los listados y fichas eligen el tamaño según su uso y entregan el archivo mediante Storage privado.
- Las categorías se crean y archivan desde Configuración.
- Perfil, textos SEO, metadatos por proyecto y textos legales se editan mediante formularios; nunca se requiere tocar SQL o JSON.

### Integración de redes

- YouTube se valida y puede recuperar título/miniatura mediante el endpoint público oEmbed. No se extrae contenido mediante scraping.
- Instagram, ArtStation y Threads se pueden añadir manualmente; sus integraciones oficiales requerirían credenciales o permisos de plataforma que no se han proporcionado.
- Los vídeos de YouTube solo crean un iframe `youtube-nocookie` al pulsar «Reproducir aquí». El resto se representa como tarjeta y enlace.

### Privacidad y textos legales

El seed local incluye textos de privacidad y aviso legal marcados como `PLACEHOLDER — REPLACE BEFORE PUBLISHING` para poder probar el formulario de contacto. No son asesoramiento legal. Si esos campos se vacían, las páginas vuelven al estado pendiente y el formulario se desactiva también en servidor. Antes de publicar, el propietario debe sustituirlos por textos reales y revisados desde **Administración → Configuración**.

## Comprobaciones

```bash
npm run check
npm test
npm run db:test
npm run build
npm audit
```

- `npm run db:test` ejecuta pruebas pgTAP de RLS para rol anónimo, usuario autenticado sin permisos y administrador.
- `npm test` comprueba normalización/validación de proyectos, hashes de contraseñas y cookies firmadas.
- `npm audit` revisa dependencias.
- `GET /healthz` es la sonda de salud del contenedor.

En la comprobación local actual, Lighthouse móvil dio **100** en rendimiento, accesibilidad, buenas prácticas y SEO; LCP **1,9 s**, CLS **0,006** y TBT **0 ms**. Se validó que no hay errores de consola ni incidencias de CSP. La página aún no contiene proyectos ni imágenes definitivas, por lo que hay que repetir la medición después de cargar contenido real; Lighthouse local tampoco proporciona INP de campo.

El JSON-LD generado se parseó como JSON válido y el sitemap/robots se revisaron localmente. Antes del despliegue, contrasta los tipos Schema.org con Schema Markup Validator/Google Rich Results Test. El formulario de contacto se probó con el texto legal de demostración del seed. La previsualización de plataformas externas requiere conexión al servicio oEmbed de YouTube; Instagram, ArtStation y Threads necesitan credenciales y siguen disponibles mediante creación manual.

## Copias de seguridad

1. Exporta la base local antes de cambios importantes:

   ```bash
   mkdir -p backups
   npx supabase@latest db dump -f backups/portfolio-local.sql
   ```

2. Supabase Storage mantiene objetos en el almacenamiento local de Docker; una copia SQL por sí sola no incluye los ficheros. Para localizar el volumen:

   ```bash
   docker volume ls
   ```

   Exporta el volumen de Storage usando su nombre real y una copia fuera de Docker. En producción, programa respaldos de PostgreSQL y del bucket en el proveedor elegido y prueba restaurarlos periódicamente.

3. Guarda las migraciones versionadas de `supabase/migrations/` en Git; no guardes claves ni archivos `.env`.

## Producción

1. Provisiona una instancia Supabase de producción (o una instalación propia), crea un proyecto separado y aplica las migraciones revisadas:

   ```bash
   npx supabase@latest link --project-ref TU_PROJECT_REF
   npx supabase@latest db push
   ```

2. Crea el usuario administrador únicamente desde un entorno seguro y asigna su `app_metadata.role=admin`. No habilites signups.
3. Define las variables secretas en el gestor de secretos del proveedor, no en la imagen Docker ni en el repositorio. Genera un `PROTECTED_CONTENT_SECRET` diferente al local.
4. Define `PUBLIC_SITE_URL` y `ORIGIN` con el dominio definitivo HTTPS; configura DNS y el proxy TLS antes de activar HSTS.
5. Configura Storage, SMTP, destinatario de contacto, política de privacidad y aviso legal.
6. Despliega la imagen `Dockerfile` con `docker compose` o un servicio Node compatible. La aplicación escucha en `3000`; el adaptador Node aplica límite de cuerpo `32M`, el validador de subida limita cada archivo a 25 MiB.
7. Configura `ADDRESS_HEADER` y `XFF_DEPTH` solo si el proxy inverso es de confianza, y limita solicitudes persistentes en el proxy/WAF. Los límites de contacto, acceso de cliente y recuperación implementados en la app son por proceso; compleméntalos si se ejecutan varias réplicas.
8. Comprueba el sitemap, robots, JSON-LD, rutas privadas, permisos RLS, ficheros protegidos y experiencia móvil en el dominio final.

## Estructura principal

```text
src/
  lib/components/          componentes públicos y de administración
  lib/server/              Supabase, validación, subidas y accesos protegidos
  routes/                  páginas, acciones, sitemap y API
supabase/
  config.toml
  migrations/              esquema, RLS, Storage y funciones
  tests/                   comprobaciones pgTAP de permisos
static/images/             identidad visual local
docs/referencias/          PDF original copiado, sin alterar
```
