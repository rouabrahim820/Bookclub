// frontend/src/components/Profile.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

function Profile() {
  const [user, setUser] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [passwordMode, setPasswordMode] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [passwordForm, setPasswordForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [uploading, setUploading] = useState(false);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error("Impossible de récupérer le profil");
      const data = await res.json();
      setUser(data);
      setForm({ firstName: data.firstName, lastName: data.lastName, email: data.email });
    } catch (err) {
      console.error(err);
      navigate("/login");
    }
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erreur mise à jour");
      setUser(data.user);
      setEditMode(false);
      setMessage("Profil mis à jour !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage("Les mots de passe ne correspondent pas");
      return;
    }
    try {
      const res = await fetch("http://localhost:5000/api/auth/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          oldPassword: passwordForm.oldPassword,
          newPassword: passwordForm.newPassword
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setPasswordMode(false);
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      setMessage("Mot de passe changé !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "bookclub_profile"); // Config Cloudinary

    setUploading(true);
    try {
      const res = await fetch("https://api.cloudinary.com/v1_1/dxxxx/image/upload", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      const photoUrl = data.secure_url;

      const updateRes = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ photo: photoUrl })
      });

      if (!updateRes.ok) throw new Error("Erreur upload");
      const updated = await updateRes.json();
      setUser(updated.user);
      setMessage("Photo mise à jour !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setUploading(false);
    }
  };

  const deletePhoto = async () => {
    if (!user.photo) return;
    try {
      const res = await fetch("http://localhost:5000/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ photo: null })
      });
      if (!res.ok) throw new Error("Erreur suppression");
      const updated = await res.json();
      setUser(updated.user);
      setMessage("Photo supprimée !");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="profile-container">
      <div className="profile-card animate-fade-in">
        <div className="profile-header">
          <div className="avatar">
            {user.photo ? (
              <img src={user.photo} alt="Profile" className="avatar-photo" />
            ) : (
              <div className="avatar-circle">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
            )}
            {uploading && <div className="uploading">Upload...</div>}
          </div>

          <div className="photo-actions">
            <label className="btn-upload">
              Changer photo
              <input type="file" accept="image/*" onChange={uploadPhoto} hidden />
            </label>
            {user.photo && (
              <button onClick={deletePhoto} className="btn-delete">
                Supprimer
              </button>
            )}
          </div>

          <h1>Mon Profil</h1>
          <p className="role-badge">
            {user.role === "admin" ? "Administrateur" : "Membre"}
          </p>
        </div>

        {message && (
          <div className="success-message animate-slide-down">
            {message}
          </div>
        )}

        <div className="info-section">
          <h2>Informations personnelles</h2>
          {!editMode ? (
            <div className="info-display">
              <p><strong>Prénom :</strong> {user.firstName}</p>
              <p><strong>Nom :</strong> {user.lastName}</p>
              <p><strong>Email :</strong> {user.email}</p>
              <button onClick={() => setEditMode(true)} className="btn-save">Mettre à jour</button>
            </div>
          ) : (
            <form onSubmit={updateProfile} className="edit-form animate-fade-in">
              <input
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="Prénom"
                required
              />
              <input
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Nom"
                required
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email"
                required
              />
              <div className="form-actions">
                <button type="submit" className="btn-save">Sauvegarder</button>
                <button type="button" onClick={() => setEditMode(false)} className="btn-cancel">Annuler</button>
              </div>
            </form>
          )}
        </div>

        <div className="info-section">
          <h2>Changer mot de passe</h2>
          {!passwordMode ? (
            <button onClick={() => setPasswordMode(true)} className="btn-password">Changer mot de passe</button>
          ) : (
            <form onSubmit={changePassword} className="password-form animate-fade-in">
              <input
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                placeholder="Ancien mot de passe"
                required
              />
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                placeholder="Nouveau mot de passe"
                required
              />
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                placeholder="Confirmer"
                required
              />
              <div className="form-actions">
                <button type="submit" className="btn-save">Changer</button>
                <button type="button" onClick={() => setPasswordMode(false)} className="btn-cancel">Annuler</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
