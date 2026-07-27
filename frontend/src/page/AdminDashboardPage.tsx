import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./AdminDashboardPage.css";

type User = { id: number; name: string; email: string; role: string };
type Agent = { id: number; name: string; email: string; role: string };
type Ticket = {
  id: number;
  title?: string;
  subject?: string;
  status?: string;
  priority?: string;
  customer_name?: string;
  assigned_to?: number | null;
  assigned_agent_name?: string | null;
  updated_at?: string;
  created_at?: string;
};

const normalize = (value?: string) =>
  (value || "").toLowerCase().replaceAll("_", " ").trim();

function AdminDashboardPage() {
  const navigate = useNavigate();
  const queueRef = useRef<HTMLElement | null>(null);
  const [admin, setAdmin] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selected, setSelected] = useState<Record<number, string>>({});
  const [filter, setFilter] = useState<"all" | "assigned" | "unassigned" | "open">("all");
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [ticketError, setTicketError] = useState("");
  const [agentError, setAgentError] = useState("");
  const [message, setMessage] = useState("");
  const [assigning, setAssigning] = useState<number | null>(null);
  async function fetchTickets(): Promise<void> {
  setLoadingTickets(true);
  setTicketError("");

  try {
    const response = await api.get("/tickets", {
      params: { pageSize: 100 },
    });

    const data = response.data;

    setTickets(
      Array.isArray(data)
        ? data
        : Array.isArray(data?.tickets)
          ? data.tickets
          : []
    );
  } catch (error: any) {
    setTicketError(
      error.response?.data?.error || "Failed to load tickets"
    );
  } finally {
    setLoadingTickets(false);
  }
}

async function fetchAgents(): Promise<void> {
  setLoadingAgents(true);
  setAgentError("");

  try {
    const response = await api.get("/users/agents");

    const data = response.data;

    setAgents(
      Array.isArray(data)
        ? data
        : Array.isArray(data?.agents)
          ? data.agents
          : []
    );
  } catch (error: any) {
    setAgentError(
      error.response?.data?.error || "Failed to load agents"
    );
  } finally {
    setLoadingAgents(false);
  }
}

  useEffect(() => {
  const loadData = async () => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      const role = user.role?.toLowerCase().trim();

      if (role !== "admin") {
        navigate("/dashboard");
        return;
      }

      setAdmin(user);

      await Promise.all([
        fetchTickets(),
        fetchAgents(),
      ]);
    } catch {
      localStorage.clear();
      navigate("/login");
    }
  };

  void loadData();
}, [navigate]);

  const stats = useMemo(() => ({
    total: tickets.length,
    open: tickets.filter(t => normalize(t.status) === "open").length,
    progress: tickets.filter(t => normalize(t.status) === "in progress").length,
    unassigned: tickets.filter(t => !t.assigned_to).length,
    resolved: tickets.filter(t => ["resolved", "closed"].includes(normalize(t.status))).length,
  }), [tickets]);

  const visible = useMemo(() => tickets.filter(ticket => {
    if (filter === "all") return true;
    if (filter === "assigned") return Boolean(ticket.assigned_to);
    if (filter === "unassigned") return !ticket.assigned_to;
    return normalize(ticket.status) === "open";
  }), [tickets, filter]);

  async function assignTicket(ticketId: number) {
    const agentId = selected[ticketId];
    if (!agentId) return setMessage("Select an agent first.");

    setAssigning(ticketId);
    setMessage("");
    try {
      const response = await api.patch(`/tickets/${ticketId}/assign`, {
        agentId: Number(agentId),
      });
      const agent = agents.find(item => item.id === Number(agentId));
      setTickets(current => current.map(ticket =>
        ticket.id === ticketId
          ? {
              ...ticket,
              ...response.data.ticket,
              assigned_to: Number(agentId),
              assigned_agent_name: agent?.name || ticket.assigned_agent_name,
            }
          : ticket
      ));
      setSelected(current => ({ ...current, [ticketId]: "" }));
      setMessage(response.data.message || "Ticket assigned successfully.");
    } catch (error: any) {
      setMessage(error.response?.data?.error || "Failed to assign ticket.");
    } finally {
      setAssigning(null);
    }
  }

  function logout() {
    localStorage.clear();
    navigate("/login", { replace: true });
  }

  const firstName = admin?.name?.split(" ")[0] || "Admin";

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div>
          <div className="admin-profile">
            <div className="admin-avatar">{firstName[0]?.toUpperCase()}</div>
            <div><strong>{admin?.name || "Administrator"}</strong><span>Administrator</span></div>
          </div>
          <div className="admin-status">● &nbsp; Admin access</div>
          <nav className="admin-navigation">
            <button className="active">Dashboard</button>
            <button onClick={() => navigate("/tickets")}>All Tickets</button>
            <button onClick={() => navigate("/profile")}>Profile</button>
          </nav>
        </div>
        <button className="admin-logout" onClick={logout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p>Admin Workspace</p>
            <h1>Welcome back, {firstName}</h1>
            <span>Assign tickets and manage the complete support operation.</span>
          </div>
          <button onClick={() => navigate("/tickets")}>All Tickets</button>
        </header>

        {message && <div className="admin-message">{message}</div>}
        {agentError && <div className="admin-error-banner">{agentError}</div>}

        <section className="admin-summary-grid">
          {[["Total Tickets", stats.total], ["Open Tickets", stats.open],
            ["In Progress", stats.progress], ["Unassigned", stats.unassigned],
            ["Resolved", stats.resolved]].map(([label, value]) => (
            <article key={String(label)}><strong>{value}</strong><span>{label}</span></article>
          ))}
        </section>

        <section className="admin-focus">
          <div><small>Priority Queue</small><h2>Tickets need assignment</h2>
          <p>Assign unassigned tickets to available support agents.</p></div>
          <button onClick={() => {
            setFilter("unassigned");
            setTimeout(() => queueRef.current?.scrollIntoView({ behavior: "smooth" }), 0);
          }}>View Unassigned</button>
        </section>

        <section className="admin-ticket-card" ref={queueRef}>
          <div className="admin-ticket-heading">
            <div><h2>Ticket Queue</h2><p>Manage and distribute customer support requests.</p></div>
            <div className="admin-filters">
              {(["all", "assigned", "unassigned", "open"] as const).map(item => (
                <button key={item} className={filter === item ? "active" : ""}
                  onClick={() => setFilter(item)}>
                  {item[0].toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-table-wrapper">
            <table>
              <thead><tr>
                <th>Ticket</th><th>Customer</th><th>Subject</th><th>Status</th>
                <th>Priority</th><th>Assigned To</th><th>Updated</th>
                <th>Assign / Reassign</th><th></th>
              </tr></thead>
              <tbody>
                {loadingTickets && <tr><td colSpan={9} className="admin-state">Loading tickets...</td></tr>}
                {!loadingTickets && ticketError && <tr><td colSpan={9} className="admin-state error">{ticketError}</td></tr>}
                {!loadingTickets && !ticketError && visible.length === 0 &&
                  <tr><td colSpan={9} className="admin-state">No tickets found.</td></tr>}

                {!loadingTickets && !ticketError && visible.map(ticket => (
                  <tr key={ticket.id}>
                    <td><strong>#{ticket.id}</strong></td>
                    <td>{ticket.customer_name || "Customer"}</td>
                    <td>{ticket.title || ticket.subject || "Untitled"}</td>
                    <td>{normalize(ticket.status) || "open"}</td>
                    <td>{ticket.priority || "medium"}</td>
                    <td>{ticket.assigned_agent_name || "Unassigned"}</td>
                    <td>{ticket.updated_at ? new Date(ticket.updated_at).toLocaleString() : "—"}</td>
                    <td>
                      <div className="admin-assign-controls">
                        <select value={selected[ticket.id] || ""}
                          disabled={loadingAgents || agents.length === 0}
                          onChange={event => setSelected(current => ({
                            ...current, [ticket.id]: event.target.value
                          }))}>
                          <option value="">
                            {loadingAgents ? "Loading agents..." : agents.length ? "Select agent" : "No agents found"}
                          </option>
                          {agents.map(agent => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                        </select>
                        <button disabled={assigning === ticket.id || agents.length === 0}
                          onClick={() => assignTicket(ticket.id)}>
                          {assigning === ticket.id ? "Assigning..." : ticket.assigned_to ? "Reassign" : "Assign"}
                        </button>
                      </div>
                    </td>
                    <td><button className="admin-open-button"
                      onClick={() => navigate(`/tickets/${ticket.id}`)}>Open</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboardPage;
