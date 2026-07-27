import { useNavigate } from "react-router-dom";
import "./HomePage.css";

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <header className="home-navbar">
        <button className="home-brand" onClick={() => navigate("/")}>
          <span className="home-brand-logo">S</span>
          <span>SupportDesk</span>
        </button>

        <nav className="home-nav-links">
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          <a href="#workflow">How it works</a>
        </nav>

        <div className="home-nav-actions">
          <button
            className="home-login-button"
            onClick={() => navigate("/login")}
          >
            Login
          </button>

          <button
            className="home-register-button"
            onClick={() => navigate("/register")}
          >
            Get Started
          </button>
        </div>
      </header>

      <main className="home-main">
        <section className="home-hero">
          <div className="home-hero-copy">
            <span className="home-eyebrow">Customer Support Platform</span>

            <h1>
              Manage support tickets in one simple workspace
            </h1>

            <p>
              Customers create requests, agents resolve assigned tickets, and
              administrators manage the full support operation.
            </p>

            <div className="home-hero-actions">
              <button
                className="home-primary-button"
                onClick={() => navigate("/register")}
              >
                Create an account
              </button>

              <button
                className="home-secondary-button"
                onClick={() => navigate("/login")}
              >
                Login to dashboard
              </button>
            </div>

            <div className="home-benefits">
              <span>✓ Role-based dashboards</span>
              <span>✓ Ticket assignment</span>
              <span>✓ Status tracking</span>
            </div>
          </div>

          <div className="home-dashboard-preview">
            <div className="home-preview-sidebar">
              <div className="home-preview-profile">
                <div className="home-preview-avatar">A</div>
                <div>
                  <strong>Administrator</strong>
                  <span>Admin Workspace</span>
                </div>
              </div>

              <div className="home-preview-nav">
                <span className="active">Dashboard</span>
                <span>All Tickets</span>
                <span>Agents</span>
                <span>Profile</span>
              </div>
            </div>

            <div className="home-preview-content">
              <div className="home-preview-header">
                <div>
                  <small>Support overview</small>
                  <h3>Welcome back, Admin</h3>
                </div>

                <button>All Tickets</button>
              </div>

              <div className="home-preview-stats">
                <article>
                  <strong>24</strong>
                  <span>Total Tickets</span>
                </article>

                <article>
                  <strong>8</strong>
                  <span>Open</span>
                </article>

                <article>
                  <strong>4</strong>
                  <span>Unassigned</span>
                </article>
              </div>

              <div className="home-preview-table">
                <div className="home-preview-table-header">
                  <strong>Recent Tickets</strong>
                  <span>View all</span>
                </div>

                <div className="home-preview-ticket">
                  <div>
                    <strong>#1024</strong>
                    <span>Login problem</span>
                  </div>
                  <span className="home-status open">Open</span>
                </div>

                <div className="home-preview-ticket">
                  <div>
                    <strong>#1023</strong>
                    <span>Payment issue</span>
                  </div>
                  <span className="home-status progress">In Progress</span>
                </div>

                <div className="home-preview-ticket">
                  <div>
                    <strong>#1022</strong>
                    <span>Account access</span>
                  </div>
                  <span className="home-status resolved">Resolved</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="home-features-section" id="features">
          <div className="home-section-heading">
            <span>Everything your team needs</span>
            <h2>A clear workflow for every user</h2>
            <p>
              The same clean experience across customer, agent, and admin
              dashboards.
            </p>
          </div>

          <div className="home-feature-grid" id="roles">
            <article className="home-feature-card">
              <div className="home-feature-icon">C</div>
              <h3>Customer Dashboard</h3>
              <p>
                Create support tickets, track status updates, and review your
                request history.
              </p>
              <button onClick={() => navigate("/register")}>
                Create account
              </button>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon">A</div>
              <h3>Agent Workspace</h3>
              <p>
                View assigned tickets, prioritize active requests, and update
                ticket progress.
              </p>
              <button onClick={() => navigate("/login")}>Agent login</button>
            </article>

            <article className="home-feature-card">
              <div className="home-feature-icon">M</div>
              <h3>Admin Control</h3>
              <p>
                Assign and reassign tickets, view all requests, and manage the
                support workflow.
              </p>
              <button onClick={() => navigate("/login")}>Admin login</button>
            </article>
          </div>
        </section>

        <section className="home-workflow-section" id="workflow">
          <div className="home-section-heading">
            <span>Simple process</span>
            <h2>From request to resolution</h2>
          </div>

          <div className="home-workflow-grid">
            <article>
              <strong>01</strong>
              <h3>Customer creates a ticket</h3>
              <p>The request is saved with its priority and details.</p>
            </article>

            <article>
              <strong>02</strong>
              <h3>Admin assigns an agent</h3>
              <p>The ticket is routed to the right support agent.</p>
            </article>

            <article>
              <strong>03</strong>
              <h3>Agent resolves the issue</h3>
              <p>Status changes keep the customer informed.</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="home-footer">
        <div className="home-brand">
          <span className="home-brand-logo">S</span>
          <span>SupportDesk</span>
        </div>

        <p>Simple support ticket management for customers and teams.</p>
      </footer>
    </div>
  );
}

export default HomePage;
