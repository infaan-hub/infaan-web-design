function AdminPackagePage({ app }) {
  const {
    services,
    groupedPackages,
    packageForm,
    setPackageForm,
    savePackage,
    editingPackageId,
    setEditingPackageId,
    deletePackage,
    updateField,
    formatPrice,
    loading,
  } = app;

  const billingPeriods = ["weekly", "monthly", "yearly", "per_task"];

  function updatePackagePrice(index, field, value) {
    setPackageForm((previous) => ({
      ...previous,
      prices: previous.prices.map((price, priceIndex) =>
        priceIndex === index ? { ...price, [field]: value } : price
      ),
    }));
  }

  const selectedPackageService = services.find((service) => String(service.id) === String(packageForm.service));
  const packageUsesFixedPrice = selectedPackageService?.category === "logo_poster";

  return (
    <main className="main-content">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin package</p>
          <h2>Package</h2>
        </div>

        <div className="admin-grid">
          <form
            className="form-card"
            onSubmit={(event) => {
              event.preventDefault();
              savePackage();
            }}
          >
            <h3>{editingPackageId ? "Edit package" : "Post package"}</h3>
            <select value={packageForm.service} onChange={(event) => updateField(setPackageForm, "service", event.target.value)}>
              <option value="">Select service</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
            <select value={packageForm.tier} onChange={(event) => updateField(setPackageForm, "tier", event.target.value)}>
              <option value="silver">Silver</option>
              <option value="gold">Gold</option>
              <option value="premium">Premium</option>
              <option value="extra">Extra</option>
            </select>
            <input value={packageForm.title} onChange={(event) => updateField(setPackageForm, "title", event.target.value)} placeholder="Package title" />
            <textarea value={packageForm.description} onChange={(event) => updateField(setPackageForm, "description", event.target.value)} placeholder="Description" />
            <textarea value={packageForm.features} onChange={(event) => updateField(setPackageForm, "features", event.target.value)} placeholder="One feature per line" />
            <input value={packageForm.payment_notes} onChange={(event) => updateField(setPackageForm, "payment_notes", event.target.value)} placeholder="Payment notes" />
            <div className="admin-price-editor">
              <p className="micro-label">package prices</p>
              {billingPeriods
                .filter((period) => (packageUsesFixedPrice ? period === "per_task" : true))
                .map((period) => {
                  const actualIndex = billingPeriods.indexOf(period);
                  return (
                    <div key={period} className="admin-price-row">
                      <strong>{period.replace("_", " ")}</strong>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={packageForm.prices[actualIndex]?.tzs_amount || ""}
                        onChange={(event) => updatePackagePrice(actualIndex, "tzs_amount", event.target.value)}
                        placeholder="TZS amount"
                      />
                    </div>
                  );
                })}
            </div>
            <button type="submit" className="solid-button" disabled={loading}>
              {editingPackageId ? "Update package" : "Create package"}
            </button>
            {editingPackageId && (
              <button
                type="button"
                className="outline-button"
                onClick={() => {
                  setPackageForm(app.emptyPackage);
                  setEditingPackageId(null);
                }}
              >
                Cancel edit
              </button>
            )}
          </form>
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
            <p>Create a package above and it will appear here for admin management.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminPackagePage;
