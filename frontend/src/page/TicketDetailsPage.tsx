import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import "./TicketDetailsPage.css";

type Ticket = {
  id: number;
  title?: string;
  subject?: string;
  description?: string;
  status?: string;
  priority?: string;
  created_at?: string;
  updated_at?: string;
  createdAt?: string;
  updatedAt?: string;
  assigned_agent_name?: string;
  assigned_to?: string;
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function normalizeStatus(status?: string) {
  return (status || "open").toLowerCase().replaceAll("_", " ").trim();
}

function getDashboardPath() {
  const savedUser = localStorage.getItem("user");

  if (!savedUser) return "/login";

  try {
    const user = JSON.parse(savedUser);
    const role = user.role?.toLowerCase().trim();

    if (role === "admin") return "/admin/dashboard";
    if (role === "agent") return "/agent/dashboard";
    return "/dashboard";
  } catch {
    return "/login";
  }
}

function TicketDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchTicket() {
      if (!id) {
        setError("Ticket ID is missing");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/tickets/${id}`);
        const data = response.data;

        setTicket(data?.ticket || data?.data || data);
      } catch (requestError: any) {
        setError(
          requestError.response?.data?.message ||
            requestError.response?.data?.error ||
            "Failed to load ticket details"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTicket();
  }, [id]);

  if (loading) {
    return (
      <div className="ticket-details-page">
        <div className="ticket-details-card state-card">
          Loading ticket details...
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="ticket-details-page">
        <div className="ticket-details-card state-card error-state">
          <h2>Unable to open ticket</h2>
          <p>{error || "Ticket not found"}</p>
          <button onClick={() => navigate(getDashboardPath())}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const status = normalizeStatus(ticket.status);
  const created = ticket.created_at || ticket.createdAt;
  const updated = ticket.updated_at || ticket.updatedAt || created;

  return (
    <div className="ticket-details-page">
      <div className="ticket-details-card">
        <header className="ticket-details-header">
          <div>
            <button
              className="plain-back-button"
              onClick={() => navigate(getDashboardPath())}
            >
              ← Back to Dashboard
            </button>

            <p className="ticket-reference">Ticket #{ticket.id}</p>
            <h1>{ticket.title || ticket.subject || "Untitled ticket"}</h1>
          </div>

          <span className={`details-status status-${status.replaceAll(" ", "-")}`}>
            {status}
          </span>
        </header>

        <section className="ticket-summary-grid">
          <article>
            <span>Priority</span>
            <strong className={`details-priority priority-${(ticket.priority || "medium").toLowerCase()}`}>
              {ticket.priority || "Medium"}
            </strong>
          </article>

          <article>
            <span>Created</span>
            <strong>{formatDate(created)}</strong>
          </article>

          <article>
            <span>Last updated</span>
            <strong>{formatDate(updated)}</strong>
          </article>

          <article>
            <span>Assigned to</span>
            <strong>
              {ticket.assigned_agent_name ||
                ticket.assigned_to ||
                "Waiting for assignment"}
            </strong>
          </article>
        </section>

        <section className="ticket-description-section">
          <h2>Description</h2>
          <p>{ticket.description || "No description was provided."}</p>
        </section>

        <section className="ticket-progress-section">
          <h2>Ticket Progress</h2>

          <div className="ticket-progress">
            <div className="progress-item complete">
              <span>✓</span>
              <p>Submitted</p>
            </div>

            <div className="progress-line complete" />

            <div
              className={`progress-item ${
                ["in progress", "resolved", "closed"].includes(status)
                  ? "complete"
                  : status === "open"
                    ? "active"
                    : ""
              }`}
            >
              <span>2</span>
              <p>In Progress</p>
            </div>

            <div
              className={`progress-line ${
                ["resolved", "closed"].includes(status) ? "complete" : ""
              }`}
            />

            <div
              className={`progress-item ${
                ["resolved", "closed"].includes(status) ? "complete" : ""
              }`}
            >
              <span>3</span>
              <p>Resolved</p>
            </div>
          </div>
        </section>

        <footer className="ticket-details-actions">
          <button
            className="secondary-action"
            onClick={() => navigate("/tickets")}
          >
            My Tickets
          </button>

          <button
            className="primary-action"
            onClick={() => navigate("/tickets/create")}
          >
            Create Another Ticket
          </button>
        </footer>
      </div>
    </div>
  );
}

export default TicketDetailsPage;
