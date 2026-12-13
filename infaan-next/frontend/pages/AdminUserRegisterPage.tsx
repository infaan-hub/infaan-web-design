function AdminUserRegisterPage({ app }) {
  const { adminUserForm, setAdminUserForm, updateField, submitAdminUser, loading, navigate } = app;

  return (
    <main className="main-content admin-users-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin users</p>
          <h2>Register user</h2>
        </div>

        <div className="admin-grid">
          <form
            className="form-card"
            onSubmit={(event) => {
              event.preventDefault();
              submitAdminUser();
            }}
          >
            <h3>Add customer account</h3>
            <input value={adminUserForm.username} onChange={(event) => updateField(setAdminUserForm, "username", event.target.value)} placeholder="Username" />
            <input value={adminUserForm.first_name} onChange={(event) => updateField(setAdminUserForm, "first_name", event.target.value)} placeholder="First name" />
            <input value={adminUserForm.last_name} onChange={(event) => updateField(setAdminUserForm, "last_name", event.target.value)} placeholder="Last name" />
            <input type="email" value={adminUserForm.email} onChange={(event) => updateField(setAdminUserForm, "email", event.target.value)} placeholder="Email" />
            <input value={adminUserForm.phone_number} onChange={(event) => updateField(setAdminUserForm, "phone_number", event.target.value)} placeholder="Phone number" />
            <input type="password" value={adminUserForm.password} onChange={(event) => updateField(setAdminUserForm, "password", event.target.value)} placeholder="Password" />
            <button type="submit" className="solid-button" disabled={loading}>
              Create customer
            </button>
            <button type="button" className="outline-button" onClick={() => navigate("/admin/users")}>
              Back to users
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AdminUserRegisterPage;
