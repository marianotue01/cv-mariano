/*
==================================================
File: analytics.js
Summary: Returns country, session, and device analytics from Amplitude.
Input: GET /api/analytics and server-side Amplitude credentials.
Process: Queries the EU Dashboard REST API and caches successful results.
Output: Users by country, average daily session length, and device groups.
==================================================
*/

let cachedResult;
let cachedUntil = 0;
let pendingRequest;

class AmplitudeRateLimitError extends Error {
  constructor(retryAfter) {
    super("Amplitude returned HTTP 429");
    this.retryAfter = retryAfter;
  }
}

async function fetchMetrics(apiKey, secretKey) {
  const authorization = `Basic ${Buffer.from(`${apiKey}:${secretKey}`).toString("base64")}`;
  async function query(path, params) {
    const url = new URL(path, "https://analytics.eu.amplitude.com");
    if (params) url.search = params;
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetch(url.toString(), {
        headers: { Authorization: authorization },
        signal: AbortSignal.timeout(15000),
      });
      if (response.status === 429) {
        const header = response.headers.get("retry-after");
        let retryAfter;
        if (header !== null && /^\d+$/.test(header.trim())) {
          const seconds = Number(header);
          if (Number.isSafeInteger(seconds)) retryAfter = seconds;
        } else if (header) {
          const time = Date.parse(header);
          if (Number.isFinite(time)) retryAfter = Math.max(0, Math.ceil((time - Date.now()) / 1000));
        }
        if (attempt === 2 || (retryAfter !== undefined && retryAfter > 3)) {
          throw new AmplitudeRateLimitError(retryAfter);
        }
        const wait = retryAfter !== undefined ? retryAfter * 1000 : 500 * (2 ** attempt) + Math.random() * 250;
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      if (!response.ok) {
        throw new Error(`Amplitude returned HTTP ${response.status} for ${path}`);
      }
      return (await response.json()).data;
    }
  }

  const end = new Date();
  const dates = {
    start: `${end.getUTCFullYear()}0101`,
    end: end.toISOString().slice(0, 10).replace(/-/g, ""),
  };
  const countryChart = await query("/api/3/chart/e-y71l5fpu/query");
  const sessionChart = await query("/api/3/chart/e-3qyh6s08/query");
  const deviceChart = await query("/api/2/composition", new URLSearchParams({ ...dates, p: "device_type" }));
  const countryNames = countryChart?.xValues;
  const countryCounts = countryChart?.series?.[0];
  if (!Array.isArray(countryNames) || !Array.isArray(countryCounts) || countryNames.length !== countryCounts.length) {
    throw new Error("Amplitude returned invalid country data");
  }
  const countries = countryNames.map((country, index) => {
    const users = countryCounts[index];
    if (typeof country !== "string" || !Number.isFinite(users) || users < 0) {
      throw new Error("Amplitude returned invalid country data");
    }
    return { country, users };
  });

  const sessionDates = sessionChart?.xValues;
  const values = sessionChart?.series?.[0];
  if (!Array.isArray(sessionDates) || !Array.isArray(values) || sessionDates.length !== values.length ||
      values.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error("Amplitude returned invalid session data");
  }
  // The chart's summary averages daily values, excluding the incomplete current day.
  const completeDays = values.slice(0, -1);
  const averageSessionSeconds = completeDays.length
    ? completeDays.reduce((sum, value) => sum + value, 0) / completeDays.length
    : null;

  if (!Array.isArray(deviceChart?.xValues) || deviceChart.xValues.some((value) => typeof value !== "string")) {
    throw new Error("Amplitude returned invalid device data");
  }
  const groups = { computer: [], mobile: [], other: [] };
  for (const device of deviceChart.xValues) {
    const name = device.toLowerCase();
    if (["windows", "mac", "linux"].includes(name)) {
      groups.computer.push(device);
    } else if (["apple iphone", "iphone", "apple ipad", "ipad", "android"].includes(name)) {
      groups.mobile.push(device);
    } else {
      groups.other.push(device);
    }
  }

  const devices = { computer: 0, mobile: 0, other: 0 };
  const activeGroups = Object.entries(groups).filter(([, values]) => values.length > 0);
  if (activeGroups.length) {
    const params = new URLSearchParams({
      ...dates,
      e: JSON.stringify({ event_type: "_active" }),
      m: "uniques",
    });
    for (const [, values] of activeGroups) {
      params.append("s", JSON.stringify([{ prop: "device_type", op: "is", values }]));
    }
    const deviceUsers = await query("/api/2/events/segmentation", params);
    if (!Array.isArray(deviceUsers?.seriesCollapsed) || deviceUsers.seriesCollapsed.length !== activeGroups.length) {
      throw new Error("Amplitude returned invalid device counts");
    }
    activeGroups.forEach(([group], index) => {
      const count = deviceUsers.seriesCollapsed[index]?.[0]?.value;
      if (!Number.isInteger(count) || count < 0) {
        throw new Error("Amplitude returned invalid device counts");
      }
      devices[group] = count;
    });
  }

  return { countries, averageSessionSeconds, devices };
}

async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.AMPLITUDE_API_KEY;
  const secretKey = process.env.AMPLITUDE_SECRET_KEY;
  if (!apiKey || !secretKey) {
    console.error("Amplitude credentials are not configured");
    return res.status(500).json({ error: "Analytics are not configured" });
  }

  try {
    if (!cachedResult || Date.now() >= cachedUntil) {
      if (!pendingRequest) {
        pendingRequest = fetchMetrics(apiKey, secretKey).finally(() => {
          pendingRequest = undefined;
        });
      }
      cachedResult = await pendingRequest;
      cachedUntil = Date.now() + 15 * 60 * 1000;
    }
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json(cachedResult);
  } catch (error) {
    console.error("Error fetching Amplitude metrics:", error.message);
    if (error instanceof AmplitudeRateLimitError) {
      if (error.retryAfter !== undefined) res.setHeader("Retry-After", String(error.retryAfter));
      return res.status(503).json({ error: "Analytics temporarily rate limited" });
    }
    return res.status(502).json({ error: "Unable to load analytics" });
  }
}

module.exports = handler;
