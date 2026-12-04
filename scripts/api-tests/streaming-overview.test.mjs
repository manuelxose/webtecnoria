// Plataforma de streaming (D-028 en epgchannels): el panel de TecnoRia lee el
// resumen de administración por loopback con su clave. Solo administradores, la
// clave nunca se devuelve y una plataforma caída no es un 500.
import assert from "node:assert/strict";
import test from "node:test";

import "./helpers.mjs";

const integrations = await import("../../apps/api/src/routes/v1/integrations.js");

const ok = (body) => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });

test("streaming: sends the service key and returns the platform's data", async () => {
  const calls = [];
  const result = await integrations.loadStreamingOverview(
    { url: "http://127.0.0.1:4020/api/v1/", key: "k-123" },
    async (url, init) => {
      calls.push({ url: String(url), auth: init.headers.authorization, timed: init.signal instanceof AbortSignal });
      return ok({ data: { catalogue: { published: 3 } } });
    }
  );
  assert.deepEqual(result, { ok: true, data: { catalogue: { published: 3 } } });
  assert.deepEqual(calls, [{ url: "http://127.0.0.1:4020/api/v1/integration/tecnoria/overview", auth: "Bearer k-123", timed: true }]);
});

test("streaming: no key, an upstream error or an outage degrade to 503/502, never leaking the key", async () => {
  const notConfigured = await integrations.loadStreamingOverview({ url: "http://x/api/v1", key: "" }, async () => {
    throw new Error("must not be called");
  });
  assert.equal(notConfigured.ok, false);
  assert.equal(notConfigured.status, 503);

  const upstream = await integrations.loadStreamingOverview({ url: "http://x/api/v1", key: "secret-key" }, async () => new Response("no", { status: 401 }));
  assert.equal(upstream.status, 502);
  assert.doesNotMatch(JSON.stringify(upstream), /secret-key/);

  const down = await integrations.loadStreamingOverview({ url: "http://x/api/v1", key: "secret-key" }, async () => {
    throw Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:4020 secret-key"), { code: "ECONNREFUSED" });
  });
  assert.deepEqual(down, { ok: false, status: 502, code: "STREAMING_UNREACHABLE", message: "ECONNREFUSED" });
  assert.ok(integrations.STREAMING_TIMEOUT_MS > 0 && integrations.STREAMING_TIMEOUT_MS <= 15_000);
});

test("streaming: the overview route is registered behind admin authorisation", () => {
  const route = integrations.default.stack.find((layer) => layer.route?.path === "/streaming/overview")?.route;
  assert.ok(route, "the streaming overview route must exist");
  assert.deepEqual(Object.keys(route.methods), ["get"]);
  assert.ok(route.stack.some((entry) => entry.name === "requireAdmin"));
});
