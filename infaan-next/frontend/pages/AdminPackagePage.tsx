function AdminPackagePage({ app }) {
  const {
    groupedPackages,
    setPackageForm,
    setEditingPackageId,
    deletePackage,
    formatPrice,
    navigate,
  } = app;

  return (
    <main className="main-content admin-package-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin package</p>
          <h2>Package</h2>
        </div>

        <div className="admin-package-register-row">
          <button type="button" className="solid-button" onClick={() => navigate("/admin/package/register")}>
            Register package
          </button>
        </div>

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">packages</p>
            <h2>Package catalog</h2>
          </div>
        </div>

        {groupedPackages.some((service) => service.packages?.length) ? (
          <div className="package-grid">
            {groupedPackages.flatMap((service) =>
              service.packages.map((pkg) => (
                <div key={pkg.id} className={`package-card tone-${pkg.tier}`}>
                  <h4>{pkg.title}</h4>
                  <p>{pkg.description}</p>
                  <div className="admin-package-prices">
                    {pkg.prices.map((price) => (
                      <span key={`${price.billing_period}-${price.currency}`} className="price-chip">
                        {price.billing_period} {price.currency}{" "}
                        {formatPrice(price.amount, price.currency).replace(`${price.currency} `, "")}
                      </span>
                    ))}
                  </div>
                  <div className="price-list">
                    <button
                      type="button"
                      className="outline-button"
                      onClick={() => {
                        const priceMap = {
                          weekly: { billing_period: "weekly", tzs_amount: "" },
                          monthly: { billing_period: "monthly", tzs_amount: "" },
                          yearly: { billing_period: "yearly", tzs_amount: "" },
                          per_task: { billing_period: "per_task", tzs_amount: "" },
                        };
                        pkg.prices.forEach((price) => {
                          if (price.currency === "TZS" && priceMap[price.billing_period]) {
                            priceMap[price.billing_period].tzs_amount = String(price.amount);
                          }
                        });
                        setPackageForm({
                          service: String(pkg.service),
                          tier: pkg.tier,
                          title: pkg.title,
                          description: pkg.description,
                          features: pkg.features.join("\n"),
                          payment_notes: pkg.payment_notes,
                          prices: Object.values(priceMap),
                          is_active: pkg.is_active,
                        });
                        setEditingPackageId(pkg.id);
                        navigate("/admin/package/register");
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="header-button" onClick={() => deletePackage(pkg.id, service.category)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="section-card admin-empty-state">
            <h3>No package posted yet</h3>
            <p>Tap Register package above and it will appear here for admin management.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPackagePage;
