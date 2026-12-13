function AdminSystemRegisterPage({ app }) {
  const {
    services,
    systemForm,
    setSystemForm,
    editingSystemId,
    setEditingSystemId,
    saveSubscriptionSystem,
    deleteSubscriptionSystem,
    updateField,
    loading,
    navigate,
  } = app;

  const systemServices = services.filter((service) => service.category === "system_subscription");

  function updateSystemGalleryImage(index, value) {
    setSystemForm((previous) => ({
      ...previous,
      gallery_images: previous.gallery_images.map((image, imageIndex) => (imageIndex === index ? value : image)),
    }));
  }

  function handleSystemImageChange(field, index = null) {
    return (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        if (field === "cover_image") {
          setSystemForm((previous) => ({
            ...previous,
            cover_image: String(reader.result || ""),
          }));
          return;
        }

        updateSystemGalleryImage(index, String(reader.result || ""));
      };
      reader.readAsDataURL(file);
    };
  }
  return (
    <main className="main-content admin-system-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin system</p>
          <h2>Register system</h2>
        </div>

        <div className="admin-grid">



          <form
            className="form-card"
            onSubmit={(event) => {
              event.preventDefault();
              saveSubscriptionSystem();
            }}
          >
            <h3>{editingSystemId ? "Edit system subscription" : "Post system subscription"}</h3>
            <select value={systemForm.service} onChange={(event) => updateField(setSystemForm, "service", event.target.value)}>
              <option value="">Select system service</option>
              {systemServices.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name}
                </option>
              ))}
            </select>
            <input value={systemForm.name} onChange={(event) => updateField(setSystemForm, "name", event.target.value)} placeholder="System name" />
            <input value={systemForm.summary} onChange={(event) => updateField(setSystemForm, "summary", event.target.value)} placeholder="Front card summary" />
            <textarea value={systemForm.details} onChange={(event) => updateField(setSystemForm, "details", event.target.value)} placeholder="System details" />
            <input value={systemForm.system_url} onChange={(event) => updateField(setSystemForm, "system_url", event.target.value)} placeholder="System URL" />
            <input value={systemForm.admin_url} onChange={(event) => updateField(setSystemForm, "admin_url", event.target.value)} placeholder="Admin URL" />
            <div className="payment-field-grid">
              <input
                type="number"
                min="0"
                step="0.01"
                value={systemForm.display_price}
                onChange={(event) => updateField(setSystemForm, "display_price", event.target.value)}
                placeholder="System price"
              />
              <input value="TZS" readOnly aria-label="Display price currency" />
            </div>
            <label className="portfolio-upload-field">
              <span>Front image</span>
              <input type="file" accept="image/*" onChange={handleSystemImageChange("cover_image")} />
            </label>
            {systemForm.cover_image ? (
              <div className="portfolio-admin-preview">
                <img src={systemForm.cover_image} alt="System cover preview" />
              </div>
            ) : null}
            {(systemForm.gallery_images || []).map((image, index) => (
              <div key={`gallery-${index + 1}`} className="form-layout">
                <label className="portfolio-upload-field">
                  <span>{`System view image ${index + 1}`}</span>
                  <input type="file" accept="image/*" onChange={handleSystemImageChange("gallery_images", index)} />
                </label>
                {image ? (
                  <div className="portfolio-admin-preview">
                    <img src={image} alt={`System view ${index + 1}`} />
                  </div>
                ) : null}
              </div>
            ))}
            <label className="check-row">
              <input
                type="checkbox"
                checked={systemForm.is_active}
                onChange={(event) => updateField(setSystemForm, "is_active", event.target.checked)}
              />
              Active system subscription
            </label>
            <button type="submit" className="solid-button" disabled={loading}>
              {editingSystemId ? "Update system" : "Create system"}
            </button>
            {editingSystemId && (
              <div className="hero-actions">
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    setSystemForm(app.emptySystem);
                    setEditingSystemId(null);
                    navigate("/admin/system");
                  }}
                >
                  Cancel edit
                </button>
                <button
                  type="button"
                  className="header-button"
                  onClick={() => deleteSubscriptionSystem(editingSystemId)}
                  disabled={loading}
                >
                  Delete system
                </button>
              </div>
            )}
                      <button type="button" className="outline-button" onClick={() => navigate("/admin/system")}>
              Back to systems
            </button>
</form>
        </div>

      </section>
    </main>
  );
}

export default AdminSystemRegisterPage;
