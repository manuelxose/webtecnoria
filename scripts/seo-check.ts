import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { PUBLIC_PATHS } from "../apps/web/src/app/site/seo-route-manifest";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const port = 4417;
const apiPort = 4418;
const base = `http://127.0.0.1:${port}`;
const apiBase = `http://127.0.0.1:${apiPort}`;

function read(html: string, pattern: RegExp): string | null {
  return html.match(pattern)?.[1]?.trim() ?? null;
}

function canonical(html: string): string | null {
  return read(html, /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i);
}

function jsonLd(html: string): unknown {
  const body = read(
    html,
    /<script[^>]+id="tecnoria-jsonld"[^>]*>([\s\S]*?)<\/script>/i
  );
  assert.ok(body, "missing tecnoria-jsonld script");
  return JSON.parse(body);
}

async function waitForServer(): Promise<void> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${base}/health`);
      if (response.ok) {
        return;
      }
    } catch {
      // server still starting
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("SSR server did not start");
}

async function request(path: string, redirect: RequestRedirect = "follow") {
  return fetch(`${base}${path}`, { redirect });
}

async function main(): Promise<void> {
  // Two CMS posts: one with SEO fields outside the limits (as production's DB row), one inside them.
  const body = ["Uno", "Dos", "Tres"].map((h) => `<h2>${h}</h2><p>${"Texto editorial de prueba. ".repeat(8)}</p>`).join("");
  const cmsPosts: Record<string, object> = {
    "cuando-automatizar-procesos-empresa": {
      seoTitle: "Cuándo conviene automatizar procesos en una empresa",
      seoDescription: "Identifica cuándo un proceso manual ya está frenando a tu equipo y cómo priorizar automatizaciones con impacto real.",
    },
    "ia-para-equipos-operativos": {
      seoTitle: "IA para equipos operativos: por dónde empezar",
      seoDescription: "Cómo introducir IA en equipos operativos sin romper procesos: casos de uso, datos necesarios, gobierno y medición del impacto en el día a día.",
    },
  };
  const api = createServer((request, response) => {
    const slug = request.url?.match(/^\/api\/v1\/blog\/([^/?]+)/)?.[1] ?? "";
    if (cmsPosts[slug]) {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ slug, title: `Artículo ${slug}`, status: "publish", content: body, publishedAt: "2026-03-11", ...cmsPosts[slug] }));
      return;
    }
    response.writeHead(404, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ code: "NOT_FOUND" }));
  });
  await new Promise<void>((resolve) => api.listen(apiPort, "127.0.0.1", resolve));

  const server = spawn(
    process.execPath,
    [join(root, "apps/web/dist/server/server.mjs")],
    {
      cwd: root,
      env: {
        ...process.env,
        PORT: String(port),
        API_INTERNAL_URL: apiBase,
      },
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  const serverErrors: string[] = [];
  server.stderr.on("data", (chunk) => serverErrors.push(String(chunk)));

  try {
    await waitForServer();

    const home = await request("/");
    assert.equal(home.status, 200);
    assert.equal(home.headers.get("x-powered-by"), null);
    const homeHtml = await home.text();
    assert.equal(canonical(homeHtml), "https://tecnoriasl.com/");
    assert.match(
      homeHtml,
      /<meta[^>]+name="robots"[^>]+content="index, follow"/i
    );
    assert.match(homeHtml, /<meta[^>]+property="og:title"[^>]+content="[^"]+"/i);
    assert.match(homeHtml, /<meta[^>]+property="og:url"[^>]+content="https:\/\/tecnoriasl\.com\/"/i);
    assert.match(homeHtml, /<meta[^>]+name="twitter:card"/i);
    assert.equal((homeHtml.match(/<h1[\s>]/gi) ?? []).length, 1);
    const homeSchema = jsonLd(homeHtml) as { "@graph": unknown[] };
    assert.ok(Array.isArray(homeSchema["@graph"]));
    assert.ok(homeSchema["@graph"].length >= 3);

    const inbound = new Map<string, Set<string>>();
    for (const path of PUBLIC_PATHS) {
      const page = await request(path);
      assert.equal(page.status, 200, `${path} returned ${page.status}`);
      const html = await page.text();
      const expected =
        path === "/" ? "https://tecnoriasl.com/" : `https://tecnoriasl.com${path}`;
      assert.equal(canonical(html), expected, `${path} canonical mismatch`);
      assert.match(
        html,
        /<meta[^>]+name="robots"[^>]+content="index, follow"/i,
        `${path} is not indexable`
      );
      assert.equal(
        (html.match(/<h1[\s>]/gi) ?? []).length,
        1,
        `${path} must have exactly one H1`
      );
      // Design rule: two ink bands never touch; the footer counts as one.
      const bandTones = [
        ...html.slice(0, html.indexOf("<footer")).matchAll(/<section\b[^>]*\bclass="([^"]*)"/g),
      ].map((match) => /\bsection-dark\b/.test(match[1]));
      bandTones.push(true);
      assert.ok(
        !bandTones.some((dark, index) => dark && bandTones[index - 1]),
        `${path} has two dark bands in a row`
      );
      jsonLd(html);
      for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)"/g)) {
        if (match[1] !== path) inbound.set(match[1], (inbound.get(match[1]) ?? new Set()).add(path));
      }
    }
    // Discovery: Google found 8 sitemap URLs "unknown" with 0-2 internal links; every public URL needs 3+ linking pages.
    for (const path of PUBLIC_PATHS) {
      if (path === "/") continue;
      const from = inbound.get(path)?.size ?? 0;
      assert.ok(from >= 3, `${path} is linked from only ${from} public pages`);
    }

    const service = await request("/servicios/desarrollo-software-medida");
    assert.equal(service.status, 200);
    const serviceHtml = await service.text();
    assert.equal(
      canonical(serviceHtml),
      "https://tecnoriasl.com/servicios/desarrollo-software-medida"
    );
    const serviceSchema = jsonLd(serviceHtml) as {
      "@graph": Array<{ "@type": string }>;
    };
    assert.ok(serviceSchema["@graph"].some((item) => item["@type"] === "Service"));

    const article = await request("/blog/cuanto-cuesta-desarrollar-software-medida");
    assert.equal(article.status, 200);
    const articleHtml = await article.text();
    assert.equal(
      canonical(articleHtml),
      "https://tecnoriasl.com/blog/cuanto-cuesta-desarrollar-software-medida"
    );
    const articleSchema = jsonLd(articleHtml) as {
      "@graph": Array<{ "@type": string }>;
    };
    assert.ok(articleSchema["@graph"].some((item) => item["@type"] === "Article"));

    const notFound = await request("/this-page-does-not-exist-test-123");
    assert.equal(notFound.status, 404);
    assert.match(notFound.headers.get("x-robots-tag") ?? "", /noindex/i);
    assert.equal(canonical(await notFound.text()), null);

    // CMS SEO fields win only inside the limits; otherwise the reviewed copy in site-content is served.
    const pageTitle = (html: string) => read(html, /<title>([^<]*)<\/title>/i);
    const metaDescription = (html: string) => read(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i);
    const outOfRange = await (await request("/blog/cuando-automatizar-procesos-empresa")).text();
    assert.match(outOfRange, /Artículo cuando-automatizar/, "mock CMS post must be rendered");
    assert.equal(pageTitle(outOfRange), "Cuándo automatizar procesos en una empresa | TecnoRia");
    const fallbackMeta = metaDescription(outOfRange) ?? "";
    assert.ok(fallbackMeta.length >= 120 && fallbackMeta.length <= 160, `fallback meta length ${fallbackMeta.length}`);
    const inRange = await (await request("/blog/ia-para-equipos-operativos")).text();
    assert.equal(pageTitle(inRange), "IA para equipos operativos: por dónde empezar | TecnoRia");
    assert.match(metaDescription(inRange) ?? "", /^Cómo introducir IA en equipos operativos/);

    const blogNotFound = await request("/blog/not-a-real-article");
    assert.equal(blogNotFound.status, 404);

    const legacy = await request("/nosotros", "manual");
    assert.equal(legacy.status, 301);
    assert.equal(legacy.headers.get("location"), "/empresa");

    const authLegacy = await request("/auth-cover-login", "manual");
    assert.equal(authLegacy.status, 301);
    assert.equal(authLegacy.headers.get("location"), "/auth-login");

    const fakeAuth = await request("/auth-foo");
    assert.equal(fakeAuth.status, 404);

    const trailing = await request("/servicios/", "manual");
    assert.equal(trailing.status, 301);
    assert.equal(trailing.headers.get("location"), "/servicios");

    const uppercase = await request("/SERVICIOS", "manual");
    assert.equal(uppercase.status, 301);
    assert.equal(uppercase.headers.get("location"), "/servicios");

    const privateRoute = await request("/dashboard", "manual");
    assert.equal(privateRoute.status, 302);
    assert.match(privateRoute.headers.get("location") ?? "", /\/auth-login/);

    const missingAsset = await request("/assets/does-not-exist.js");
    assert.equal(missingAsset.status, 404);
    assert.match(missingAsset.headers.get("content-type") ?? "", /text\/plain/);

    const assetPath = read(homeHtml, /src="([^"]*main-[^"]+\.js)"/);
    if (!assetPath) {
      throw new Error("could not find a hashed JS asset in the homepage");
    }
    const normalizedAssetPath = assetPath.startsWith("/")
      ? assetPath
      : `/${assetPath}`;
    const asset = await request(normalizedAssetPath, "manual");
    assert.equal(asset.status, 200, "hashed asset must not be redirected");
    const cacheControl = asset.headers.get("cache-control") ?? "";
    assert.match(cacheControl, /immutable/);
    assert.doesNotMatch(cacheControl, /no-store/);

    if (normalizedAssetPath !== normalizedAssetPath.toLowerCase()) {
      const lowerCaseAsset = await request(
        normalizedAssetPath.toLowerCase(),
        "manual"
      );
      assert.equal(
        lowerCaseAsset.status,
        200,
        "cached lowercase asset URL must resolve"
      );
    }

    const robots = await request("/robots.txt");
    assert.equal(robots.status, 200);
    const robotsBody = await robots.text();
    assert.match(robotsBody, /Sitemap: https:\/\/tecnoriasl\.com\/sitemap\.xml/);
    assert.match(robotsBody, /Disallow: \/portal/);

    const sitemap = await request("/sitemap.xml");
    assert.equal(sitemap.status, 200);
    const sitemapBody = await sitemap.text();
    const locs = new Set(
      [...sitemapBody.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    );
    for (const path of PUBLIC_PATHS) {
      const url = path === "/" ? "https://tecnoriasl.com/" : `https://tecnoriasl.com${path}`;
      assert.ok(locs.has(url), `sitemap is missing ${url}`);
    }

    const sourceSitemap = readFileSync(
      join(root, "apps/web/src/sitemap.xml"),
      "utf8"
    );
    assert.match(sourceSitemap, /productos\/talkaris/);
    assert.match(sourceSitemap, /productos\/auctorio/);

    // --- GROWTH-03B: descriptive anchor integrity -------------------------
    // Anchors into the cost article and the service cross-links must describe
    // their destination. Generic labels ("Leer artículo", "Leer insight",
    // "Explorar landing") carried no contextual signal for the destination.
    const costArticlePath = "/blog/cuanto-cuesta-desarrollar-software-medida";
    const genericAnchor = /^(Leer artículo|Leer insight|Explorar landing)$/;

    function anchorsTo(html: string, href: string): string[] {
      const pattern = new RegExp(
        `<a\\b[^>]*href="${href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>([\\s\\S]*?)</a>`,
        "gi"
      );
      return [...html.matchAll(pattern)].map((match) =>
        match[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
      );
    }

    const homeFeatured = anchorsTo(homeHtml, costArticlePath);
    assert.ok(
      homeFeatured.length > 0,
      "home must link to the cost article in its featured insights"
    );
    for (const text of homeFeatured) {
      assert.doesNotMatch(
        text,
        genericAnchor,
        `home featured-insight anchor is still generic: "${text}"`
      );
    }
    assert.ok(
      homeFeatured.some((text) => /cuesta desarrollar software a medida/i.test(text)),
      `home featured-insight anchor must describe the cost article, got ${JSON.stringify(homeFeatured)}`
    );

    const servicesHtml = await (await request("/servicios")).text();
    for (const text of anchorsTo(servicesHtml, costArticlePath)) {
      assert.doesNotMatch(
        text,
        genericAnchor,
        `/servicios featured-insight anchor is still generic: "${text}"`
      );
    }

    // The footer also links every service with its short name, so assert on the
    // contextual sidebar link specifically rather than on any anchor to the URL.
    const articleServiceAnchors = anchorsTo(articleHtml, "/servicios/desarrollo-software-medida");
    assert.ok(
      articleServiceAnchors.includes("Ver el servicio de desarrollo de software a medida"),
      `cost article must carry a contextual service link in its sidebar, got ${JSON.stringify(articleServiceAnchors)}`
    );

    // The service cross-link cards must expose their own descriptive label.
    const crossLinkHtml = await (await request("/servicios/plataformas-saas")).text();
    assert.doesNotMatch(
      crossLinkHtml,
      /Explorar landing/,
      "service cross-links must not use the generic 'Explorar landing' anchor"
    );

    for (const html of [homeHtml, articleHtml, crossLinkHtml]) {
      assert.ok(
        anchorsTo(html, costArticlePath).every((text) => !genericAnchor.test(text)),
        "no page may carry a generic anchor into the cost article"
      );
    }

    console.log(
      `SEO checks passed: ${PUBLIC_PATHS.size} public routes, JSON-LD, 404/301, cache, sitemap and anchor integrity.`
    );
  } finally {
    server.kill();
    api.close();
    if (serverErrors.length) {
      process.stderr.write(serverErrors.join(""));
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
