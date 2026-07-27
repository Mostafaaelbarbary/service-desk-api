import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

type SidebarProps = {
  userRole: string;
};

function Sidebar({ userRole }: SidebarProps) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div>
        <h2 className="sidebar-logo">Service Desk</h2>

        <nav className="sidebar-nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/tickets"
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            {userRole === "customer" ? "My Tickets" : "All Tickets"}
          </NavLink>

          {userRole === "customer" && (
            <NavLink
              to="/tickets/create"
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              Create Ticket
            </NavLink>
          )}

          <NavLink
            to="/profile"
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            Profile
          </NavLink>

          {userRole === "admin" && (
            <NavLink
              to="/users"
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              Users
            </NavLink>
          )}
        </nav>
      </div>

      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;