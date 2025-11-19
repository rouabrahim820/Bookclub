// frontend/src/components/AdminPanel.js
import React, { useState, useEffect } from "react";
import "../styles/Admin.css";

function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ firstName: "", lastName: "", email: "", password: "", role: "user" });
  const [confirmDelete, setConfirmDelete] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else {
        alert("Accès refusé");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewUser({ firstName: "", lastName: "", email: "", password: "", role: "user" });
        fetchUsers();
      } else {
        const data = await res.json();
        alert(data.message || "Erreur lors de l'ajout");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur serveur");
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/auth/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setConfirmDelete(null);
        fetchUsers();
      } else {
        alert("Impossible de supprimer");
      }
    } catch (err) {
      console.error(err);
      alert("Erreur serveur");
    }
  };

  const toggleRole = async (user) => {
    if (user.email === "admin@admin.com") return; // ne pas modifier Super Admin
    try {
      const res = await fetch(`http://localhost:5000/api/auth/users/${user._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role: user.role === "admin" ? "user" : "admin" }),
      });
      if (res.ok) fetchUsers();
      else alert("Erreur lors de la mise à jour du rôle");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="admin-master">
      <div className="admin-header">
        <h1 className="admin-title">Panneau Admin</h1>
        <button className="btn-add-user" onClick={() => setShowAddModal(true)}>Ajouter un utilisateur</button>
      </div>

      <div className="users-grid">
        {users.map((user) => (
          <div className="user-card" key={user._id}>
            <div className="user-info">
              <h3>{user.firstName} {user.lastName}</h3>
              <p>{user.email}</p>
              <span
                className={`role ${user.role}`}
                onClick={() => toggleRole(user)}
                style={{ cursor: user.email === "admin@admin.com" ? "not-allowed" : "pointer" }}
                title={user.email === "admin@admin.com" ? "Super Admin, rôle non modifiable" : "Cliquez pour changer le rôle"}
              >
                {user.role.toUpperCase()}
              </span>
            </div>
            <div className="card-actions">
              {user.email !== "admin@admin.com" && (
                <button className="delete-btn" onClick={() => setConfirmDelete(user._id)}>Supprimer</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Ajouter un utilisateur</h3>
            <input
              placeholder="Prénom"
              value={newUser.firstName}
              onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
            />
            <input
              placeholder="Nom"
              value={newUser.lastName}
              onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
            />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
              <option value="user">USER</option>
              <option value="admin">ADMIN</option>
            </select>
            <div className="modal-actions">
              <button className="confirm" onClick={handleAddUser}>Ajouter</button>
              <button className="cancel" onClick={() => setShowAddModal(false)}>Annuler</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirmer la suppression ?</h3>
            <div className="modal-actions">
              <button className="confirm" onClick={() => handleDeleteUser(confirmDelete)}>Supprimer</button>
              <button className="cancel" onClick={() => setConfirmDelete(null)}>Annuler</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
