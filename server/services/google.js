import { GoogleAuth } from 'google-auth-library';
import { env } from '../config/env.js';

function credentials() {
  const raw = env.google.serviceAccount;
  if (!raw) return null;
  try { return JSON.parse(raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString()); } catch { return null; }
}
const day = (ago) => new Date(Date.now() - ago * 86400000).toISOString().slice(0, 10);

export async function getAnalytics() {
  const creds = credentials();
  const { ga4PropertyId, gscSiteUrl } = env.google;
  const status = { ga4: Boolean(creds && ga4PropertyId), searchConsole: Boolean(creds && gscSiteUrl), serviceAccountEmail: creds?.client_email || null };
  if (!status.ga4 && !status.searchConsole) return { status };
  const auth = new GoogleAuth({ credentials: creds, scopes: ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/webmasters.readonly'] });
  const client = await auth.getClient();
  const post = async (url, data) => (await client.request({ url, method: 'POST', data, timeout: 15000 })).data;
  const out = { status, errors: [], range: { from: day(28), to: day(1) } };

  if (status.ga4) {
    try {
      const url = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(ga4PropertyId)}:runReport`;
      const dateRanges = [{ startDate: day(28), endDate: day(1) }];
      const run = async (dimensions, metrics, extra = {}) => ((await post(url, { dateRanges, dimensions: dimensions.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), ...extra })).rows || [])
        .map((r) => ({ key: r.dimensionValues?.[0]?.value, values: r.metricValues.map((v) => Number(v.value)) }));
      const [totals, daily, channels, pages, devices] = await Promise.all([
        run([], ['activeUsers', 'sessions']),
        run(['date'], ['activeUsers'], { orderBys: [{ dimension: { dimensionName: 'date' } }] }),
        run(['sessionDefaultChannelGroup'], ['sessions']),
        run(['landingPage'], ['sessions'], { limit: 10 }),
        run(['deviceCategory'], ['activeUsers']),
      ]);
      out.ga4 = {
        visitors: totals[0]?.values[0] || 0,
        sessions: totals[0]?.values[1] || 0,
        organic: channels.find((c) => c.key === 'Organic Search')?.values[0] || 0,
        daily: daily.map((d) => ({ date: d.key, visitors: d.values[0] })),
        landingPages: pages.map((p) => ({ page: p.key, sessions: p.values[0] })),
        devices: devices.map((d) => ({ device: d.key, users: d.values[0] })),
      };
    } catch (e) { out.errors.push(`Google Analytics: ${e.response?.data?.error?.message || e.message}`); }
  }
  if (status.searchConsole) {
    try {
      const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gscSiteUrl)}/searchAnalytics/query`;
      const q = async (dimensions) => (await post(url, { startDate: day(28), endDate: day(1), dimensions, rowLimit: 10 })).rows || [];
      const [total, queries, pages] = await Promise.all([q([]), q(['query']), q(['page'])]);
      const map = (r) => ({ key: r.keys?.[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position });
      out.search = { totals: total[0] ? map(total[0]) : { clicks: 0, impressions: 0, ctr: 0, position: 0 }, queries: queries.map(map), pages: pages.map(map) };
    } catch (e) { out.errors.push(`Search Console: ${e.response?.data?.error?.message || e.message}`); }
  }
  return out;
}
