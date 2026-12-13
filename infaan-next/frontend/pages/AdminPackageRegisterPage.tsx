function AdminPackageRegisterPage({ app }) {
  const {
    services,
    packageForm,
    setPackageForm,
    savePackage,
    editingPackageId,
    setEditingPackageId,
    updateField,
    loading,
    navigate,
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
    <main className="main-content admin-package-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin package</p>
          <h2>Register package</h2>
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
                  navigate("/admin/package");
                }}
              >
                Cancel edit
              </button>
            )}
                      <button type="button" className="outline-button" onClick={() => navigate("/admin/package")}>
              Back to packages
            </button>
</form>
        </div>

      </section>
    </main>
  );
}

export default AdminPackageRegisterPage;
