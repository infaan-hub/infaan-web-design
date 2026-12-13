function AdminSystemPage({ app }) {
  const {
    subscriptionSystems,
    subscriptionSystemsError,
    setSystemForm,
    setEditingSystemId,
    deleteSubscriptionSystem,
    formatPrice,
    navigate,
  } = app;

  function getSystemPricePreview(system) {
    const nestedPreview = (system.packages || []).flatMap((pkg) =>
      (pkg.prices || []).map((price) => ({
        key: `${pkg.id}-${price.id}`,
        label: `${pkg.title} ${price.billing_period} ${formatPrice(price.amount, price.currency)}`,
      }))
    );

    if (nestedPreview.length) {
      return nestedPreview.slice(0, 6);
    }

    return (system.price_preview || [])
      .map((price, index) => ({
        key: `${price.package_id || "package"}-${price.billing_period}-${index}`,
        label: `${price.package_title} ${price.billing_period} ${formatPrice(price.amount, price.currency)}`,
      }))
      .slice(0, 6);
  }

  return (
    <main className="main-content admin-system-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin system</p>
          <h2>System</h2>
        </div>

        <div className="admin-system-register-row">
          <button type="button" className="solid-button" onClick={() => navigate("/admin/system/register")}>
            Register system
          </button>
        </div>

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">system subscription</p>
            <h2>System subscription catalog</h2>
          </div>
        </div>

        {subscriptionSystems.length ? (
          <div className="admin-catalog-grid">
            {subscriptionSystems.map((system) => {
              const pricePreview = getSystemPricePreview(system);
              const displayPrice =
                system.display_price !== null && system.display_price !== undefined && system.display_price !== ""
                  ? formatPrice(system.display_price, system.display_price_currency || "TZS")
                  : "No display price";

              return (
                <article key={system.id} className="portfolio-product-card admin-portfolio-card system-admin-card">
                  <div className="portfolio-product-image-wrap">
                    <img src={system.cover_image} alt={system.name} className="portfolio-product-image" />
                  </div>
                  <div className="portfolio-product-content">
                    <div className="system-admin-topline">
                      <span className={`status-pill ${system.is_active ? "status-active" : "status-cancelled"}`}>
                        {system.is_active ? "active" : "inactive"}
                      </span>
                      <strong className="system-admin-display-price">{displayPrice}</strong>
                    </div>
                    <h3>{system.name}</h3>
                    <p className="system-admin-summary">{system.summary}</p>
                    <div className="system-admin-detail-list">
                      <p className="system-admin-meta">
                        <span>Service</span>
                        <strong>{system.service_name || "-"}</strong>
                      </p>
                      <p className="system-admin-meta">
                        <span>System URL</span>
                        <strong>{system.system_url || "No system URL"}</strong>
                      </p>
                      <p className="system-admin-meta">
                        <span>Admin URL</span>
                        <strong>{system.admin_url || "No admin URL"}</strong>
                      </p>
                    </div>
                    {pricePreview.length ? (
                      <div className="price-list system-admin-price-list">
                        {pricePreview.map((price) => (
                          <span key={price.key} className="price-chip">
                            {price.label}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p>No package price yet</p>
                    )}
                  </div>
                  <div className="portfolio-product-footer system-admin-actions">
                    <button
                      type="button"
                      className="outline-button system-admin-button"
                      onClick={() => {
                        setSystemForm({
                          service: String(system.service),
                          name: system.name,
                          summary: system.summary,
                          details: system.details,
                          system_url: system.system_url || "",
                          admin_url: system.admin_url || "",
                          display_price: system.display_price ?? "",
                          display_price_currency: system.display_price_currency || "TZS",
                          cover_image: system.cover_image,
                          gallery_images: [...(system.gallery_images || []), "", "", "", "", ""].slice(0, 5),
                          is_active: system.is_active,
                        });
                        setEditingSystemId(system.id);
                        navigate("/admin/system/register");
                      }}
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      className="header-button system-admin-button"
                      onClick={() => deleteSubscriptionSystem(system.id)}
                      aria-label="Delete system subscription"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="section-card admin-empty-state">
            <h3>No system subscription posted yet</h3>
            <p>{subscriptionSystemsError || "Create a system subscription above and it will appear here for admin management."}</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminSystemPage;
