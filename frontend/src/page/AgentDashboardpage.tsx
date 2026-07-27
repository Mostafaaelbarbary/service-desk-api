  import { useEffect, useMemo, useRef, useState } from "react";
  import { NavLink, useNavigate } from "react-router-dom";
  import api from "../api/api";
  import "./AgentDashboardPage.css";

  type User = {
    id?: number;
    name?: string;
    email?: string;
    role?: string;
  };

  type Ticket = {
    id: number;
    title?: string;
    subject?: string;
    status?: string;
    priority?: string;
    created_at?: string;
    updated_at?: string;
    customer_name?: string;
    assigned_to?: number | null;
    assigned_agent_name?: string | null;
  };

  function normalizeStatus(status?: string) {
    return (status || "open").toLowerCase().replaceAll("_", " ").trim();
  }

  function formatDate(value?: string) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function AgentDashboardPage() {
    const navigate = useNavigate();
    const queueRef = useRef<HTMLElement | null>(null);

    const savedUser = localStorage.getItem("user");

    let user: User = {
      name: "Agent",
      role: "agent",
    };

    if (savedUser) {
      try {
        user = JSON.parse(savedUser);
      } catch {
        console.error("Invalid user data in localStorage");
      }
    }

    const firstName = user.name?.split(" ")[0] || "Agent";

    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState<"all" | "open" | "in_progress" | "resolved">("all");

    useEffect(() => {
      async function fetchAssignedTickets() {
        setLoading(true);
        setError("");

        try {
          // The backend automatically restricts agents to their own assigned tickets.
          const response = await api.get("/tickets", {
            params: {
              pageSize: 100,
              assignedTo: user.id,
            },
          });

          const data = response.data;

          const receivedTickets: Ticket[] = Array.isArray(data)
            ? data
            : Array.isArray(data?.tickets)
            ? data.tickets
            : [];

          // Extra frontend protection: never display another agent's ticket.
          setTickets(
            receivedTickets.filter(
              (ticket) => Number(ticket.assigned_to) === Number(user.id)
            )
          );
        } catch (requestError: any) {
          setError(
            requestError.response?.data?.message ||
              requestError.response?.data?.error ||
              "Failed to load assigned tickets"
          );
        } finally {
          setLoading(false);
        }
      }

      fetchAssignedTickets();
    }, []);

    const statistics = useMemo(() => {
      const open = tickets.filter(
        (ticket) => normalizeStatus(ticket.status) === "open"
      ).length;

      const inProgress = tickets.filter(
        (ticket) => normalizeStatus(ticket.status) === "in progress"
      ).length;

      const resolved = tickets.filter((ticket) =>
        ["resolved", "closed"].includes(normalizeStatus(ticket.status))
      ).length;

      return {
        total: tickets.length,
        open,
        inProgress,
        resolved,
      };
    }, [tickets]);

    const visibleTickets = useMemo(() => {
      if (filter === "all") return tickets;

      if (filter === "open") {
        return tickets.filter(
          (ticket) => normalizeStatus(ticket.status) === "open"
        );
      }

      if (filter === "in_progress") {
        return tickets.filter(
          (ticket) => normalizeStatus(ticket.status) === "in progress"
        );
      }

      return tickets.filter((ticket) =>
        ["resolved", "closed"].includes(normalizeStatus(ticket.status))
      );
    }, [filter, tickets]);

    function showAssignedTickets() {
      setFilter("all");

      window.setTimeout(() => {
        queueRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 0);
    }

    function logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }

    return (
      <div className="agent-dashboard">
        <aside className="agent-sidebar">
          <div>
            <div className="agent-profile">
              <div className="agent-avatar">
                {firstName.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user.name || "Support Agent"}</strong>
                <span>Support Agent</span>
              </div>
            </div>

            <div className="agent-availability">
              <i />
              Available
            </div>

            <nav className="agent-navigation">
              <NavLink
                to="/agent/dashboard"
                className={({ isActive }) =>
                  isActive ? "agent-nav-item active" : "agent-nav-item"
                }
              >
                Dashboard
              </NavLink>

              <NavLink
                to="/tickets"
                className={({ isActive }) =>
                  isActive ? "agent-nav-item active" : "agent-nav-item"
                }
              >
                Assigned Tickets
              </NavLink>

              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  isActive ? "agent-nav-item active" : "agent-nav-item"
                }
              >
                Profile
              </NavLink>
            </nav>
          </div>

          <button className="agent-logout" onClick={logout}>
            Logout
          </button>
        </aside>

        <main className="agent-main">
          <header className="agent-header">
            <div>
              <p>Agent Workspace</p>
              <h1>Welcome back, {firstName}</h1>
              <span>Review and resolve tickets assigned to you.</span>
            </div>


          </header>

          <section className="agent-summary-grid agent-summary-grid-four">
            <article className="agent-summary-card">
              <div className="agent-summary-icon total">▤</div>
              <div>
                <strong>{statistics.total}</strong>
                <span>Assigned Tickets</span>
              </div>
            </article>

            <article className="agent-summary-card">
              <div className="agent-summary-icon open">!</div>
              <div>
                <strong>{statistics.open}</strong>
                <span>Open</span>
              </div>
            </article>

            <article className="agent-summary-card">
              <div className="agent-summary-icon progress">↻</div>
              <div>
                <strong>{statistics.inProgress}</strong>
                <span>In Progress</span>
              </div>
            </article>

            <article className="agent-summary-card">
              <div className="agent-summary-icon resolved">✓</div>
              <div>
                <strong>{statistics.resolved}</strong>
                <span>Resolved</span>
              </div>
            </article>
          </section>

          <section className="agent-focus-grid">
            <article className="agent-focus-card">
              <div>
                <span className="focus-label">My Work Queue</span>
                <h2>Your assigned tickets</h2>
                <p>
                  Open your assigned queue and start with high-priority requests.
                </p>
              </div>

              <button onClick={showAssignedTickets}>
                View Assigned Tickets
              </button>
            </article>

            <article className="agent-performance-card">
              <div>
                <span>Resolved</span>
                <strong>{statistics.resolved}</strong>
              </div>

              <div>
                <span>Active workload</span>
                <strong>{statistics.open + statistics.inProgress}</strong>
              </div>
            </article>
          </section>

          <section className="agent-ticket-card" ref={queueRef}>
            <div className="agent-ticket-heading">
              <div>
                <h2>Assigned Tickets</h2>
                <p>Customer requests currently assigned to you</p>
              </div>

              <div className="agent-filter-buttons">
                <button
                  className={filter === "all" ? "active" : ""}
                  onClick={() => setFilter("all")}
                >
                  All
                </button>

                <button
                  className={filter === "open" ? "active" : ""}
                  onClick={() => setFilter("open")}
                >
                  Open
                </button>

                <button
                  className={filter === "in_progress" ? "active" : ""}
                  onClick={() => setFilter("in_progress")}
                >
                  In Progress
                </button>

                <button
                  className={filter === "resolved" ? "active" : ""}
                  onClick={() => setFilter("resolved")}
                >
                  Resolved
                </button>
              </div>
            </div>

            <div className="agent-table-wrapper">
              <table className="agent-ticket-table">
                <thead>
                  <tr>
                    <th>Ticket</th>
                    <th>Customer</th>
                    <th>Subject</th>
                    <th>Status</th>
                    <th>Priority</th>
                    <th>Assigned To</th>
                    <th>Updated</th>
                    <th />
                  </tr>
                </thead>

                <tbody>
                  {loading && (
                    <tr>
                      <td colSpan={8} className="agent-table-message">
                        Loading assigned tickets...
                      </td>
                    </tr>
                  )}

                  {!loading && error && (
                    <tr>
                      <td colSpan={8} className="agent-table-error">
                        {error}
                      </td>
                    </tr>
                  )}

                  {!loading && !error && visibleTickets.length === 0 && (
                    <tr>
                      <td colSpan={8} className="agent-table-message">
                        You do not have tickets in this filter.
                      </td>
                    </tr>
                  )}

                  {!loading &&
                    !error &&
                    visibleTickets.map((ticket) => {
                      const status = normalizeStatus(ticket.status);

                      return (
                        <tr key={ticket.id}>
                          <td className="agent-ticket-number">#{ticket.id}</td>
                          <td>{ticket.customer_name || "Customer"}</td>
                          <td className="agent-ticket-title">
                            {ticket.title || ticket.subject || "Untitled ticket"}
                          </td>
                          <td>
                            <span
                              className={`agent-status status-${status.replaceAll(
                                " ",
                                "-"
                              )}`}
                            >
                              {status}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`agent-priority priority-${(
                                ticket.priority || "medium"
                              ).toLowerCase()}`}
                            >
                              {ticket.priority || "Medium"}
                            </span>
                          </td>
                          <td>
                            {ticket.assigned_agent_name ||
                              user.name ||
                              "Assigned to you"}
                          </td>
                          <td>
                            {formatDate(
                              ticket.updated_at || ticket.created_at
                            )}
                          </td>
                          <td>
                            <button
                              className="agent-view-button"
                              onClick={() =>
                                navigate(`/tickets/${ticket.id}`)
                              }
                            >
                              Open
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    );
  }

  export default AgentDashboardPage;
