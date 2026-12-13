function AdminServiceRegisterPage({ app }) {
  const {
    serviceForm,
    setServiceForm,
    saveService,
    editingServiceId,
    setEditingServiceId,
    updateField,
    loading,
    navigate,
  } = app;

  return (
    <main className="main-content admin-services-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin services</p>
          <h2>Register service</h2>
        </div>

        <div className="admin-grid">
          <form
            className="form-card"
            onSubmit={(event) => {
              event.preventDefault();
              saveService();
            }}
          >
            <h3>{editingServiceId ? "Edit service" : "Post service"}</h3>
            <input value={serviceForm.name} onChange={(event) => updateField(setServiceForm, "name", event.target.value)} placeholder="Service name" />
            <select value={serviceForm.category} onChange={(event) => updateField(setServiceForm, "category", event.target.value)}>
              <option value="website">Website Developing and Design</option>
              <option value="digital_ads">Digital Ads</option>
              <option value="logo_poster">Logo & Poster Design</option>
              <option value="maintenance">Maintenance & Fix Web System</option>
              <option value="system_subscription">System Developing and Subscription Service</option>
              <option value="it_support">IT Support &amp; Helpdesk</option>
              <option value="managed_hosting">Managed Hosting &amp; Cloud</option>
              <option value="cybersecurity">Cybersecurity &amp; Security Audits</option>
              <option value="cloud_services">Cloud Setup &amp; Migration</option>
            </select>
            <input
              value={serviceForm.short_description}
              onChange={(event) => updateField(setServiceForm, "short_description", event.target.value)}
              placeholder="Short description"
            />
            <textarea
              value={serviceForm.details}
              onChange={(event) => updateField(setServiceForm, "details", event.target.value)}
              placeholder="Full service details"
            />
            <label className="check-row">
              <input
                type="checkbox"
                checked={serviceForm.is_active}
                onChange={(event) => updateField(setServiceForm, "is_active", event.target.checked)}
              />
              Active service
            </label>
            <button type="submit" className="solid-button" disabled={loading}>
              {editingServiceId ? "Update service" : "Create service"}
            </button>
            {editingServiceId && (
              <button
                type="button"
                className="outline-button"
                onClick={() => {
                  setServiceForm(app.emptyService);
                  setEditingServiceId(null);
                  navigate("/admin/services");
                }}
              >
                Cancel edit
              </button>
            )}
                      <button type="button" className="outline-button" onClick={() => navigate("/admin/services")}>
              Back to services
            </button>
</form>
        </div>

      </section>
    </main>
  );
}

export default AdminServiceRegisterPage;
