/*
==================================================
File: Amplitude.jsx
Summary:
- Input: User navigates to the Amplitude page.
- Process:
  1. Uses the shared Back button for backward navigation.
  2. Renders a full-page container with padding, background, and font styling.
  3. Places the "Back" button in the header to navigate to the previous page.
  4. Displays a page title for the Amplitude dashboard.
  5. Embeds an Amplitude analytics dashboard via an iframe.
- Output: Shows the Amplitude dashboard in a full-page layout with a floating back button for navigation.
==================================================
*/

import React, { useEffect, useState } from "react";
import BackButton from "../components/BackButton";

export default function Amplitude() {
  const [metrics, setMetrics] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadMetrics() {
      try {
        const response = await fetch("/api/analytics", { signal: controller.signal });
        if (!response.ok) throw new Error(`Analytics request failed: ${response.status}`);
        const data = await response.json();
        setMetrics(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Unable to load analytics:", err);
          setError(true);
        }
      }
    }
    loadMetrics();
    return () => controller.abort();
  }, []);

  const formatNumber = (value) => new Intl.NumberFormat("en").format(value);
  const formatDuration = (value) => {
    const seconds = Math.floor(value);
    return seconds >= 60 ? `${Math.floor(seconds / 60)}m ${seconds % 60}s` : `${seconds}s`;
  };
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-50">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(6,182,212,0.2),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.18),_transparent_30%)]" />
      <div className="bg-grid absolute inset-0 opacity-40" />
      <div className="animate-float-slow absolute -left-16 top-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="animate-float-delay absolute -right-12 bottom-10 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.7)] backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.22em] text-cyan-300">
              <span className="h-px w-10 bg-cyan-400" />
              Product intelligence
            </div>
            <BackButton />
          </div>

          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="flex items-center gap-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
                <span>CV Analytics</span>
                <img src="/analytics.png" alt="" className="h-10 w-10 shrink-0 object-contain sm:h-12 sm:w-12" />
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Discover how visitors engage with this portfolio, where they come from, and which devices they use.
              </p>
            </div>
          </div>
        </header>

        <section className="mb-8" aria-label="CV analytics">
          <h2 className="mb-4 text-xl font-bold text-white">CV analytics <span className="text-sm font-normal text-slate-400">Saved chart data</span></h2>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Users by country</h3>
              {error ? (
                <p role="alert" className="text-sm text-rose-300">Analytics are temporarily unavailable.</p>
              ) : !metrics ? (
                <p role="status" className="text-sm text-slate-400">Loading analytics...</p>
              ) : metrics.countries.length === 0 ? (
                <p className="text-slate-400">No data</p>
              ) : (
                <ul className="space-y-1 text-sm text-slate-200">
                  {metrics.countries.map(({ country, users }) => (
                    <li key={country} className="flex justify-between gap-3"><span>{country}</span><span>{formatNumber(users)}</span></li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <h3 className="mb-2 text-xs uppercase tracking-[0.2em] text-slate-400">Average session length</h3>
              {error ? (
                <p role="alert" className="text-sm text-rose-300">Analytics are temporarily unavailable.</p>
              ) : !metrics ? (
                <p role="status" className="text-sm text-slate-400">Loading analytics...</p>
              ) : (
                <>
                  <div className="text-3xl font-black tracking-tight text-white">{metrics.averageSessionSeconds === null ? "No data" : formatDuration(metrics.averageSessionSeconds)}</div>
                  <p className="mt-2 text-xs text-slate-400">This year · completed days</p>
                </>
              )}
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
              <h3 className="mb-3 text-xs uppercase tracking-[0.2em] text-slate-400">Devices · This year</h3>
              {error ? (
                <p role="alert" className="text-sm text-rose-300">Analytics are temporarily unavailable.</p>
              ) : !metrics ? (
                <p role="status" className="text-sm text-slate-400">Loading analytics...</p>
              ) : (
                <>
                  <ul className="space-y-1 text-sm text-slate-200">
                    <li className="flex justify-between gap-3"><span>Computer</span><span>{formatNumber(metrics.devices.computer)}</span></li>
                    <li className="flex justify-between gap-3"><span>Mobile / tablet</span><span>{formatNumber(metrics.devices.mobile)}</span></li>
                    <li className="flex justify-between gap-3"><span>Other / unknown</span><span>{formatNumber(metrics.devices.other)}</span></li>
                  </ul>
                  <p className="mt-3 text-xs text-slate-400">Computer includes desktops; Android may include tablets. Users may appear in multiple groups.</p>
                </>
              )}
            </div>
          </div>
        </section>

        <section id="amplitude-dashboard" className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/50 p-2 shadow-[0_18px_70px_rgba(15,23,42,0.45)] backdrop-blur-xl sm:p-3">
          <iframe
            src="https://app.eu.amplitude.com/analytics/share/477d7de2cde841179543b1fe4ce3f779"
            className="min-h-[72vh] w-full rounded-2xl border-0 bg-white"
            title="Amplitude Dashboard"
          />
        </section>
      </main>
    </div>
  );
}
