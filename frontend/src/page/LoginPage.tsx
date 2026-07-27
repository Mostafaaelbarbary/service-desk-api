import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./LoginPage.css";

type User = {
  id?: number;
  name?: string;
  email?: string;
  role?: string;
};

type LoginResponse = {
  token?: string;
  accessToken?: string;
  access_token?: string;
  user?: User;
  data?: {
    user?: User;
  };
};

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await api.post<LoginResponse>("/auth/login", {
        email: email.trim(),
        password,
      });

      const token =
        response.data.token ||
        response.data.accessToken ||
        response.data.access_token;

      const user =
        response.data.user ||
        response.data.data?.user;

      if (!token) {
        throw new Error("Token was not returned by the server");
      }

      if (!user) {
        throw new Error("User information was not returned by the server");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      const role = user.role?.toLowerCase().trim();

      if (role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (role === "agent") {
        navigate("/agent/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          requestError.message ||
          "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <div className="brand-logo">
           <div className="brand-logo">
  <button
    type="button"
    className="login-brand"
    onClick={() => navigate("/")}
  >
    <span className="login-brand-icon">S</span>
    <span>Service Desk</span>
  </button>
</div>
          </div>

          <div className="brand-message">
            <span className="brand-label">Customer Support Portal</span>

            <h1>Support when you need it.</h1>

            <p>
              Create support requests, track ticket progress and communicate
              with the support team from one place.
            </p>
          </div>

          <div className="brand-features">
            <article>
              <span>✓</span>

              <div>
                <strong>Track your tickets</strong>
                <p>Follow every request from creation until resolution.</p>
              </div>
            </article>

            <article>
              <span>✓</span>

              <div>
                <strong>Receive support updates</strong>
                <p>See the latest ticket status and support responses.</p>
              </div>
            </article>

            <article>
              <span>✓</span>

              <div>
                <strong>Simple and secure</strong>
                <p>Your account keeps your support requests private.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <div className="login-card-heading">
            <span>Welcome back</span>
            <h2>Sign in to your account</h2>
            <p>Enter your details to access the Service Desk.</p>
          </div>

          {error && (
            <div className="login-error">
              <span>!</span>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="login-form">
            <div className="login-form-group">
              <label htmlFor="login-email">Email address</label>

              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="login-form-group">
              <div className="password-label-row">
                <label htmlFor="login-password">Password</label>
                <button type="button" className="forgot-password-button">
                  Forgot password?
                </button>
              </div>

              <div className="password-input-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="show-password-button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-submit-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="login-register">
            <span>Do not have an account?</span>
            <Link to="/register">Create account</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
