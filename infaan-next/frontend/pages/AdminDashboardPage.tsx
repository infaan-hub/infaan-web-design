import { useEffect, useState } from "react";

function AdminDashboardPage({ app }) {
  const {
    loading,
    subscriptions,
    formatPrice,
    navigate,
    token,
  } = app;


  const [analytics, setAnalytics] = useState(null);
  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    fetch("/api/admin/analytics/", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setAnalytics(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token]);


  return (
    <main className="main-content">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin dashboard</p>
          <h2>Admin Dashboard</h2>
        </div>

        {analytics && (
          <div className="form-card">
            <h3>Overview</h3>
            <p>
              Users: {analytics.users.total} ({analytics.users.customers} customers, {analytics.users.admins} admins) · New (30d): {analytics.users.new_last_30d}
            </p>
            <p>
              Subscriptions: {analytics.subscriptions.paid} paid / {analytics.subscriptions.total} total · Expiring within 7 days: {analytics.subscriptions.expiring_soon_count}
            </p>
            <p>
              Paid revenue: {formatPrice(analytics.revenue.total, analytics.revenue.currency)} (packages {analytics.revenue.package_orders}, systems {analytics.revenue.system_orders})
            </p>
            <p>
              Catalog: {analytics.catalog.services} services · {analytics.catalog.packages} packages · {analytics.catalog.prices} prices
            </p>
            {analytics.subscriptions.expiring_soon?.length > 0 && (
              <p>
                Expiring soon:{" "}
                {analytics.subscriptions.expiring_soon.map((item) => `${item.email || item.username} (${item.end_date || "-"})`).join(", ")}
              </p>
            )}
          </div>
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
            .sort((left, right) => new Date(right.created_at || 0).getTime() - new Date(left.created_at || 0).getTime())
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
        </div>
      </section>
    </main>
  );
}

export default AdminDashboardPage;
