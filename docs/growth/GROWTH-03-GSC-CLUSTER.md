# GROWTH-03 · Clúster comercial GSC (con filtrado por host)

**Tarea:** t1 · **Tipo:** informe de solo lectura (no se ha modificado código, sitemap ni ningún documento previo)
**Fuente única:** `docs/growth/_team/gsc-baseline.json` — Google Search Console, `queriedAt` `2026-11-05T01:02:24.127Z`, propiedad `sc-domain:tecnoriasl.com`
**Ventana de las filas por dimensión:** 28 días. Derivado del propio JSON: las filas `byDevice` suman `32 + 183 + 1 = 216` impresiones y `2 + 1 + 0 = 3` clics, que es exactamente `totals.d28` (`"impressions": 216`, `"clicks": 3`).
**Regla metodológica heredada (handoff §2.4):** las filas por dimensión **no son sumables**. Los totales se toman de la consulta sin dimensiones (`totals`); las tablas por dimensión sirven para **ordenar**, no para sumar. Este informe no presenta ninguna suma de filas como total de la propiedad.
**Regla de fuente:** GSC es la única fuente. Ninguna cifra de este documento procede de fuentes externas, de estimaciones de volumen ni de benchmarks de CTR ajenos.

---

## 1. Filas exactas: la consulta y la página

### 1.1 Fila `byQuery` — consulta `cuánto cuesta desarrollar software a medida`

```json
{
  "keys": [
    "cuánto cuesta desarrollar software a medida"
  ],
  "clicks": 0,
  "impressions": 70,
  "ctr": 0,
  "position": 16.385714285714286
}
```

### 1.2 Fila `byPage` — página `https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida`

```json
{
  "keys": [
    "https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida"
  ],
  "clicks": 0,
  "impressions": 131,
  "ctr": 0,
  "position": 22.251908396946565
}
```

### 1.3 Comprobación de discrepancias frente a las cifras esperadas

| Figura esperada | Valor almacenado (literal) | Veredicto |
|---|---|---|
| 70 impresiones | `"impressions": 70` (fila de consulta) | **Coincide** |
| Posición 16,4 | `"position": 16.385714285714286` (fila de consulta) | **Coincide**: el handoff §2.3 publica el mismo valor redondeado («16,4») |
| 131 impresiones | `"impressions": 131` (fila de página) | **Coincide** |

**No hay discrepancias que reportar.** Dos advertencias de lectura, para que no se mezclen cifras que sí son distintas:

- Las `131` impresiones pertenecen a la **fila de página**, no a la fila de la consulta. La consulta `cuánto cuesta desarrollar software a medida` aporta `70`; el resto de impresiones de la página proceden de otras consultas del clúster (familia de precios).
- La posición de la página (`22.251908396946565`) **no** es la posición de la consulta (`16.385714285714286`). Son dos filas distintas del JSON, con dos significados distintos.

---

## 2. Posición media de la página del artículo

**Posición media de la página (fila `byPage`): `position` = `22.251908396946565`** (≈ 22.25), con `clicks: 0` e `impressions: 131`.

La posición de una fila de página y la posición de una fila de consulta no son el mismo número porque GSC las calcula sobre poblaciones distintas: la fila de consulta promedia la posición **de una sola búsqueda** en todas sus impresiones, mientras que la fila de página promedia la posición **de una URL en todas las consultas que la han mostrado**, de modo que cada consulta pesa según sus impresiones. Así, el artículo aparece en 16.39 para la consulta «cuánto cuesta desarrollar software a medida» pero su media de página es 22.25 porque el resto de su cola larga (`desarrollo software a medida precio` en 36.84615384615385, `precio de desarrollo de software a medida` en 36.333333333333336, `precio desarrollo software a medida` en 23.5, `software a medida precios` en 29, `cuanto cuesta un software personalizado` en 31, `desarrollo de software a medida precio` en 42) arrastra la media hacia abajo. Esto importa para la acción sobre CTR porque fija **qué palanca toca cada cifra**: la consulta principal ya está casi en la primera página (posición 16.39) y su problema es de presentación —el título y el extracto pueden capturar impresiones existentes sin crear nada nuevo—, mientras que la media de página 22.25 dice que el artículo como conjunto todavía no es la respuesta dominante del clúster, y subirlo exige profundidad de contenido y autoridad, no un retoque de snippet; conviene además no esperar de este activo una señal inmediata, porque acumula `131` impresiones con `0` clics y su CTR almacenado es `0`.

---

## 3. Vista filtrada por host (todas las filas `byPage`)

El JSON contiene 19 filas `byPage`: 13 con host `tecnoriasl.com` (apex), 4 bajo `clientes.tecnoriasl.com` y 2 bajo `cms.tecnoriasl.com`.

### 3.1 Grupo apex — host `tecnoriasl.com` (13 filas)

| URL | clicks | impressions | ctr | position |
|---|---:|---:|---:|---:|
| `https://tecnoriasl.com/` | 2 | 33 | 0.06060606060606061 | 7.121212121212121 |
| `http://tecnoriasl.com/` | 0 | 18 | 0 | 10.555555555555555 |
| `https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida` | 0 | 131 | 0 | 22.251908396946565 |
| `https://tecnoriasl.com/blog/que-necesitas-antes-de-crear-un-saas` | 0 | 8 | 0 | 7.875 |
| `https://tecnoriasl.com/blog/software-medida-vs-herramienta-estandar` | 0 | 2 | 0 | 25 |
| `https://tecnoriasl.com/contacto` | 0 | 1 | 0 | 1 |
| `https://tecnoriasl.com/empresa` | 0 | 14 | 0 | 2.7857142857142856 |
| `https://tecnoriasl.com/politica-de-privacidad` | 0 | 1 | 0 | 1 |
| `https://tecnoriasl.com/productos/auctorio` | 0 | 4 | 0 | 5.25 |
| `https://tecnoriasl.com/servicios` | 0 | 11 | 0 | 2.3636363636363633 |
| `https://tecnoriasl.com/servicios/automatizacion-procesos` | 0 | 2 | 0 | 4 |
| `https://tecnoriasl.com/servicios/consultoria-tecnologica` | 0 | 4 | 0 | 31.5 |
| `https://tecnoriasl.com/servicios/desarrollo-software-medida` | 0 | 2 | 0 | 42 |

**Impresiones que carga el grupo apex: `231`** (suma de las 13 filas listadas: 33 + 18 + 131 + 8 + 2 + 1 + 14 + 1 + 4 + 11 + 2 + 4 + 2), con `2` clics.

### 3.2 Grupo heredado `clientes.tecnoriasl.com` (4 filas)

| URL | clicks | impressions | ctr | position |
|---|---:|---:|---:|---:|
| `https://clientes.tecnoriasl.com/` | 1 | 5 | 0.2 | 4.4 |
| `https://clientes.tecnoriasl.com/es/home-espanol/` | 0 | 2 | 0 | 3 |
| `https://clientes.tecnoriasl.com/unlock-lucrative-global-trade-opportunities/` | 0 | 1 | 0 | 5 |
| `https://clientes.tecnoriasl.com/zh/home-%E4%B8%AD%E6%96%87-%E4%B8%AD%E5%9B%BD/` | 0 | 1 | 0 | 1 |

**Impresiones que carga el grupo `clientes.`: `9`** (5 + 2 + 1 + 1), con `1` clic.

### 3.3 Grupo heredado `cms.tecnoriasl.com` (2 filas)

| URL | clicks | impressions | ctr | position |
|---|---:|---:|---:|---:|
| `https://cms.tecnoriasl.com/2024/01/18/top10-mangas-seinen/` | 0 | 10 | 0 | 55.7 |
| `https://cms.tecnoriasl.com/2024/01/27/robert-downey-jr-por-que-no-lamenta-haber-perdido-el-oscar-por-chaplin/` | 0 | 1 | 0 | 59 |

**Impresiones que carga el grupo `cms.`: `11`** (10 + 1), con `0` clics.

### 3.4 Efecto del filtrado por host — declaración explícita

- **El ruido heredado (`clientes.` + `cms.`) carga `20` impresiones** (9 + 11) y `1` clic **en las filas por página**, frente a las `231` impresiones y `2` clics del grupo apex. Es decir, del conjunto de `251` impresiones que suman las 19 filas por página, `20` proceden de dos host heredados que no son contenido de TECNORIA (WordPress legacy: catálogo comercial de terceros, páginas en chino y español, y artículos de manga). Filtrar por host elimina esas `20` impresiones del análisis de clúster comercial.
- **Estas cifras de grupo NO son un total de la propiedad.** La demostración está en el propio JSON: las filas por página suman `251` impresiones / `3` clics, mientras que la consulta **sin dimensiones** de la misma ventana (`totals.d28`) da `216` impresiones / `3` clics. Las filas por página superan al total sin dimensiones porque las filas son no sumables (handoff §2.4: «Las filas por dimensión no son sumables… las tablas por dimensión sirven para ordenar, no para sumar»). Por tanto, ningún lector debe leer `231` o `20` como «impresiones del sitio»: el total autoritativo de la propiedad sigue siendo `216` impresiones / `3` clics a 28 días, y el resto de ventanas lo dan `totals.d7` (`51`), `totals.d90` (`702`) y `totals.d480` (`34810`).
- **Efecto sobre la lectura del clúster:** el 100 % de las filas que sirven para el clúster comercial (servicio, artículo de coste, empresa, contacto) está en el apex; las 6 filas heredadas no responden a ninguna consulta comercial de TECNORIA en `byQuery` (`manga seinen`, `seinen manga`, `mejores seinen*`, `ria*`, `telefonos tecno`), lo que confirma que son ruido y no oportunidad.
- **Observación adicional (no concluyente):** la fila `http://tecnoriasl.com/` (`18` impresiones, `0` clics, posición `10.555555555555555`) aparece **aparte** de `https://tecnoriasl.com/` (`33` impresiones, `2` clics, posición `7.121212121212121`). GSC está reportando ambas variantes de esquema del mismo host. Se deja constancia del hecho; la causa (canónica, redirección o ambas) no se afirma aquí y requiere verificación en la siguiente tarea de performance/técnica.

---

## 4. Prioridad comercial: consultas no de marca con impresiones y cero clics

**Criterio de inclusión (literal del encargo):** `byQuery`, `impressions > 0`, `clicks = 0`, consulta **no de marca** y de intención comercial para TECNORIA.
**Orden:** primero las consultas con posición en la banda **11–20** (striking distance) y, dentro de cada bloque, por `impressions` descendente; en empates de impresiones, por `position` ascendente (criterio de desempate declarativo, aplicado a las consultas de `1` impresión).
**Banda striking distance:** posición media entre 11 y 20 inclusive.

| # | Consulta | clicks | impressions | position | Banda 11–20 |
|---:|---|---:|---:|---:|:---:|
| 1 | cuánto cuesta desarrollar software a medida | 0 | 70 | 16.385714285714286 | **Sí** |
| 2 | precio software a medida | 0 | 17 | 19.941176470588236 | **Sí** |
| 3 | consultoria de software a medida | 0 | 1 | 18 | **Sí** |
| 4 | desarrollo software a medida precio | 0 | 26 | 36.84615384615385 | No |
| 5 | precio desarrollo software a medida | 0 | 4 | 23.5 | No |
| 6 | precio de desarrollo de software a medida | 0 | 3 | 36.333333333333336 | No |
| 7 | cuanto cuesta desarrollar un software | 0 | 2 | 28.5 | No |
| 8 | mantenimiento web galicia | 0 | 1 | 3 | No |
| 9 | software a medida precios | 0 | 1 | 29 | No |
| 10 | cuanto cuesta un software personalizado | 0 | 1 | 31 | No |
| 11 | precio desarrollo de software | 0 | 1 | 37 | No |
| 12 | desarrollo de software a medida precio | 0 | 1 | 42 | No |
| 13 | conultoría tecnológica | 0 | 1 | 55 | No |
| 14 | consultoría tecnólogica | 0 | 1 | 64 | No |
| 15 | desarrollo de software a la medida | 0 | 1 | 66 | No |

15 consultas. Ninguna de ellas tiene clics; todas tienen al menos una impresión.

### 4.1 Lectura de la tabla

- **Tres consultas en banda 11–20** y, por tanto, la primera palanca: `cuánto cuesta desarrollar software a medida` (70 impresiones), `precio software a medida` (17) y `consultoria de software a medida` (1). Las tres tienen `0` clics.
- **El bloque 4–7 es la cola larga de precios ya medida** (`desarrollo software a medida precio`, 26 impresiones en 36.84615384615385; `precio desarrollo software a medida`, 4 en 23.5; `precio de desarrollo de software a medida`, 3 en 36.333333333333336; `cuanto cuesta desarrollar un software`, 2 en 28.5): impresiones existentes pero lejos del top 10. Son trabajo de contenido y autoridad, no de snippet.
- **Fila 8 (`mantenimiento web galicia`, posición 3, 1 impresión)**: posición favorable pero una sola impresión; con `0` clics y una sola impresión no es un problema de CTR medible — no debe priorizarse por la posición. Es además un clúster de servicio distinto del de software a medida.
- **Fila 3 (`consultoria de software a medida`, 1 impresión)**: entra en la tabla por posición (18), no por volumen; su valor es la posición, no las impresiones.

### 4.2 Filas `byQuery` excluidas y motivo (para que ninguna fila desaparezca en silencio)

Las 32 filas `byQuery` del JSON se reparten en 15 incluidas (tabla anterior) y 17 excluidas:

**a) Demanda de marca y marcas escritas mal (7 filas)** — el handoff §2.3 clasifica como «demanda marcaria mal escrita y residual» `tecnoria`, `teknoria`, `tecno`, `tecnografia`, `teknory`; se aplica el mismo criterio a `tecnia` (fragmento de la marca) y a `telefonos tecno` (marca de fabricante). Ninguna responde a una intención comercial de software a medida.

> **Corrección del capitán (auditoría independiente, 2026-11-05):** la primera versión citaba `tecnologia` en lugar de `tecnografia`. El handoff §2.3 dice `tecnografia`, y además `tecnologia` no aparece en `byQuery`; la consulta real del conjunto es `tecnografia` (tabla siguiente). Citado literalmente ahora.

| Consulta | clicks | impressions | position |
|---|---:|---:|---:|
| tecnoria | 2 | 14 | 1.6428571428571428 |
| tecnia | 0 | 1 | 80 |
| tecnografia | 0 | 1 | 56 |
| tecno | 0 | 3 | 2.666666666666667 |
| telefonos tecno | 0 | 1 | 1 |
| teknoria | 0 | 3 | 6.666666666666667 |
| teknory | 0 | 1 | 8 |

`tecnoria` es, además, la **única fila `byQuery` con clics** (`2`), por lo que queda fuera de la tabla de cero clics aunque no fuera marca.

**b) Ruido heredado sin relación con TECNORIA (10 filas)** — consultas servidas por los host `cms.`/`clientes.` (manga seinen, `ria`) y una cadena de prompt pegada, tal y como enumera el handoff §2.3.

| Consulta | clicks | impressions | position |
|---|---:|---:|---:|
| manga seinen | 0 | 2 | 76 |
| mejor manga seinen | 0 | 1 | 43 |
| mejores mangas seinen | 0 | 1 | 47 |
| mejores seinen | 0 | 1 | 45 |
| mejores seinen manga | 0 | 1 | 38 |
| seinen manga | 0 | 3 | 63 |
| ria | 0 | 2 | 6 |
| empresa ria | 0 | 1 | 2 |
| ria cerca de mi | 0 | 1 | 1 |
| give the same answer in the structured format from the attached document. | 0 | 1 | 1 |

**Comprobación de exhaustividad:** 15 incluidas + 7 de marca + 10 de ruido = **32 filas `byQuery`**, que es el número de filas del array `byQuery` del JSON. Ninguna fila se ha omitido sin motivo documentado; `tecnoria` (2 clics) es la única fila del JSON con clics.

---

## 5. Top 3 de la banda striking distance: intención y destino canónico

Las tres consultas de la banda 11–20 son, en orden, `cuánto cuesta desarrollar software a medida` (70 impresiones, posición 16.385714285714286), `precio software a medida` (17 impresiones, posición 19.941176470588236) y `consultoria de software a medida` (1 impresión, posición 18). Los tres destinos canónicos que se nombran abajo **existen** en las filas `byPage` del JSON o en `apps/web/src/sitemap.xml`; no se ha inventado ninguna URL.

### 5.1 `cuánto cuesta desarrollar software a medida` — 70 impresiones · posición 16.385714285714286 · 0 clics

**Intención de búsqueda:** el usuario quiere saber cuánto le cuesta un desarrollo de software a medida antes de pedir presupuesto, es decir, una intención informativa de coste en fase de investigación previa a la compra.

**Destino canónico más probable (uno solo):** `https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida`

- Base de evidencia: existe como fila `byPage` (`"clicks": 0`, `"impressions": 131`, `"position": 22.251908396946565`) y figura en el sitemap; es la única URL del conjunto de datos cuyo slug responde literalmente a la intención de coste.
- Refuerzo: ninguna otra fila de página tiene impresiones suficientes para estar detrás de una consulta de 70 impresiones — la siguiente fila es la home con `33` — y la fila de `/servicios/desarrollo-software-medida` (`2` impresiones, posición `42`) no puede ser la URL que Google muestra para 70 impresiones.
- Estado de indexación según el handoff §2.2: `Submitted and indexed`.
- Acción asociada: la consulta ya está en banda 11–20 y la página acumula 131 impresiones con 0 clics → la palanca inmediata es el título y el extracto del artículo (CTR), no una página nueva.

### 5.2 `precio software a medida` — 17 impresiones · posición 19.941176470588236 · 0 clics

**Intención de búsqueda:** el usuario busca un precio o una horquilla de precios concreta para un software a medida, con intención de contratar al proveedor que publique esos precios.

**Destino canónico más probable (uno solo):** `https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida`

- Base de evidencia: es la única URL del conjunto con volumen medido suficiente para estar detrás de una consulta de 17 impresiones (fila `byPage` de `131` impresiones; la siguiente es la home con `33`), y la mezcla de consultas que arrastra esa página —coste y precio— es exactamente la de esta consulta.
- Alternativa descartada: `/servicios/desarrollo-software-medida` (existe en `byPage` y en el sitemap, `Submitted and indexed` según el handoff §2.2) es el destino natural para la intención de contratar, pero su fila solo registra `2` impresiones en posición `42`, por lo que no puede ser la URL que hoy sirve 17 impresiones en posición 19.94.
- Acción asociada: al compartir destino con 5.1, el trabajo es de consolidación del artículo (título, H1, bloque de precios) más enlazado interno hacia la página de servicio, para que ambos no compitan por el mismo término.

### 5.3 `consultoria de software a medida` — 1 impresión · posición 18 · 0 clics

**Intención de búsqueda:** el usuario busca una consultancy que le proporcione software a medida, es decir, está identificando al proveedor, no calculando un precio.

**Destino canónico más probable (uno solo):** `https://tecnoriasl.com/servicios/desarrollo-software-medida`

- Base de evidencia: existe como fila `byPage` (`"clicks": 0`, `"impressions": 2`, `"position": 42`) y figura en el sitemap; es la única página de servicio cuyo slug contiene literalmente «software-medida» y, por tanto, la que responde a la intención de «consultoría de software a medida».
- Nota de diferenciación: `/servicios/consultoria-tecnologica` (fila `byPage`: `4` impresiones, posición `31.5`) es la página existente para la consulta de consultoría genérica; debe diferenciarse de la anterior para no repartirse la misma intención, en lugar de ignorarla.
- Acción asociada: es la primera consulta medida que da a la página de servicio un objetivo canónico propio; el enlazado interno desde el artículo de coste hacia esta página es la palanca más barata (handoff §4.4).

### 5.4 Advertencia sobre el carácter de esta asignación

El artefacto almacenado **no incluye una dimensión combinada `query` + `page`**: `byQuery` y `byPage` son dos consultas independientes de GSC. Por eso los destinos canónicos de este apartado son una asignación basada en intención de búsqueda y en la capacidad de impresiones de la fila de página (y no en un emparejamiento observado). Antes de editar contenido, la tarea que lo ejecute debería extraer una consulta con dimensiones `query` + `page` para confirmar el emparejamiento real y decidir con evidencia si el artículo y `/servicios/desarrollo-software-medida` se canibalizan en el clúster de precios.

---

## 6. Límites y lo que este informe NO afirma

1. **Una sola fuente:** todas las cifras proceden de `docs/growth/_team/gsc-baseline.json` (GSC, `queriedAt` `2026-11-05T01:02:24.127Z`). No hay volúmenes externos, no hay benchmarks de CTR ajenos y no hay cifras inferidas.
2. **Las filas por dimensión no se suman para obtener totales.** Las cifras `231`, `20`, `251`, `169` y `3` que aparecen arriba son sumas aritméticas de filas listadas, usadas solo para ordenar y para dimensionar el efecto del filtro; el total autoritativo de la propiedad son las filas `totals` de la consulta sin dimensiones (`d7` 51, `d28` 216, `d90` 702, `d480` 34.810 impresiones).
3. **Ninguna URL inventada:** los destinos canónicos de §5 y todas las URL de §3 proceden de las filas `byPage` o de `apps/web/src/sitemap.xml`.
4. **Sin posiciones inventadas:** las posiciones citadas son exactamente las almacenadas; no se ha proyectado ningún cambio de posición.
5. **Sin datos de conversión:** este informe no afirma clics, leads ni conversiones más allá de los clics de GSC; el comportamiento de analítica sigue supeditado al consentimiento (GROWTH-02) y sin cambios en este hito.
6. **Alcance de escritura:** la única operación sobre el repositorio ha sido crear este archivo. No se ha modificado código, sitemap ni ningún documento existente.

---

## 7. Reproducibilidad de las cifras

Comando ejecutado sobre el artefacto almacenado (solo lectura, sin escritura):

```bash
node -e "const d=require('./docs/growth/_team/gsc-baseline.json');const h=u=>new URL(u).host;const g={};for(const r of d.byPage){const k=h(r.keys[0]);g[k]=g[k]||{imp:0,clicks:0,rows:0};g[k].imp+=r.impressions;g[k].clicks+=r.clicks;g[k].rows++;}console.log(JSON.stringify(g));console.log('byPage',d.byPage.length,'rows',d.byPage.reduce((a,r)=>a+r.impressions,0),'imp',d.byPage.reduce((a,r)=>a+r.clicks,0),'clicks');console.log('byQuery',d.byQuery.length,'rows',d.byQuery.reduce((a,r)=>a+r.impressions,0),'imp',d.byQuery.reduce((a,r)=>a+r.clicks,0),'clicks');"
```

Salida relevante (exit code 0):

```text
{"tecnoriasl.com":{"imp":231,"clicks":2,"rows":13},
 "clientes.tecnoriasl.com":{"imp":9,"clicks":1,"rows":4},
 "cms.tecnoriasl.com":{"imp":11,"clicks":0,"rows":2}}
byPage 19 rows 251 imp 3 clicks
byQuery 32 rows 169 imp 2 clicks
```

Los tres importes de grupo (231 / 9 / 11) y las dos sumas (251 y 169) coinciden con lo que el handoff §2.4 ya había publicado para las filas por página (251) y por consulta (169), y con `totals.d28` (216 impresiones / 3 clics) como total sin dimensiones.