function AdminServicesPage({ app }) {
  const {
    services,
    setServiceForm,
    setEditingServiceId,
    deleteService,
    navigate,
  } = app;

  return (
    <main className="main-content admin-services-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin services</p>
          <h2>Services</h2>
        </div>

        <div className="admin-services-register-row">
          <button type="button" className="solid-button" onClick={() => navigate("/admin/services/register")}>
            Register service
          </button>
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
                      navigate("/admin/services/register");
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
            <p>Tap Register service above and it will appear here for admin management.</p>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminServicesPage;
