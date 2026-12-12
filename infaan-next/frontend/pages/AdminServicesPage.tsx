function AdminServicesPage({ app }) {
  const {
    services,
    serviceForm,
    setServiceForm,
    saveService,
    editingServiceId,
    setEditingServiceId,
    deleteService,
    updateField,
    loading,
  } = app;

  return (
    <main className="main-content">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin services</p>
          <h2>Services</h2>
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
                }}
              >
                Cancel edit
              </button>
            )}
          </form>
        </div>

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">services</p>
            <h2>Service catalog</h2>
          </div>
        </div>

        {services.length ? (
          <div className="package-grid">
            {services.map((service) => (
              <div key={service.id} className="package-card service-admin-card">
                <div className="package-topline">
                  <span className="tier-pill">{service.category.replace("_", " ")}</span>
                  <span className={`status-pill ${service.is_active ? "status-active" : "status-cancelled"}`}>
                    {service.is_active ? "active" : "inactive"}
                  </span>
                </div>
                <h4>{service.name}</h4>
                <p>{service.short_description}</p>
                <p>{service.details}</p>
                <div className="price-list">
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() => {
                      setServiceForm({
                        name: service.name,
                        category: service.category,
                        short_description: service.short_description,
                        details: service.details,
                        is_active: service.is_active,
                      });
                      setEditingServiceId(service.id);
                    }}
                  >
                    Edit
                  </button>
                  <button type="button" className="header-button" onClick={() => deleteService(service.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="section-card admin-empty-state">
            <h3>No service posted yet</h3>
            <p>Create a service above and it will appear here for admin management.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminServicesPage;
