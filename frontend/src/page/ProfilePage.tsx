import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfilePage.css";

type User = {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
};

function ProfilePage() {
  const navigate = useNavigate();

  function goBackToDashboard() {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      const role = user.role?.toLowerCase().trim();

      if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "agent") {
        navigate("/agent/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  }
  const savedUser = localStorage.getItem("user");

  let storedUser: User = {
    name: "User",
    email: "",
    role: "customer",
  };

  if (savedUser) {
    try {
      storedUser = JSON.parse(savedUser);
    } catch {
      console.error("Invalid user data in localStorage");
    }
  }

  const [name, setName] = useState(storedUser.name || "");
  const [email] = useState(storedUser.email || "");
  const [saved, setSaved] = useState(false);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const updatedUser = {
      ...storedUser,
      name: name.trim(),
    };

    localStorage.setItem("user", JSON.stringify(updatedUser));
    setSaved(true);

    window.setTimeout(() => setSaved(false), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const initial = (name || "U").charAt(0).toUpperCase();

  return (
    <div className="profile-page">
      <div className="profile-card">
        <header className="profile-header">
          <div>
            <button
              className="profile-back-button"
              onClick={goBackToDashboard}
            >
              ← Back to Dashboard
            </button>

            <p>Account Settings</p>
            <h1>My Profile</h1>
            <span>View and update your account information.</span>
          </div>

          <button className="profile-logout-button" onClick={handleLogout}>
            Logout
          </button>
        </header>

        {saved && (
          <div className="profile-success">
            ✓ Profile updated successfully.
          </div>
        )}

        <section className="profile-identity">
          <div className="profile-large-avatar">{initial}</div>

          <div>
            <h2>{name || "User"}</h2>
            <p>{email || "No email available"}</p>
            <span>{storedUser.role || "customer"}</span>
          </div>
        </section>

        <form className="profile-form" onSubmit={handleSave}>
          <div className="profile-form-grid">
            <div className="profile-form-group">
              <label htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-email">Email</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                disabled
              />
              <small>Email cannot be changed from this page.</small>
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-role">Role</label>
              <input
                id="profile-role"
                type="text"
                value={storedUser.role || "customer"}
                disabled
              />
            </div>

            <div className="profile-form-group">
              <label htmlFor="profile-id">User ID</label>
              <input
                id="profile-id"
                type="text"
                value={storedUser.id ?? "—"}
                disabled
              />
            </div>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={goBackToDashboard}
            >
              Cancel
            </button>

            <button type="submit" className="profile-save-button">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
