import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./DashboardPage.css";

type User = { id?: number; name?: string; email?: string; role?: string };
type Ticket = {
  id: number;
  title?: string;
  subject?: string;
  status: string;
  priority: string;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
};
type LocationState = { successMessage?: string };

const normalizeStatus = (status?: string) =>
  (status || "open").toLowerCase().replaceAll("_", " ").trim();

const formatDate = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user: User = { name: "User", role: "customer" };
  const savedUser = localStorage.getItem("user");
  if (savedUser) {
    try { user = JSON.parse(savedUser); } catch { console.error("Invalid user data"); }
  }

  const role = user.role || "customer";
  const firstName = user.name?.split(" ")[0] || "User";
  const successMessage = state?.successMessage;

  useEffect(() => {
    async function fetchTickets() {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/tickets");
        const data = response.data;
        if (Array.isArray(data)) setTickets(data);
        else if (Array.isArray(data?.tickets)) setTickets(data.tickets);
        else if (Array.isArray(data?.data)) setTickets(data.data);
        else setTickets([]);
      } catch (requestError: any) {
        setError(requestError.response?.data?.message || requestError.response?.data?.error || "Failed to load your tickets");
      } finally { setLoading(false); }
    }
    fetchTickets();
  }, []);

  useEffect(() => {
    if (!successMessage) return;
    const timer = window.setTimeout(() => navigate("/dashboard", { replace: true, state: {} }), 4000);
    return () => window.clearTimeout(timer);
  }, [navigate, successMessage]);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => normalizeStatus(t.status) === "open").length,
    inProgress: tickets.filter(t => normalizeStatus(t.status) === "in progress").length,
    resolved: tickets.filter(t => ["resolved", "closed"].includes(normalizeStatus(t.status))).length,
  }), [tickets]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="customer-dashboard">
      <aside className="customer-sidebar">
        <div>
          <div className="sidebar-profile">
            <div className="sidebar-avatar">{firstName.charAt(0).toUpperCase()}</div>
            <div><strong>{user.name || "User"}</strong><span>{role}</span></div>
          </div>
          <nav className="sidebar-navigation">
            <NavLink to="/dashboard" className={({isActive}) => isActive ? "sidebar-item active" : "sidebar-item"}>Dashboard</NavLink>
            <NavLink to="/tickets" className={({isActive}) => isActive ? "sidebar-item active" : "sidebar-item"}>My Tickets</NavLink>
            <NavLink to="/tickets/create" className={({isActive}) => isActive ? "sidebar-item active" : "sidebar-item"}>Create Ticket</NavLink>
            <NavLink to="/profile" className={({isActive}) => isActive ? "sidebar-item active" : "sidebar-item"}>Profile</NavLink>
          </nav>
        </div>
        <button className="sidebar-logout" onClick={logout}>Logout</button>
      </aside>

      <main className="customer-main">
        <header className="customer-header">
          <div><p>Customer Support</p><h1>Welcome back, {firstName}</h1><span>Create and track your support requests.</span></div>
          <button className="header-create-button" onClick={() => navigate("/tickets/create")}>+ Create New Ticket</button>
        </header>

        {successMessage && (
          <div className="dashboard-success-message">
            <span className="success-icon">✓</span>
            <div><strong>Success</strong><p>{successMessage}</p></div>
            <button type="button" onClick={() => navigate("/dashboard", { replace: true, state: {} })}>×</button>
          </div>
        )}

        <section className="welcome-banner">
          <div><span>Need assistance?</span><h2>How can we help you today?</h2><p>Submit a ticket and our support team will follow up with you.</p></div>
          <button onClick={() => navigate("/tickets/create")}>Create a Ticket</button>
        </section>

        <section className="dashboard-metrics">
          <article className="dashboard-metric"><div className="metric-icon metric-total">▤</div><div><strong>{stats.total}</strong><span>My Total Tickets</span></div></article>
          <article className="dashboard-metric"><div className="metric-icon metric-open">!</div><div><strong>{stats.open}</strong><span>Open Tickets</span></div></article>
          <article className="dashboard-metric"><div className="metric-icon metric-progress">↻</div><div><strong>{stats.inProgress}</strong><span>In Progress</span></div></article>
          <article className="dashboard-metric"><div className="metric-icon metric-resolved">✓</div><div><strong>{stats.resolved}</strong><span>Resolved</span></div></article>
        </section>

        <section className="my-tickets-card">
          <div className="tickets-card-heading"><div><h2>My Recent Tickets</h2><p>Your latest support requests</p></div><button onClick={() => navigate("/tickets")}>View all tickets</button></div>
          <div className="tickets-table-wrapper">
            <table className="customer-tickets-table">
              <thead><tr><th>Ticket</th><th>Subject</th><th>Created</th><th>Last Updated</th><th>Status</th><th>Priority</th><th /></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={7} className="table-message">Loading your tickets...</td></tr>}
                {!loading && error && <tr><td colSpan={7} className="table-error">{error}</td></tr>}
                {!loading && !error && tickets.length === 0 && <tr><td colSpan={7} className="table-message">You have not created any tickets yet.</td></tr>}
                {!loading && !error && tickets.slice(0,5).map(ticket => {
                  const status = normalizeStatus(ticket.status);
                  const created = ticket.created_at || ticket.createdAt;
                  const updated = ticket.updated_at || ticket.updatedAt || created;
                  return <tr key={ticket.id}>
                    <td className="ticket-number">#{ticket.id}</td>
                    <td className="ticket-title">{ticket.title || ticket.subject || "Untitled ticket"}</td>
                    <td>{formatDate(created)}</td><td>{formatDate(updated)}</td>
                    <td><span className={`ticket-status status-${status.replaceAll(" ", "-")}`}>{status}</span></td>
                    <td><span className={`ticket-priority priority-${(ticket.priority || "medium").toLowerCase()}`}>{ticket.priority || "Medium"}</span></td>
                    <td><button className="ticket-view-button" onClick={() => navigate(`/tickets/${ticket.id}`)}>View</button></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;
