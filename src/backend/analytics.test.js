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

test("returns chart metrics and deduplicated device groups for the current year", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  const requests = [];
  globalThis.fetch = async (url) => {
    requests.push(url);
    const path = new URL(url).pathname;
    let data;
    if (path.includes("e-y71l5fpu")) data = { xValues: ["United States", "Spain"], series: [[100, 4]] };
    else if (path.includes("e-3qyh6s08")) data = { xValues: ["2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"], series: [[12, 0, 6, 999]] };
    else if (path.endsWith("/composition")) data = { xValues: ["Windows", "Linux", "Apple iPhone", "Android", "(none)", "Smart TV"] };
    else data = { seriesCollapsed: [[{ value: 7 }], [{ value: 4 }], [{ value: 2 }]] };
    return { ok: true, json: async () => ({ data }) };
  };
  const getAnalytics = handler();
  const first = response();
  await getAnalytics({ method: "GET" }, first);
  assert.equal(first.statusCode, 200);
  assert.deepEqual(first.body, {
    countries: [{ country: "United States", users: 100 }, { country: "Spain", users: 4 }],
    averageSessionSeconds: 6,
    devices: { computer: 7, mobile: 4, other: 2 },
  });
  assert.equal(requests.length, 4);
  const segmentation = new URL(requests[3]);
  assert.equal(segmentation.searchParams.get("start"), `${new Date().getUTCFullYear()}0101`);
  assert.deepEqual(segmentation.searchParams.getAll("s").map((segment) => JSON.parse(segment)[0].values), [
    ["Windows", "Linux"], ["Apple iPhone", "Android"], ["(none)", "Smart TV"],
  ]);
  assert.equal(segmentation.searchParams.get("m"), "uniques");
  const second = response();
  await getAnalytics({ method: "GET" }, second);
  assert.deepEqual(second.body, first.body);
  assert.equal(requests.length, 4);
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

test("returns no average when the only day is incomplete", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () => ({
      data: url.includes("e-y71l5fpu")
        ? { xValues: [], series: [[]] }
        : url.includes("e-3qyh6s08")
          ? { xValues: ["2026-01-01"], series: [[100]] }
          : { xValues: [] },
    }),
  });
  const res = response();
  await handler()({ method: "GET" }, res);
  assert.deepEqual(res.body, { countries: [], averageSessionSeconds: null, devices: { computer: 0, mobile: 0, other: 0 } });
});

test("retries a rate-limited request without running other queries in parallel", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  let calls = 0;
  let inFlight = 0;
  let maxInFlight = 0;
  globalThis.fetch = async (url) => {
    calls++;
    inFlight++;
    maxInFlight = Math.max(maxInFlight, inFlight);
    await new Promise((resolve) => setTimeout(resolve, 1));
    inFlight--;
    if (calls === 1) return { status: 429, headers: { get: () => "0" } };
    const data = url.includes("e-y71l5fpu")
      ? { xValues: [], series: [[]] }
      : url.includes("e-3qyh6s08")
        ? { xValues: ["2026-01-01"], series: [[100]] }
        : { xValues: [] };
    return { ok: true, json: async () => ({ data }) };
  };
  const res = response();
  await handler()({ method: "GET" }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(calls, 4);
  assert.equal(maxInFlight, 1);
  assert.match(res.headers["Cache-Control"], /s-maxage=900/);
});

test("returns a rate-limit error without retrying before Retry-After", async () => {
  process.env.AMPLITUDE_API_KEY = "test-key";
  process.env.AMPLITUDE_SECRET_KEY = "test-secret";
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return { status: 429, headers: { get: () => "120" } };
  };
  const res = response();
  await handler()({ method: "GET" }, res);
  assert.equal(calls, 1);
  assert.equal(res.statusCode, 503);
  assert.equal(res.headers["Retry-After"], "120");
  assert.deepEqual(res.body, { error: "Analytics temporarily rate limited" });
});

