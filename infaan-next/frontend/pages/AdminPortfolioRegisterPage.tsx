function AdminPortfolioRegisterPage({ app }) {
  const {
    portfolioForm,
    setPortfolioForm,
    editingPortfolioId,
    setEditingPortfolioId,
    savePortfolio,
    updateField,
    loading,
    navigate,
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
    <main className="main-content admin-portfolio-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin portfolio</p>
          <h2>Register portfolio</h2>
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
                  navigate("/admin/portfolio");
                }}
              >
                Cancel edit
              </button>
            )}
            <button type="button" className="outline-button" onClick={() => navigate("/admin/portfolio")}>
              Back to portfolio
            </button>
          </form>
        </div>

      </section>
    </main>
  );
}

export default AdminPortfolioRegisterPage;
