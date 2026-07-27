import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import "./CreateTicketPage.css";

function CreateTicketPage() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.post("/tickets", {
        title: subject.trim(),
        description: description.trim(),
        priority: priority.toLowerCase(),
      });

      navigate("/dashboard", {
        state: { successMessage: "Ticket created successfully." },
      });
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Failed to create ticket"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-page">
      <div className="create-ticket-card">
        <div className="create-ticket-header">
          <div>
            <p>Customer Support</p>
            <h1>Create New Ticket</h1>
            <span>Describe your issue and our support team will help you.</span>
          </div>
          <button type="button" className="back-button" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </button>
        </div>

        {error && <div className="ticket-error">{error}</div>}

        <form onSubmit={handleSubmit} className="ticket-form">
          <div className="form-group">
            <label htmlFor="subject">Subject</label>
            <input
              id="subject"
              type="text"
              placeholder="Example: I cannot access my account"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              placeholder="Explain what happened and include useful details..."
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={8}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select id="priority" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-button" onClick={() => navigate("/dashboard")}>
              Cancel
            </button>
            <button type="submit" className="submit-ticket-button" disabled={loading}>
              {loading ? "Creating..." : "Create Ticket"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTicketPage;
