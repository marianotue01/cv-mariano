/*
==================================================
File: analytics.js
Summary: Returns data from the saved Amplitude country chart.
Input: GET /api/analytics and server-side Amplitude credentials.
Process: Queries the EU Dashboard REST API and caches successful results.
Output: Users by country.
==================================================
*/

let cachedResult;
let cachedUntil = 0;
let pendingRequest;

async function fetchMetrics(apiKey, secretKey) {
  const authorization = `Basic ${Buffer.from(`${apiKey}:${secretKey}`).toString("base64")}`;
  const response = await fetch("https://analytics.eu.amplitude.com/api/3/chart/e-y71l5fpu/query", {
    headers: { Authorization: authorization },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Amplitude returned HTTP ${response.status}`);
  }
  const countryChart = (await response.json()).data;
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

  return { countries };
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
      cachedUntil = Date.now() + 5 * 60 * 1000;
    }
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=300");
    return res.status(200).json(cachedResult);
  } catch (error) {
    console.error("Error fetching Amplitude metrics:", error.message);
    return res.status(502).json({ error: "Unable to load analytics" });
  }
}

module.exports = handler;
