# Auditoría SEO previa al deploy del rediseño (2026-12-04)

Rama `redesign/agency-glass-2026-12`. Build SSR local (`node apps/web/dist/server/server.mjs`, puerto 4002)
comparado con producción (`https://tecnoriasl.com`) en las 33 URLs del sitemap, con la skill `/seo` v2.7.1
(`claude-seo doctor`: ready, browser ready). Todo lo que sigue sale de comandos ejecutados.
Lo que no se midió está en «No cubierto».

Por decisión del propietario («la auditoría ha de tomar acción»), también se corrigieron los hallazgos
que ya estaban en producción. Se registran en «Acciones tomadas».

## Veredicto

Sin bloqueos SEO para el deploy. Las URLs, canonicals, robots de las páginas públicas, hreflang, JSON-LD,
robots.txt y las URLs del sitemap no cambian. Cambian a propósito:
- el h1 de la home (cambio ya aprobado);
- titles o metas de 25 páginas (17 titles y 14 metas) (se detallan abajo);
- las directivas de las páginas privadas, que ahora son coherentes.

## Regresión producción → local (33 URLs)

| Señal | Resultado |
|---|---|
| HTTP | 33/33 devuelven 200 en ambos |
| canonical, meta robots, og:image/og:url, hreflang, lang | idénticos en 33/33 |
| title, meta description | cambian donde se reescribieron (ver «Acciones tomadas»); las demás, idénticas |
| h1 | 1 por página en 33/33; solo cambia la home («Diseño web, software a medida e IA para empresas en Galicia») |
| JSON-LD | idéntico en 31/33. En 2 artículos `datePublished`/`dateModified` pasa de `2026-03-11T00:00:00.000Z` a `2026-03-11`. En local la API no está levantada y se sirve el contenido de respaldo, así que no lo causa el rediseño; ambos formatos son ISO 8601 válidos |
| robots.txt | idéntico byte a byte |
| sitemap.xml | mismas 33 URLs; solo cambia `<lastmod>` (ver «Indexación y sitemap») |
| Enlaces internos del contenido principal | 0 destinos perdidos en 33/33. Única diferencia: `/cdn-cgi/l/email-protection` (ofuscación de Cloudflare en producción) frente a `mailto:` en local |
| Saltos de nivel de encabezado | 0 en ambos |
| Imágenes sin alt | 0 en ambos (en local los heros son tipográficos o escenas SVG) |
| 404 | mismo estado, cabeceras y directivas que producción |

Checks deterministas de la skill (`page_checks.py --file`, 7 páginas, prod y local): no aparece ningún problema
nuevo y desaparece `first-image-lazy-loaded` de la home.

## Acciones tomadas

### Titles y metas (umbrales de la skill: title 30–60, meta 120–160)

Escaneo final del HTML servido en local: **33/33 dentro de rango.** Antes había title demasiado largo en
/servicios, /blog, /metodologia, /empresa y /contacto, meta demasiado larga en /blog y title de 19 caracteres en /mapa-web.

Titles nuevos (el sufijo « | TecnoRia» lo añade `SeoService`):

| Ruta | Title |
|---|---|
| /servicios | Servicios de software, automatización e IA |
| /soluciones | Soluciones para operaciones, producto e IA |
| /casos-de-exito | Casos de éxito en software, producto e IA |
| /metodologia | Método de trabajo para proyectos de software e IA |
| /empresa | Empresa tecnológica de software a medida e IA |
| /blog | Recursos: software a medida, automatización e IA |
| /productos/talkaris | Talkaris — Plataforma de chatbots para empresas |
| /productos/auctorio | Auctorio — Plataforma editorial con IA |
| /faq | Preguntas frecuentes sobre software e IA aplicada |
| /contacto | Contacto para software a medida e IA en Galicia |
| /mapa-web | Mapa web de servicios, productos y recursos |
| 6 artículos estáticos (`site-content.ts`) | Cuándo automatizar procesos en una empresa · Qué debe salir de un discovery técnico · Automatización documental: finanzas y operaciones · Asistentes internos para onboarding y soporte · Roadmap B2B: qué entra en el primer build · Cuadros de mando operativos cuando Excel no basta |

Metas reescritas:
- las 5 de servicios;
- /blog, Talkaris, Auctorio, /politica-de-privacidad y /mapa-web;
- 4 artículos: cuándo automatizar, SaaS, legacy y roadmap.

Criterio: se acortan sin quitar el término principal que ya tenía cada página. Solo hay consulta GSC medida
(snapshot `_team/gsc-query-page-2026-11-05.json`) en dos casos, y la reescritura los conserva:
- /contacto incorpora «Galicia» por la consulta «consultoria digital galicia» (64 impresiones en d480).
- La meta de consultoría mantiene el arranque «Consultoría tecnológica para empresas:» (1462 impresiones en d480).

El resto no tiene datos GSC por consulta: el efecto en CTR es `sin datos` hasta medirlo tras el deploy.

### Páginas privadas

`/auth-login`, `/auth-signup`, `/auth-re-password` y `/acceso-restringido` enviaban meta `index, follow` y un
canonical a la home, en contra de la cabecera `X-Robots-Tag: noindex, nofollow`. Ahora cada una llama a
`SeoService.update({ …, noIndex: true })`. Resultado servido en local:
- meta `noindex, nofollow`, sin canonical y title propio en las tres de auth;
- la cabecera sigue igual.

`/acceso-restringido` devuelve un 302 a `/auth-login` sin sesión, así que su title solo se ve con sesión.

### Peso del CSS

Se quitaron de `styles.css` y `editorial.css` las reglas cuyas clases no aparecen en ningún archivo de `apps/web/src`
ni en `server.ts`: 276 selectores y 177 reglas, todas de diseños anteriores. Script:
- respeta los nombres de clase construidos en código (`prefijo-${x}`);
- no toca selectores de `article-content`/`article-body` (HTML del CMS) ni `@keyframes`.

| | Sin comprimir | Transferencia estimada (build) |
|---|---|---|
| Antes de podar | 107,55 kB | 18,00 kB |
| Después | 89,85 kB | 15,45 kB |
| Producción hoy | 71 kB | 14 kB gzip servido |

Prueba de que no cambia nada visible: con Chrome sin interfaz se tomaron los estilos computados de cada elemento
(incluidos `::before`/`::after`, sin `animation`/`transition`):
- 33 rutas del sitemap, más 4 privadas y una 404, a 375 y 1440 px con movimiento reducido: 76 capturas y 19 041 elementos;
- comparación en el mismo build, cambiando solo la hoja de estilos: **74/76 capturas idénticas en todas las propiedades**;
- las 2 restantes son artículos del CMS con 9 elementos de más o de menos. Dos capturas seguidas del mismo build
  difieren igual (4/76) en artículos distintos cada vez: es ruido del contenido de respaldo de la API, no del CSS.

### Test nuevo

`scripts/seo-check.ts` comprueba en cada ruta que nunca hay dos bandas `section-dark` seguidas (el footer cuenta
como banda). Se verificó que detecta un caso malo preparado a propósito y que pasa en las 33 páginas actuales.

## Texto retirado

- `/blog`: de 1037 a 540 palabras (−48 %). Se retiran:
  - el texto que describía el propio diseño;
  - el panel de clusters;
  - la lista de títulos aún no publicados.

  Se mantienen los 13 artículos y todos sus enlaces. GSC: 0 filas en d28 y 4 impresiones en d90. Riesgo bajo.
- Artículos: entre −1 % y −7 % (el subtítulo de «relacionados» y el texto del hero). El cuerpo está intacto.

## Rendimiento (laboratorio, no de campo)

- El CSS externo se carga en asíncrono (`media="print"` + `onload`) con el CSS crítico en línea, así que no bloquea el render.
- Navegador integrado, 375×812, localhost sin limitar la red: el elemento LCP es el h1 de texto en todas
  (home 644 ms, servicios 584 ms, artículo 512 ms, metodología 476 ms, blog 504 ms) y CLS 0,000 en todas.
  No sirve para comparar con CrUX.

### Artículos servidos desde el CMS

Antes, `cuando-automatizar-procesos-empresa` tomaba title y meta de la BD sin más:
- title: «Cuándo conviene automatizar procesos en una empresa | TecnoRia», 62 caracteres;
- meta: 115 caracteres.

Ahora `article-page.component.ts` usa los campos `seoTitle`/`seoDescription` de la BD solo si caben en los límites
(title de 19 a 49 caracteres antes del sufijo, meta de 120 a 160). Si no caben, sirve la versión revisada de
`site-content.ts`. Sin cambios en la BD:
- el editor del panel sigue mandando mientras respete los límites;
- el artículo deja de depender de que alguien lo corrija a mano.

`test:seo` lo comprueba con dos posts simulados del CMS, uno fuera de rango (con los valores de producción)
y otro dentro.

### Indexación y sitemap (GSC, consulta de solo lectura del 2026-12-04)

`node scripts/gsc-query.mjs sitemaps` e `inspect` sobre las 33 URLs del sitemap:
- **Sitemap:** enviado el 2026-11-05 y descargado por última vez el 2026-11-25; 33 enviadas, 0 errores y 0 avisos.
  El campo `indexed: 0` de la API no coincide con la inspección por URL y no se usa.
- **Indexadas:** 25 de 33, todas con canonical de Google igual al propio.
- **Desconocidas para Google (8):**
  - `/servicios/inteligencia-artificial-empresas`;
  - `/casos-de-exito`;
  - `/productos/talkaris`;
  - 5 artículos: chatbots, migrar legacy, discovery técnico, roadmap B2B y cuadros de mando.
- **Producción, pedida con user-agent de Googlebot:** las 8 devuelven 200, `index, follow`, canonical propio y sin
  `X-Robots-Tag`. No hay bloqueo técnico; el problema es de descubrimiento y prioridad.

Causas corregibles en el código y lo hecho:

| Causa | Corrección |
|---|---|
| 28 de 33 `<lastmod>` decían 2026-03-11 aunque el contenido cambió | todas a `2026-12-04`, la fecha del rediseño (cambian textos y titles en todas las páginas) |
| `/productos/talkaris`: 1 página enlazaba | enlace desde el servicio de chatbots y grupo «Productos» en /mapa-web (que no listaba los productos ni la política de privacidad) |
| Los 6 artículos más recientes solo los enlazaban /blog y /mapa-web: «relacionados» mostraba siempre los mismos 3 | relacionados = el artículo de coste fijo (la mayor fuga de CTR medida, GROWTH-03) y otros 2 en rotación. Además, cada servicio enlaza los artículos de su intención (automatización → documental y cuadros de mando; IA → asistentes internos; SaaS → roadmap B2B; consultoría → discovery y CRM/ERP) |

Páginas que enlazan a cada URL (producción → local): Talkaris 1 → 3; discovery, CRM/ERP, documental,
asistentes, roadmap y cuadros de mando 2 → 5; chatbots 6 → 8. El artículo de coste no cambia. Cuándo automatizar
y software a medida vs estándar bajan de 16–17 a 6–7, y siguen indexados.

`test:seo` exige ahora que toda URL pública tenga al menos 3 páginas que la enlacen. Verificado: falla sobre el build
anterior («/productos/talkaris is linked from only 1 public pages») y pasa sobre el nuevo.

`/servicios/inteligencia-artificial-empresas` y `/casos-de-exito` ya estaban enlazadas desde las 33 páginas
(navegación y pie). Para ellas solo cabe que Google vuelva a rastrear tras el deploy, con el sitemap reenviado.
La Indexing API no sirve: Google la limita a ofertas de empleo y emisiones en directo.

## Pruebas (salida real, build final)

- `npm run build:web`: exit 0, sin avisos de presupuesto.
- `npm run test:seo`: «SEO checks passed: 33 public routes, JSON-LD, 404/301, cache, sitemap and anchor integrity.»
  Incluye las comprobaciones nuevas de enlaces entrantes y de la SEO de los artículos del CMS.
- `npm run test:consent`: tests 22, pass 22, fail 0.
- `npm run test:browser`: tests 24, pass 24, fail 0 en el build final. En una pasada anterior, 1 de 5 ejecuciones
  falló un `strictEqual` con mensaje propio (actual 2, expected 1); la salida quedó cortada y no se identificó
  el test. Apunta a un conteo de peticiones dependiente del tiempo, **no confirmado**.

## Pendiente

- **Tras el deploy:** reenviar el sitemap (`node scripts/gsc-query.mjs submit-sitemap`) y, a los 7 días,
  reinspeccionar las 8 URLs desconocidas.
- Revisión independiente por otra familia de modelos (AGENTS.md §1): pendiente.
- Test intermitente de `test:browser`: identificarlo en la próxima ejecución que falle.

## No cubierto

- Datos de campo (CrUX/PSI): localhost no es alcanzable desde las APIs. Medir tras el deploy.
- Auditoría de producción con subagentes (GEO, backlinks, clusters, competencia): mide el sitio en vivo,
  no el rediseño, y no se lanzó.
- Consultas de GSC: el snapshot es del 05/11/2026. La indexación sí se reconsultó el 04/12/2026.

## Seguimiento tras el deploy

1. A los 28 días, GSC por página para:
   - las 25 páginas con title o meta nuevos (CTR e impresiones frente a los 28 días previos);
   - /blog;
   - las páginas con figura nueva.

   Indicador adelantado: impresiones de 7 días frente a los 7 previos. Si el CTR de una página cae y sus
   impresiones no suben, se restaura su title anterior.
2. CrUX/PSI de la home y /servicios.
3. Indexación: las 8 URLs desconocidas deben pasar a «Submitted and indexed» o, al menos, «Crawled». Si a los
   28 días siguen como «URL is unknown to Google», el problema no es de enlaces ni de sitemap y hay que revisar
   cómo trata Cloudflare al Googlebot real (los logs del servidor deben mostrar sus visitas).
