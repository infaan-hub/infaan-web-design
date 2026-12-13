import { useEffect, useState } from "react";

// Real-data admin dashboard: every number and chart below comes from
// GET /api/admin/analytics/ (30-day series are zero-filled server-side).
// Empty periods render honest empty states — no placeholder/demo data.

const CHART_W = 640;
const CHART_H = 160;
const PAD = { l: 46, r: 12, t: 10, b: 22 };
const PLOT_W = CHART_W - PAD.l - PAD.r;
const PLOT_H = CHART_H - PAD.t - PAD.b;

function axisMax(max) {
  if (!Number.isFinite(max) || max <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(max)));
  const norm = max / pow;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return nice * pow;
}

function ChartFrame({ children, max, format }) {
  const scaleMax = axisMax(max);
  const rows = [0, 0.25, 0.5, 0.75, 1];
  return (
    <svg className="dash-chart" viewBox={`0 0 ${CHART_W} ${CHART_H}`} role="img" style={{ color: "var(--muted)" }}>
      {rows.map((f) => {
        const y = PAD.t + PLOT_H * (1 - f);
        return (
          <g key={f}>
            <line x1={PAD.l} x2={CHART_W - PAD.r} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
            <text x={PAD.l - 8} y={y + 4} textAnchor="end" fontSize="11" fill="currentColor">
              {format(scaleMax * f)}
            </text>
          </g>
        );
      })}
      {children(scaleMax)}
    </svg>
  );
}

function XLabels({ labels }) {
  const step = Math.max(1, Math.ceil(labels.length / 5));
  return labels.map((label, i) =>
    i % step === 0 ? (
      <text
        key={i}
        x={PAD.l + ((i + 0.5) * PLOT_W) / labels.length}
        y={CHART_H - 6}
        textAnchor="middle"
        fontSize="11"
        fill="currentColor"
      >
        {label}
      </text>
    ) : null
  );
}

function BarChart({ data, labels, color, format }) {
  const max = Math.max(0, ...data);
  const slot = PLOT_W / Math.max(1, data.length);
  const barW = Math.max(2, slot * 0.62);
  return (
    <ChartFrame max={max} format={format}>
      {(scaleMax) => (
        <>
          {data.map((value, i) => {
            const h = (Math.min(value, scaleMax) / scaleMax) * PLOT_H;
            return (
              <rect
                key={i}
                x={PAD.l + i * slot + (slot - barW) / 2}
                y={PAD.t + PLOT_H - h}
                width={barW}
                height={h}
                rx={Math.min(4, barW / 2)}
                fill={color}
              >
                <title>{`${labels[i] || ""}: ${format(value)}`}</title>
              </rect>
            );
          })}
          <XLabels labels={labels} />
        </>
      )}
    </ChartFrame>
  );
}

function AreaChart({ data, labels, color, format }) {
  const max = Math.max(0, ...data);
  const n = Math.max(1, data.length);
  return (
    <ChartFrame max={max} format={format}>
      {(scaleMax) => {
        const pts = data.map((value, i) => {
          const x = PAD.l + ((i + 0.5) * PLOT_W) / n;
          const y = PAD.t + PLOT_H - (Math.min(value, scaleMax) / scaleMax) * PLOT_H;
          return [x, y];
        });
        const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        const baseY = PAD.t + PLOT_H;
        const area = pts.length
          ? `${line} L${pts[pts.length - 1][0].toFixed(1)},${baseY} L${pts[0][0].toFixed(1)},${baseY} Z`
          : "";
        const last = pts[pts.length - 1];
        return (
          <>
            {area && <path d={area} fill={color} fillOpacity="0.16" stroke="none" />}
            {line && <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />}
            {last && (
              <circle cx={last[0]} cy={last[1]} r="4" fill={color}>
                <title>{`${labels[labels.length - 1] || ""}: ${format(data[data.length - 1])}`}</title>
              </circle>
            )}
            <XLabels labels={labels} />
          </>
        );
      }}
    </ChartFrame>
  );
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const w = 160;
  const h = 28;
  const max = Math.max(0, ...data);
  const n = Math.max(1, data.length);
  const pts = data
    .map((v, i) => {
      const x = (i / Math.max(1, n - 1)) * w;
      const y = max > 0 ? h - 4 - (v / max) * (h - 10) : h - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg className="dash-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2={w} y1={h - 2} y2={h - 2} stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      {data.length > 1 && <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

function Panel({ title, total, sub, children }: { title: string; total?: any; sub?: string; children: any }) {
  return (
    <div className="dash-panel">
      <div className="dash-panel-head">
        <h3>{title}</h3>
        {total !== undefined && total !== null && total !== "" ? <span className="dash-panel-total">{total}</span> : null}
      </div>
      {sub ? <p className="dash-panel-sub">{sub}</p> : null}
      {children}
    </div>
  );
}

function AdminDashboardPage({ app }) {
  const { loading, subscriptions, formatPrice, navigate, token } = app;

  const [analytics, setAnalytics] = useState(null);
  const [loadError, setLoadError] = useState("");
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    fetch("/api/admin/analytics/", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error(`Analytics request failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled && data) setAnalytics(data);
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message || "Could not load analytics.");
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const money = (v) => formatPrice(Number(v || 0), analytics?.revenue?.currency || "TZS");
  const compactMoney = (v) => {
    const n = Number(v || 0);
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}m`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
    return String(Math.round(n));
  };
  const intFmt = (v) => String(Math.round(Number(v || 0)));

  const series = analytics?.series30 || [];
  const labels = series.map((d) => String(d.date || "").slice(5));
  const revenueData = series.map((d) => Number(d.revenue || 0));
  const ordersData = series.map((d) => Number(d.orders || 0));
  const usersData = series.map((d) => Number(d.users || 0));
  const categories = analytics?.revenue_by_category || [];
  const maxCategory = Math.max(0, ...categories.map((c) => Number(c.revenue || 0)));
  const breakdown = analytics?.subscription_breakdown || { status: {}, payment_status: {} };
  const expiring = analytics?.subscriptions?.expiring_soon || [];

  return (
    <main className="main-content admin-dashboard-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin dashboard</p>
          <h2>Admin Dashboard</h2>
        </div>

        {!analytics && !loadError && <div className="form-card"><p>Loading analytics…</p></div>}
        {loadError && (
          <div className="form-card">
            <h3>Analytics unavailable</h3>
            <p>{loadError}. Refresh the page or check that you are signed in as an admin.</p>
          </div>
        )}

        {analytics && (
          <>
            <div className="dash-kpis">
              <div className="dash-kpi dash-kpi-users">
                <div className="dash-kpi-top">
                  <p className="dash-kpi-label">Total users</p>
                  <span className="dash-kpi-chip">+{analytics.users.new_last_30d} / 30d</span>
                </div>
                <p className="dash-kpi-value">{analytics.users.total}</p>
                <p className="dash-kpi-sub">
                  {analytics.users.customers} customers · {analytics.users.admins} admins
                </p>
                <Sparkline data={usersData} color="#0db3a3" />
              </div>
              <div className="dash-kpi dash-kpi-revenue">
                <div className="dash-kpi-top">
                  <p className="dash-kpi-label">Paid revenue</p>
                  <span className="dash-kpi-chip">{money(analytics.totals30?.revenue)} / 30d</span>
                </div>
                <p className="dash-kpi-value">{money(analytics.revenue.total)}</p>
                <p className="dash-kpi-sub">
                  Packages {money(analytics.revenue.package_orders)} · Systems {money(analytics.revenue.system_orders)}
                </p>
                <Sparkline data={revenueData} color="#d9a400" />
              </div>
              <div className={`dash-kpi dash-kpi-subs${analytics.subscriptions.expiring_soon_count > 0 ? " dash-kpi-alert" : ""}`}>
                <div className="dash-kpi-top">
                  <p className="dash-kpi-label">Paid subscriptions</p>
                  <span className={`dash-kpi-chip${analytics.subscriptions.expiring_soon_count > 0 ? " dash-kpi-chip-alert" : ""}`}>
                    {analytics.subscriptions.expiring_soon_count} expiring ≤7d
                  </span>
                </div>
                <p className="dash-kpi-value">{analytics.subscriptions.paid}</p>
                <p className="dash-kpi-sub">
                  {analytics.subscriptions.total} total · {analytics.subscriptions.total - analytics.subscriptions.paid} unpaid
                </p>
                <div className="dash-subbar" aria-hidden="true">
                  <span
                    className="dash-subbar-fill"
                    style={{ width: `${analytics.subscriptions.total > 0 ? (analytics.subscriptions.paid / analytics.subscriptions.total) * 100 : 0}%` }}
                  />
                </div>
                <p className="dash-kpi-foot">
                  {analytics.subscriptions.total > 0
                    ? `${Math.round((analytics.subscriptions.paid / analytics.subscriptions.total) * 100)}% paid`
                    : "No subscriptions yet"}
                </p>
              </div>
              <div className="dash-kpi dash-kpi-catalog">
                <div className="dash-kpi-top">
                  <p className="dash-kpi-label">Catalog</p>
                  <span className="dash-kpi-chip">{analytics.catalog.packages} pkgs</span>
                </div>
                <p className="dash-kpi-value">{analytics.catalog.services} services</p>
                <div className="dash-kpi-rows">
                  <span>Packages <strong>{analytics.catalog.packages}</strong></span>
                  <span>Prices <strong>{analytics.catalog.prices}</strong></span>
                </div>
                <div className="dash-subbar dash-subbar-segs" aria-hidden="true">
                  {[
                    { n: analytics.catalog.services, c: "#0db3a3" },
                    { n: analytics.catalog.packages, c: "#d9a400" },
                    { n: analytics.catalog.prices, c: "#7a5fd0" },
                  ].map((seg, i) => (
                    <span
                      key={i}
                      style={{
                        width: `${(seg.n / Math.max(1, analytics.catalog.services + analytics.catalog.packages + analytics.catalog.prices)) * 100}%`,
                        background: seg.c,
                      }}
                    />
                  ))}
                </div>
                <p className="dash-kpi-foot">Services · Packages · Prices share</p>
              </div>
            </div>

            <div className="dash-grid">
              <Panel title="Revenue — last 30 days" total={money(analytics.totals30?.revenue)} sub="Paid orders by creation date (TZS)">
                <AreaChart data={revenueData} labels={labels} color="#0db3a3" format={compactMoney} />
                {revenueData.every((v) => v === 0) && <p className="dash-empty">No paid revenue in the last 30 days.</p>}
              </Panel>

              <Panel title="Orders — last 30 days" total={analytics.totals30?.orders ?? 0} sub="Package + system orders created per day">
                <BarChart data={ordersData} labels={labels} color="#2f6fed" format={intFmt} />
                {ordersData.every((v) => v === 0) && <p className="dash-empty">No orders in the last 30 days.</p>}
              </Panel>

              <Panel title="User signups — last 30 days" total={analytics.users.new_last_30d} sub="New accounts per day">
                <BarChart data={usersData} labels={labels} color="#7a5fd0" format={intFmt} />
                {usersData.every((v) => v === 0) && <p className="dash-empty">No new users in the last 30 days.</p>}
              </Panel>

              <Panel title="Revenue by service category" total={money(analytics.revenue.total)} sub="Paid orders, all time">
                {categories.length ? (
                  <div className="dash-hbars">
                    {categories.map((c) => (
                      <div key={c.category} className="dash-hbar-row">
                        <span className="dash-hbar-label">{String(c.category).replaceAll("_", " ")}</span>
                        <span className="dash-hbar-track">
                          <span
                            className="dash-hbar-fill"
                            style={{ display: "block", width: `${maxCategory > 0 ? Math.max(2, (Number(c.revenue) / maxCategory) * 100) : 0}%` }}
                          />
                        </span>
                        <span className="dash-hbar-value">{money(c.revenue)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="dash-empty">No paid orders yet — category revenue will appear here after the first payment.</p>
                )}
              </Panel>

              <Panel title="Subscriptions breakdown" total={analytics.subscriptions.total}>
                {analytics.subscriptions.total > 0 ? (
                  <>
                    <p className="dash-panel-sub">By status</p>
                    <div className="dash-chips" style={{ marginBottom: 12 }}>
                      {Object.entries(breakdown.status).map(([k, v]) => (
                        <span key={k} className="dash-chip">{k} <strong>{String(v)}</strong></span>
                      ))}
                    </div>
                    <p className="dash-panel-sub">By payment status</p>
                    <div className="dash-chips">
                      {Object.entries(breakdown.payment_status).map(([k, v]) => (
                        <span key={k} className="dash-chip">{k} <strong>{String(v)}</strong></span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="dash-empty">No subscriptions yet.</p>
                )}
              </Panel>

              <Panel title="Expiring within 7 days" total={analytics.subscriptions.expiring_soon_count}>
                {expiring.length ? (
                  <ul className="dash-list">
                    {expiring.map((item) => (
                      <li key={item.id}>
                        <span>{item.email || item.username}</span>
                        <span className="dash-list-meta">{item.end_date || "-"}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="dash-empty">Nothing expires in the next 7 days.</p>
                )}
              </Panel>

              <Panel title="Recent users" total={analytics.users.total}>
                {analytics.recent_users?.length ? (
                  <ul className="dash-list">
                    {analytics.recent_users.map((u) => (
                      <li key={u.id}>
                        <span>
                          <strong>{u.username}</strong> · {u.email}
                        </span>
                        <span className="dash-list-meta">
                          {u.role} · {u.date_joined || "-"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="dash-empty">No users yet.</p>
                )}
              </Panel>

              <Panel title="Recent orders" total={analytics.totals30?.orders ?? 0}>
                {analytics.recent_orders?.length ? (
                  <ul className="dash-list">
                    {analytics.recent_orders.map((o) => (
                      <li key={`${o.kind}-${o.id}`}>
                        <span>
                          <strong>{o.kind}</strong> · {o.email || o.username || "-"}
                        </span>
                        <span className="dash-list-meta">
                          {o.status} · {formatPrice(o.amount, o.currency || "TZS")}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="dash-empty">No orders yet.</p>
                )}
              </Panel>
            </div>
          </>
        )}

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">recent bookings</p>
            <h2>Customer bookings</h2>
          </div>
          <button type="button" className="outline-button" onClick={() => navigate("/bookings-services")}>
            View all bookings
          </button>
        </div>

        <div className="subscription-stack">
          {[...subscriptions]
            .sort((left, right) => new Date(right.created_at || 0).getTime() - new Date(right.created_at || 0).getTime())
            .slice(0, 6)
            .map((booking) => (
              <div key={booking.id} className="subscription-card">
                <strong>{booking.user_details?.username}</strong>
                <p>{booking.business_name}</p>
                <p>{booking.package_details?.title}</p>
                <p>
                  {booking.package_details?.billing_period} -{" "}
                  {formatPrice(booking.package_details?.amount, booking.package_details?.currency)}
                </p>
                <span className={`status-pill status-${booking.status}`}>{booking.status}</span>
              </div>
            ))}
          {!loading && subscriptions.length === 0 && (
            <div className="section-card admin-empty-state">
              <h3>No bookings yet</h3>
              <p>Customer bookings will appear here once subscriptions are created.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default AdminDashboardPage;
