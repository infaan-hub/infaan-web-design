function AdminPortfolioPage({ app }) {
  const {
    portfolioItems,
    setPortfolioForm,
    setEditingPortfolioId,
    deletePortfolio,
    navigate,
  } = app;

  return (
    <main className="main-content admin-portfolio-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin portfolio</p>
          <h2>Portfolio</h2>
        </div>

        <div className="admin-portfolio-toggle-row">
          <button type="button" className="solid-button" onClick={() => navigate("/admin/portfolio/register")}>
            Register portfolio
          </button>
        </div>

        <div className="section-headline admin-booking-head">
          <div>
            <p className="micro-label">portfolio</p>
            <h2>Portfolio gallery</h2>
          </div>
        </div>

        {portfolioItems.length === 0 && (
          <div className="section-card admin-empty-state">
            <h3>No portfolio posted yet</h3>
            <p>Tap Register portfolio above and it will appear here for admin management.</p>
          </div>
        )}

        <div className="admin-catalog-grid">
          {portfolioItems.map((item) => (
            <article key={item.id} className="portfolio-product-card admin-portfolio-card">
              <button type="button" className="portfolio-heart-button" aria-label="Portfolio item">
                ♡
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
                    navigate("/admin/portfolio/register");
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
                  ×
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
