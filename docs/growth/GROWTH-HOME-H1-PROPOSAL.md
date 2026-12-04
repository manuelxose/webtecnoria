# Propuesta · h1 de la home (pendiente de aprobación)

**Estado:** APLICADA la propuesta A (aprobada por el usuario el 2026-12-04) en
`apps/web/src/app/site/pages/home-page.component.ts`; solo cambia el texto del `<h1>`, el lema se retira.
`npm run build:web` → exit 0 (aviso preexistente: `home-page.component.css` supera su presupuesto de 6 kB en 731 B);
`npm run test:seo` → exit 0, «SEO checks passed: 33 public routes, JSON-LD, 404/301, cache, sitemap and anchor integrity.»
SSR local verificado: `GET http://localhost:4001/` → 200 con el h1 nuevo. Sin desplegar, sin commit, revisión
independiente (§4.3) **pendiente**.
**Fecha:** 2026-12-04 · **Alcance:** solo el texto del `<h1>` de `/`. Title y meta no se tocan.

**Fuentes (solo datos ya guardados, sin consultas nuevas a GSC):**

- `docs/growth/_team/gsc-query-page-2026-11-05.json`: GSC, `queriedAt` `2026-11-05T13:39:03.481Z`,
  `sc-domain:tecnoriasl.com`, dimensiones **consulta + página**, ventanas d28 (2026-10-06 → 2026-11-02),
  d90 (2026-08-05 → 2026-11-02) y d480 (2025-07-11 → 2026-11-02), ninguna truncada. Se usan
  solo los arrays `*Target` (host `tecnoriasl.com`), así que `clientes.` y `cms.` quedan fuera.
- `docs/growth/GROWTH-03-GSC-CLUSTER.md` y `docs/growth/GROWTH-03-HANDOFF.md` como contexto
  (las filas no se suman, §2.4).

**Estado actual:**

| Elemento | Valor |
|---|---|
| h1 | `Operación precisa. Software que escala contigo.` |
| eyebrow (rediseño) | `Diseño web · Software · Agentes de IA` |
| title (`seo.update`) | `Software a medida e IA para empresas en Galicia` |
| meta description | `TecnoRia diseña software a medida, automatización e IA aplicada para empresas en Galicia y España. …` |

El h1 actual no contiene ningún término que la gente busque. Solo la marca lleva tráfico a la home.

---

## 1. Página canónica e intención (AGENTS.md §4)

- **Canónica:** `https://tecnoriasl.com/` (`path: "/"` en `seo.update`). GSC además muestra
  `http://tecnoriasl.com/` como una fila aparte. Es la misma página con otro esquema y ya está
  anotada como pendiente técnica en GROWTH-03-GSC-CLUSTER §3.4. No se resuelve aquí.
- **Intención medida de la home: de marca o navegacional.** En d28, las 13 filas consulta+página
  de la home son marca, marca mal escrita o ruido. La única con clics es `tecnoria`
  (`https`, 2 clics, 14 impr., pos. 1.64). No hay ninguna consulta comercial que no sea de marca
  con más de 1 impresión.
- La demanda de precio de **software a medida** tiene ya su propia URL canónica:
  `/blog/cuanto-cuesta-desarrollar-software-medida` (d28, `cuánto cuesta desarrollar software a medida`:
  63 impr., pos. 17.16). La de consultoría está en `/servicios/desarrollo-software-medida`.
  El h1 de la home **no debe competir** por esas consultas.

## 2. Consultas medidas que apoyan o desaconsejan el cambio

### 2.1 A favor: «diseño web / desarrollo web + Galicia» llega a la home (d480, filas de `/`)

| Consulta | Variante | clics | impr. | posición |
|---|---|---:|---:|---:|
| diseño web galicia | https | 0 | 1 | 2.0 |
| diseño paginas web galicia | https | 0 | 1 | 3.0 |
| diseñador web galicia | https | 0 | 1 | 3.0 |
| desarrollo web galicia | https | 0 | 1 | 4.0 |
| desarrollo web vigo | https | 0 | 1 | 11.0 |
| diseño paginas web vigo | https | 0 | 1 | 16.0 |
| mantenimiento web galicia | http | 0 | 4 | 19.0 |
| mantenimiento web galicia (d28 y d90) | http | 0 | 1 | 3.0 |

Google ya relaciona la home con «diseño web Galicia» y la coloca arriba, aunque con volumen
mínimo en la home. La misma familia tiene **demanda medida mayor en URLs heredadas del apex** (d480):
`/agencia-disenio-wordpress` suma 1.824 impr. y `/agencia-de-desarrollo-web` suma 1.538 impr.
en consultas de diseño o desarrollo web (por ejemplo, `desarrollo web galicia` 898 impr., pos. 61.5;
`agencia diseño web galicia` 264 impr., pos. 71.6). Ambas URLs redirigen hoy a
`/servicios/desarrollo-software-medida` (`app.routes.ts`, `seo-route-manifest.ts`).
*Estas sumas por página solo sirven para ordenar; no son totales (handoff §2.4).*

### 2.2 Sin datos: «agentes de IA», «IA», «chatbot»

0 filas consulta+página con `agente`, `ia`, `inteligencia artificial`, `chatbot` o `ai` en
**ninguna** ventana (d28, d90 y d480). Volumen y posición: **sin datos**. El término «agentes de IA»
se puede usar por decisión de marca, pero ninguna consulta medida lo respalda.

### 2.3 En contra o con precaución

- **La marca no depende del h1.** `tecnoria` ya está en pos. 1.64 (d28). Cambiar el h1 no
  desbloquea ninguna consulta medida grande de la home.
- **La demanda heredada de la home en d480 es de «agencia de marketing digital»**
  (`agencia digital galicia` 54 impr., pos. 29.4; `agencia marketing digital galicia` 47 impr., pos. 73.5).
  Corresponde al posicionamiento del sitio WordPress anterior, no al actual. No justifica el
  nuevo h1 y conviene no perseguirla.
- **d480 incluye el sitio anterior en el apex.** La demanda de «diseño web» se midió sobre
  URLs y contenido que ya no existen. Es una señal de demanda, no una previsión de lo que
  conseguirá la home nueva.
- **Los datos tienen un mes** (2026-11-05). El rediseño todavía no se ha medido.
- **Canibalización:** si el h1 dice «software a medida», la home se suma a la consulta de una URL que
  ya tiene su propia página canónica (§1). El riesgo es bajo, porque el title ya dice «Software a medida»,
  pero es la razón para no subir «software a medida» al principio del h1.

### 2.4 Veredicto

**Cambio recomendado, con impacto esperado bajo.** El h1 actual no recoge ninguna consulta medida.
La única familia no de marca en la que Google ya sitúa la home arriba es «diseño web + Galicia»,
y coincide con el nuevo posicionamiento. El riesgo para la marca es despreciable. Para la parte
de IA y agentes no hay datos. No se promete ninguna mejora de posición ni de CTR.

## 3. Propuestas de h1 (elegir una)

**A (recomendada):** `Diseño web, software a medida e IA para empresas en Galicia`

- Abre con «Diseño web» y termina en «Galicia», la familia medida del §2.1.
- Va en línea con el title (`Software a medida e IA para empresas en Galicia`) sin copiarlo.
- Usa «IA» en vez de «agentes de IA», porque ninguno de los dos tiene datos y el término corto
  encaja con el title y la meta.

**B (más de marca):** `Webs, software y agentes de IA para empresas en Galicia`

- Repite literalmente el eyebrow y el lead del rediseño, con «agentes de IA» (sin datos).
- Pierde la forma exacta «diseño web», que es la única con evidencia medida.

En los dos casos el lema `Operación precisa. Software que escala contigo.` se puede conservar
como texto secundario, sin etiqueta de encabezado. Si se mantiene, debe seguir habiendo un solo
`<h1>`, que es lo que comprueba `scripts/seo-check.ts`.

## 4. Si se aprueba

1. Cambiar solo la línea del `<h1>` en `home-page.component.ts` (opcionalmente, pasar el lema a `<p>`).
2. Ejecutar `npm run build` y después `npm run test:seo`, y citar la salida real.
3. Pasar la revisión independiente obligatoria (AGENTS.md §1) por un modelo de otra familia.
4. Medir en GSC después del despliegue: filas consulta+página de `/` a d28 para la familia
   «diseño web / desarrollo web + Galicia/Vigo» y para `tecnoria`. Comparar contra las filas de
   este documento sin sumarlas.

## 5. Pendiente fuera de este cambio (no aplicado)

No existe una página de servicio de **diseño web**. La demanda heredada de «diseño/desarrollo
web Galicia» redirige hoy a `/servicios/desarrollo-software-medida`, cuya intención es otra. Decidir
una URL canónica para «diseño web» es una tarea aparte de contenido y redirecciones, y requiere
extraer GSC fresco.

## 6. Reproducibilidad

```bash
node -e "const d=require('./docs/growth/_team/gsc-query-page-2026-11-05.json');const home=p=>/^https?:\/\/(www\.)?tecnoriasl\.com\/$/.test(p);for(const w of d.windows){console.log(w.label,JSON.stringify(w.rowsPageTarget.filter(r=>home(r.page))));w.rowsQueryPageTarget.filter(r=>home(r.page)&&/dise|web|agente|\bia\b|inteligencia|chatbot/i.test(r.query)).forEach(r=>console.log(' ',r.query,r.page,r.clicks,r.impressions,r.position));}"
```

Ejecutado el 2026-12-04 con salida 0. Las cifras de las tablas son literales de esa salida, con
la posición redondeada a 1–2 decimales.
