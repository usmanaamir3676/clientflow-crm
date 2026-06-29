import "./App.css";
import { useEffect, useState } from "react";

function App() {
  const [clients, setClients] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    status: "Active",
    notes: "",
  });

  const fetchClients = () => {
    fetch("http://127.0.0.1:8000/clients")
      .then((res) => res.json())
      .then((data) => setClients(data));
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      email: "",
      company: "",
      status: "Active",
      notes: "",
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const params = new URLSearchParams(form);

    if (editingId) {
      await fetch(`http://127.0.0.1:8000/clients/${editingId}?${params}`, {
        method: "PUT",
      });
    } else {
      await fetch(`http://127.0.0.1:8000/clients?${params}`, {
        method: "POST",
      });
    }

    resetForm();
    fetchClients();
  };

  const startEdit = (client) => {
    setEditingId(client.id);
    setForm({
      name: client.name,
      email: client.email,
      company: client.company,
      status: client.status,
      notes: client.notes || "",
    });
    setSelectedClient(null);
  };

  const deleteClient = async (id) => {
    await fetch(`http://127.0.0.1:8000/clients/${id}`, {
      method: "DELETE",
    });

    if (selectedClient?.id === id) {
      setSelectedClient(null);
    }

    fetchClients();
  };

  const filteredClients = clients.filter((client) =>
    `${client.name} ${client.email} ${client.company} ${client.status} ${
      client.notes || ""
    }`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className={darkMode ? "app-layout dark" : "app-layout"}>
      <aside className="sidebar">
        <div className="logo">CF</div>
        <h2>ClientFlow</h2>

        <nav>
          <a className="active-link">Dashboard</a>
          <a>Clients</a>
          <a>Leads</a>
          <a>Projects</a>
          <a>Settings</a>
        </nav>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Manage clients, leads, and relationships in one place.</p>
          </div>

          <button
            className="topbar-btn"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Total Clients</span>
            <h2>{clients.length}</h2>
          </div>

          <div className="stat-card">
            <span>Active Clients</span>
            <h2>{clients.filter((c) => c.status === "Active").length}</h2>
          </div>

          <div className="stat-card">
            <span>Leads</span>
            <h2>{clients.filter((c) => c.status === "Lead").length}</h2>
          </div>

          <div className="stat-card">
            <span>On Hold</span>
            <h2>{clients.filter((c) => c.status === "On Hold").length}</h2>
          </div>
        </div>

        <div className="section-title">
          <div>
            <h2>Client Directory</h2>
            <p>{filteredClients.length} records found</p>
          </div>

          <input
            className="search-input"
            placeholder="Search clients..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="form-card">
          <h2>{editingId ? "Edit Client" : "Add New Client"}</h2>

          <form onSubmit={handleSubmit} className="form-grid">
            <input
              placeholder="Client Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <input
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <input
              placeholder="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />

            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Active</option>
              <option>Lead</option>
              <option>Inactive</option>
              <option>On Hold</option>
            </select>

            <textarea
              className="notes-input"
              placeholder="Notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />

            <button className="add-btn" type="submit">
              {editingId ? "Save Changes" : "Add Client"}
            </button>

            {editingId && (
              <button type="button" className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </form>
        </div>

        <div className="clients-grid">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              className="client-card"
              onClick={() => setSelectedClient(client)}
            >
              <div className="client-top">
                <div className="avatar">
                  {client.name.charAt(0).toUpperCase()}
                </div>

                <h3>{client.name}</h3>
              </div>

              <p>{client.email}</p>
              <p>{client.company}</p>

              <div
                className={`status ${client.status
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {client.status}
              </div>

              <div className="card-actions" onClick={(e) => e.stopPropagation()}>
                <button className="edit-btn" onClick={() => startEdit(client)}>
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => deleteClient(client.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {selectedClient && (
        <div className="drawer-overlay" onClick={() => setSelectedClient(null)}>
          <aside className="client-drawer" onClick={(e) => e.stopPropagation()}>
            <button
              className="drawer-close"
              onClick={() => setSelectedClient(null)}
            >
              ×
            </button>

            <div className="drawer-profile">
              <div className="drawer-avatar">
                {selectedClient.name.charAt(0).toUpperCase()}
              </div>

              <h2>{selectedClient.name}</h2>

              <div
                className={`status ${selectedClient.status
                  .toLowerCase()
                  .replace(" ", "-")}`}
              >
                {selectedClient.status}
              </div>
            </div>

            <div className="drawer-section">
              <h3>Contact Info</h3>
              <p>
                <span>Email</span>
                {selectedClient.email}
              </p>
              <p>
                <span>Company</span>
                {selectedClient.company}
              </p>
              <p>
                <span>Client ID</span>
                #{selectedClient.id}
              </p>
            </div>

            <div className="drawer-section">
              <h3>Notes</h3>

              <div className="note-box">
                {selectedClient.notes || "No notes added yet."}
              </div>
            </div>

            <div className="drawer-section">
              <h3>Recent Activity</h3>
              <ul className="activity-list">
                <li>Client profile viewed</li>
                <li>Status marked as {selectedClient.status}</li>
                <li>Record synced from FastAPI backend</li>
              </ul>
            </div>

            <div className="drawer-actions">
              <button
                className="edit-btn"
                onClick={() => startEdit(selectedClient)}
              >
                Edit Client
              </button>

              <button
                className="delete-btn"
                onClick={() => deleteClient(selectedClient.id)}
              >
                Delete Client
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;