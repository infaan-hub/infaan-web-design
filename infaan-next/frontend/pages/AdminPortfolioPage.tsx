function AdminPortfolioPage({ app }) {
  const {
    portfolioItems,
    portfolioForm,
    setPortfolioForm,
    editingPortfolioId,
    setEditingPortfolioId,
    savePortfolio,
    deletePortfolio,
    updateField,
    loading,
  } = app;

  function handlePortfolioImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPortfolioForm((previous) => ({
        ...previous,
        image_data: String(reader.result || ""),
      }));
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="main-content">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin portfolio</p>
          <h2>Portfolio</h2>
        </div>

        <div className="admin-grid">
          <form
            className="form-card"
            onSubmit={(event) => {
              event.preventDefault();
              savePortfolio();
            }}
          >
            <h3>{editingPortfolioId ? "Edit portfolio" : "Post portfolio"}</h3>
            <input
              value={portfolioForm.name}
              onChange={(event) => updateField(setPortfolioForm, "name", event.target.value)}
              placeholder="Portfolio name"
            />
            <label className="portfolio-upload-field">
              <span>Portfolio image</span>
              <input type="file" accept="image/*" onChange={handlePortfolioImageChange} />
            </label>
            {portfolioForm.image_data ? (
              <div className="portfolio-admin-preview">
                <img src={portfolioForm.image_data} alt="Portfolio preview" />
              </div>
            ) : null}
            <label className="check-row">
              <input
                type="checkbox"
                checked={portfolioForm.is_active}
                onChange={(event) => updateField(setPortfolioForm, "is_active", event.target.checked)}
              />
              Active portfolio
            </label>
            <button type="submit" className="solid-button" disabled={loading}>
              {editingPortfolioId ? "Update portfolio" : "Create portfolio"}
            </button>
            {editingPortfolioId && (
              <button
                type="button"
                className="outline-button"
                onClick={() => {
                  setPortfolioForm(app.emptyPortfolio);
                  setEditingPortfolioId(null);
                }}
              >
                Cancel edit
              </button>
            )}
          </form>
        </div>

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">portfolio</p>
            <h2>Portfolio gallery</h2>
          </div>
        </div>

        <div className="admin-catalog-grid">
          {portfolioItems.map((item) => (
            <article key={item.id} className="portfolio-product-card admin-portfolio-card">
              <button type="button" className="portfolio-heart-button" aria-label="Portfolio item">
                â™¡
              </button>
              <div className="portfolio-product-image-wrap">
                <img src={item.image_data} alt={item.name} className="portfolio-product-image" />
              </div>
              <div className="portfolio-product-content">
                <h3>{item.name}</h3>
                <p>{item.is_active ? "active" : "inactive"}</p>
              </div>
              <div className="portfolio-product-footer">
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    setPortfolioForm({
                      name: item.name,
                      image_data: item.image_data,
                      is_active: item.is_active,
                    });
                    setEditingPortfolioId(item.id);
                  }}
                >
                  Update
                </button>
                <button
                  type="button"
                  className="header-button"
                  onClick={() => deletePortfolio(item.id)}
                  aria-label="Delete portfolio"
                >
                  Ã—
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default AdminPortfolioPage;
