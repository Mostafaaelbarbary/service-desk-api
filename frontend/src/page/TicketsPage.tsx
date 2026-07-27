import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./TicketsPage.css";

type Ticket = {
  id: number;
  title?: string;
  subject?: string;
  status: string;
  priority: string;
  created_at?: string;
  updated_at?: string;
  customer_name?: string;
  assigned_to?: number | null;
  assigned_agent_name?: string | null;
};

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

function normalizeStatus(status?: string) {
  return (status || "open").toLowerCase().replaceAll("_", " ").trim();
}

function TicketsPage() {
  const navigate = useNavigate();
  const savedUser = localStorage.getItem("user");

  let role = "customer";
  let currentUserId: number | undefined;

  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      role = user.role?.toLowerCase().trim() || "customer";
      currentUserId = Number(user.id);
    } catch {
      console.error("Invalid user data");
    }
  }

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTickets() {
      try {
        const response = await api.get("/tickets", {
          params: {
            pageSize: 100,
            ...(role === "agent" && currentUserId
              ? { assignedTo: currentUserId }
              : {}),
          },
        });

        const data = response.data;

        const receivedTickets: Ticket[] = Array.isArray(data)
          ? data
          : Array.isArray(data?.tickets)
          ? data.tickets
          : [];

        setTickets(
          role === "agent"
            ? receivedTickets.filter(
                (ticket) =>
                  Number(ticket.assigned_to) === Number(currentUserId)
              )
            : receivedTickets
        );
      } catch (requestError: any) {
        setError(
          requestError.response?.data?.message ||
            requestError.response?.data?.error ||
            "Failed to load tickets"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []);

  function handleBackToDashboard() {
    if (role === "admin") {
      navigate("/admin/dashboard");
    } else if (role === "agent") {
      navigate("/agent/dashboard");
    } else {
      navigate("/dashboard");
    }
  }

  const pageTitle =
    role === "customer"
      ? "My Tickets"
      : role === "agent"
      ? "My Assigned Tickets"
      : "All Tickets";

  return (
    <div className="tickets-page">
      <div className="tickets-page-card">
        <header className="tickets-page-header">
          <div>
            <button
              className="tickets-back-button"
              onClick={handleBackToDashboard}
            >
              ← Back to Dashboard
            </button>

            <p>
              {role === "agent"
                ? "Agent Workspace"
                : role === "admin"
                ? "Administration"
                : "Customer Support"}
            </p>

            <h1>{pageTitle}</h1>

            <span>
              {role === "customer"
                ? "View and track all your support requests."
                : role === "agent"
                ? "View the support tickets currently assigned to you."
                : "Review and manage all customer support tickets."}
            </span>
          </div>

          {role === "customer" && (
            <button
              className="new-ticket-button"
              onClick={() => navigate("/tickets/create")}
            >
              + Create New Ticket
            </button>
          )}
        </header>

        <div className="tickets-table-wrapper">
          <table className="all-tickets-table">
            <thead>
              <tr>
                <th>Ticket</th>
                {role !== "customer" && <th>Customer</th>}
                <th>Subject</th>
                <th>Created</th>
                <th>Last Updated</th>
                <th>Status</th>
                <th>Priority</th>
                {role !== "customer" && <th>Assigned To</th>}
                <th />
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td
                    colSpan={role === "customer" ? 7 : 9}
                    className="tickets-state-message"
                  >
                    Loading tickets...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td
                    colSpan={role === "customer" ? 7 : 9}
                    className="tickets-state-error"
                  >
                    {error}
                  </td>
                </tr>
              )}

              {!loading && !error && tickets.length === 0 && (
                <tr>
                  <td
                    colSpan={role === "customer" ? 7 : 9}
                    className="tickets-state-message"
                  >
                    {role === "customer"
                      ? "You have not created any tickets yet."
                      : role === "agent"
                      ? "No tickets are assigned to you."
                      : "There are no support tickets yet."}
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                tickets.map((ticket) => {
                  const status = normalizeStatus(ticket.status);

                  return (
                    <tr key={ticket.id}>
                      <td className="all-ticket-number">#{ticket.id}</td>

                      {role !== "customer" && (
                        <td>{ticket.customer_name || "Customer"}</td>
                      )}

                      <td className="all-ticket-title">
                        {ticket.title || ticket.subject || "Untitled ticket"}
                      </td>

                      <td>{formatDate(ticket.created_at)}</td>

                      <td>
                        {formatDate(ticket.updated_at || ticket.created_at)}
                      </td>

                      <td>
                        <span
                          className={`all-ticket-status status-${status.replaceAll(
                            " ",
                            "-"
                          )}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`all-ticket-priority priority-${(
                            ticket.priority || "medium"
                          ).toLowerCase()}`}
                        >
                          {ticket.priority || "Medium"}
                        </span>
                      </td>

                      {role !== "customer" && (
                        <td>
                          {ticket.assigned_agent_name || "Unassigned"}
                        </td>
                      )}

                      <td>
                        <button
                          className="all-ticket-view-button"
                          onClick={() => navigate(`/tickets/${ticket.id}`)}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default TicketsPage;
