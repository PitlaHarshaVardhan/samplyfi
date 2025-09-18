import React, { useEffect, useState } from "react";

export default function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Fetch user data
  useEffect(() => {
    let cancelled = false;
    fetch("https://jsonplaceholder.typicode.com/users")
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const withLikes = data.map((u) => ({
          ...u,
          liked: false,
          likeCount: 0,
        }));
        setUsers(withLikes);
      })
      .catch((err) => console.error("Failed to fetch users:", err))
      .finally(() => setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  const showEditModal = (user) => {
    setEditingUser(user);
    setIsModalVisible(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!editingUser) return;
    const formData = new FormData(e.target);
    const updated = {
      name: formData.get("name") || "",
      email: formData.get("email") || "",
      phone: formData.get("phone") || "",
      company: { name: formData.get("company") || "" },
    };

    setUsers((prev) =>
      prev.map((u) => (u.id === editingUser.id ? { ...u, ...updated } : u))
    );

    setIsModalVisible(false);
    setEditingUser(null);
  };

  const handleDelete = (id) => {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const handleLike = (id) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              liked: !u.liked,
              likeCount: u.liked
                ? Math.max(0, (u.likeCount || 0) - 1)
                : (u.likeCount || 0) + 1,
            }
          : u
      )
    );
  };

  const totalLikes = users.reduce(
    (sum, user) => sum + (user.likeCount || 0),
    0
  );

  return (
    <div className="app-root">
      <style>{`
        :root { --bg: #f0f2f5; --card: #ffffff; --muted: #6c6f75; --accent: #1890ff; --danger: #ff4d4f; }
        * { box-sizing: border-box; }
        body, html, #root { height: 100%; margin: 0; }
        .app-root { min-height: 100vh; background: linear-gradient(180deg, #f7fbff 0%, var(--bg) 40%); font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; padding: 28px; }

        .header {
          max-width: 1100px; margin: 0 auto 22px; display:flex; align-items:center; justify-content:space-between; gap:12px;
        }
        .brand { display:flex; align-items:center; gap:12px; }
        .logo { width:52px; height:52px; border-radius:10px; background: linear-gradient(135deg, #4cc9f0, #1890ff); display:flex; align-items:center; justify-content:center; color:#fff; font-weight:700; box-shadow: 0 6px 18px rgba(24,144,255,0.18); }
        .title { font-size:20px; margin:0; color:#0f1724; }
        .subtitle { font-size:13px; color:var(--muted); margin:0; }

        .total-likes-chip { background: linear-gradient(90deg, rgba(255,77,79,0.12), rgba(255,77,79,0.06)); border: 1px solid rgba(255,77,79,0.12); color: var(--danger); padding:8px 12px; border-radius:999px; font-weight:600; display:inline-flex; align-items:center; gap:8px; }

        .container { max-width: 1100px; margin: 0 auto; }
        .spinner-wrap { display:flex; justify-content:center; padding:80px 0; }
        .spinner { width:56px; height:56px; border-radius:50%; border:6px solid rgba(0,0,0,0.06); border-top-color: var(--accent); animation: spin 0.9s linear infinite; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        .grid { display:grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap:18px; }
        .card {
          background: var(--card); border-radius:14px; padding:18px; box-shadow: 0 10px 30px rgba(15,23,36,0.06); display:flex; flex-direction:column; align-items:center; transition: transform .22s cubic-bezier(.2,.9,.2,1), box-shadow .22s; position:relative; overflow:hidden;
        }
        .card::after { content:""; position:absolute; inset:0; pointer-events:none; background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(0,0,0,0.02)); mix-blend-mode: soft-light; }
        .card:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(15,23,36,0.08); }

        .avatar { width:120px; height:120px; border-radius:16px; overflow:hidden; background:#fafafa; display:block; object-fit:cover; margin-bottom:14px; }
        h3 { margin:0 0 8px; font-size:16px; color:#0f1724; }
        p { margin:6px 0; color:var(--muted); font-size:13px; }

        .actions { display:flex; gap:10px; margin-top:14px; }
        .btn { border: none; padding:8px 12px; border-radius:10px; cursor:pointer; font-weight:600; display:inline-flex; gap:8px; align-items:center; transition: transform .12s ease, box-shadow .12s ease; }
        .btn:active { transform: translateY(1px); }

        .like { background: rgba(24,144,255,0.06); color: var(--accent); border: 1px solid rgba(24,144,255,0.06); }
        .like.liked { background: linear-gradient(90deg, #e6f7ff, #bae7ff); color: #0050b3; box-shadow: 0 6px 18px rgba(24,144,255,0.12); }
        .edit { background: rgba(250,173,20,0.06); color: #faad14; }
        .del  { background: rgba(255,77,79,0.06); color: var(--danger); }

        .modal-overlay { position:fixed; inset:0; background:linear-gradient(180deg, rgba(2,6,23,0.4), rgba(2,6,23,0.6)); display:flex; align-items:center; justify-content:center; padding:20px; z-index:40; }
        .modal { width:420px; max-width:96%; background:linear-gradient(180deg, #fff, #fbfdff); border-radius:12px; padding:18px; box-shadow: 0 18px 50px rgba(2,6,23,0.4); }
        .modal h2 { margin:0 0 12px; }
        .field { display:flex; flex-direction:column; gap:6px; margin-bottom:10px; }
        .field label { font-size:13px; color:#425466; }
        .field input { padding:10px 12px; border-radius:8px; border:1px solid #e6eef6; font-size:14px; }
        .modal-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:12px; }
        .save { background: linear-gradient(90deg,#36d399,#1890ff); color:#fff; padding:10px 14px; border-radius:10px; border:none; font-weight:700; }
        .cancel { background:transparent; color:#334155; border:1px solid rgba(15,23,36,0.06); padding:10px 12px; border-radius:10px; }

        @media (max-width: 600px) {
          .header { padding: 0 8px; flex-direction:column; align-items:start; gap:8px; }
          .brand .title { font-size:16px; }
        }
      `}</style>

      <div className="header container">
        <div className="brand">
          <div className="logo">UP</div>
          <div>
            <p className="title">User Profiles — Advanced</p>
          </div>
        </div>
        <div className="total-likes-chip">❤️ {totalLikes} Likes</div>
      </div>

      <div className="container">
        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
        ) : (
          <div className="grid">
            {users.map((user) => (
              <article key={user.id} className="card" aria-live="polite">
                <img
                  className="avatar"
                  alt={user.username}
                  src={`https://avatars.dicebear.com/api/avataaars/${encodeURIComponent(
                    user.username
                  )}.svg?options[mood][]=happy`}
                />
                <h3>{user.name}</h3>
                <p>📧 {user.email}</p>
                <p>📞 {user.phone}</p>
                <p>🏢 {user.company?.name}</p>

                <div
                  className="actions"
                  role="group"
                  aria-label={`actions for ${user.name}`}
                >
                  <button
                    className={`btn like ${user.liked ? "liked" : ""}`}
                    onClick={() => handleLike(user.id)}
                    aria-pressed={user.liked}
                    title={user.liked ? "Unlike" : "Like"}
                  >
                    ❤️ {user.likeCount || 0}
                  </button>

                  <button
                    className="btn edit"
                    onClick={() => showEditModal(user)}
                    title="Edit user"
                  >
                    ✏️ Edit
                  </button>

                  <button
                    className="btn del"
                    onClick={() => handleDelete(user.id)}
                    title="Delete user"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {isModalVisible && editingUser && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <h2>Edit user</h2>

            <form onSubmit={handleFormSubmit}>
              <div className="field">
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  name="name"
                  defaultValue={editingUser.name || ""}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  name="email"
                  defaultValue={editingUser.email || ""}
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  name="phone"
                  defaultValue={editingUser.phone || ""}
                />
              </div>

              <div className="field">
                <label htmlFor="company">Company</label>
                <input
                  id="company"
                  name="company"
                  defaultValue={editingUser.company?.name || ""}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel"
                  onClick={() => {
                    setIsModalVisible(false);
                    setEditingUser(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="save">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
