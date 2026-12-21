import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const handlerPath = require.resolve("../../api/analytics.js");
const originalFetch = globalThis.fetch;
const originalApiKey = process.env.AMPLITUDE_API_KEY;
const originalSecret = process.env.AMPLITUDE_SECRET_KEY;

function handler() {
  delete require.cache[handlerPath];
  return require(handlerPath);
}

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalApiKey === undefined) delete process.env.AMPLITUDE_API_KEY;
  else process.env.AMPLITUDE_API_KEY = originalApiKey;
  if (originalSecret === undefined) delete process.env.AMPLITUDE_SECRET_KEY;
  else process.env.AMPLITUDE_SECRET_KEY = originalSecret;
});

test("returns saved country chart data and caches it", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  const requests = [];
  globalThis.fetch = async (url) => {
    requests.push(url);
    return { ok: true, json: async () => ({ data: { xValues: ["United States", "Spain"], series: [[100, 4]] } }) };
  };
  const getAnalytics = handler();
  const first = response();
  await getAnalytics({ method: "GET" }, first);
  assert.equal(first.statusCode, 200);
  assert.deepEqual(first.body, {
    countries: [{ country: "United States", users: 100 }, { country: "Spain", users: 4 }],
  });
  assert.deepEqual(requests, ["https://analytics.eu.amplitude.com/api/3/chart/e-y71l5fpu/query"]);
  const second = response();
  await getAnalytics({ method: "GET" }, second);
  assert.deepEqual(second.body, first.body);
  assert.equal(requests.length, 1);
});

test("rejects unsupported methods and missing credentials", async () => {
  const getAnalytics = handler();
  const wrongMethod = response();
  await getAnalytics({ method: "POST" }, wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);
  delete process.env.AMPLITUDE_API_KEY;
  delete process.env.AMPLITUDE_SECRET_KEY;
  const missing = response();
  await getAnalytics({ method: "GET" }, missing);
  assert.equal(missing.statusCode, 500);
});

test("reports invalid upstream metrics instead of inventing values", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ data: {} }) });
  const res = response();
  await handler()({ method: "GET" }, res);
  assert.equal(res.statusCode, 502);
  assert.deepEqual(res.body, { error: "Unable to load analytics" });
});

