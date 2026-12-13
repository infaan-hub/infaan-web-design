import { useEffect, useState } from "react";

function AdminUsersPage({ app }) {
  const { users, saveUser, deleteUser, loading, adminUserForm, setAdminUserForm, updateField, submitAdminUser } = app;
  const [draftUsers, setDraftUsers] = useState({});
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const nextDrafts = {};
    users.forEach((user) => {
      nextDrafts[user.id] = {
        username: user.username || "",
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        role: user.role || "customer",
        is_active: Boolean(user.is_active),
        password: "",
      };
    });
    setDraftUsers(nextDrafts);
  }, [users]);

  function updateDraft(userId, field, value) {
    setDraftUsers((previous) => ({
      ...previous,
      [userId]: {
        ...previous[userId],
        [field]: value,
      },
    }));
  }

  function resetDraft(user) {
    setDraftUsers((previous) => ({
      ...previous,
      [user.id]: {
        username: user.username || "",
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone_number: user.phone_number || "",
        role: user.role || "customer",
        is_active: Boolean(user.is_active),
        password: "",
      },
    }));
  }

  function toggleEdit(user) {
    if (expandedId === user.id) {
      resetDraft(user);
      setExpandedId(null);
    } else {
      setExpandedId(user.id);
    }
  }

  return (
    <main className="main-content admin-users-page">
      <section className="section-card">
        <div className="section-headline">
          <p className="micro-label">admin users</p>
          <h2>Manage Users</h2>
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
          </form>
        </div>

        <div className="subscription-stack">
          {users.map((user) => {
            const draft = draftUsers[user.id] || {
              username: "",
              first_name: "",
              last_name: "",
              email: "",
              phone_number: "",
              role: "customer",
              is_active: true,
              password: "",
            };
            const expanded = expandedId === user.id;
            const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");

            return (
              <article key={user.id} className="subscription-card admin-user-card">
                <div className="subscription-detail-head">
                  <div>
                    <strong>{user.username}</strong>
                    <p>{user.email}</p>
                    {fullName ? <p>{fullName}</p> : null}
                    {user.phone_number ? <p>{user.phone_number}</p> : null}
                  </div>
                  <div className="admin-user-pills">
                    <span className="status-pill status-active">{user.role || "customer"}</span>
                    <span className={`status-pill ${user.is_active ? "status-active" : "status-cancelled"}`}>
                      {user.is_active ? "active" : "inactive"}
                    </span>
                  </div>
                </div>

                <div className="hero-actions">
                  <button
                    type="button"
                    className="outline-button"
                    disabled={loading}
                    aria-expanded={expanded}
                    onClick={() => toggleEdit(user)}
                  >
                    {expanded ? "Close" : "Edit"}
                  </button>
                  <button
                    type="button"
                    className="header-button"
                    disabled={loading}
                    onClick={() => deleteUser(user.id)}
                  >
                    Delete
                  </button>
                </div>

                {expanded && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      saveUser(user.id, draft);
                      setExpandedId(null);
                    }}
                  >
                    <div className="subscription-detail-grid">
                      <input value={draft.username} onChange={(event) => updateDraft(user.id, "username", event.target.value)} placeholder="Username" />
                      <input value={draft.first_name} onChange={(event) => updateDraft(user.id, "first_name", event.target.value)} placeholder="First name" />
                      <input value={draft.last_name} onChange={(event) => updateDraft(user.id, "last_name", event.target.value)} placeholder="Last name" />
                      <input type="email" value={draft.email} onChange={(event) => updateDraft(user.id, "email", event.target.value)} placeholder="Email" />
                      <input value={draft.phone_number} onChange={(event) => updateDraft(user.id, "phone_number", event.target.value)} placeholder="Phone number" />
                      <select value={draft.role} onChange={(event) => updateDraft(user.id, "role", event.target.value)}>
                        <option value="customer">Customer</option>
                        <option value="admin">Admin</option>
                      </select>
                      <input
                        type="password"
                        value={draft.password}
                        onChange={(event) => updateDraft(user.id, "password", event.target.value)}
                        placeholder="New password (optional)"
                      />
                      <label className="check-row">
                        <input
                          type="checkbox"
                          checked={draft.is_active}
                          onChange={(event) => updateDraft(user.id, "is_active", event.target.checked)}
                        />
                        Active user
                      </label>
                    </div>

                    <div className="hero-actions">
                      <button type="submit" className="solid-button" disabled={loading}>
                        Save user
                      </button>
                      <button
                        type="button"
                        className="outline-button"
                        disabled={loading}
                        onClick={() => saveUser(user.id, { ...draft, is_active: !draft.is_active })}
                      >
                        {draft.is_active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        className="header-button"
                        disabled={loading}
                        onClick={() => toggleEdit(user)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default AdminUsersPage;
