import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import "./RegisterPage.css";

type Role = "customer" | "agent" | "admin";

type RegisterForm = {
  name: string;
  email: string;
  phoneCode: string;
  phone: string;
  country: string;
  role: Role;
  password: string;
  confirmPassword: string;
};

const countries = [
  "Egypt",
  "Saudi Arabia",
  "United Arab Emirates",
  "Qatar",
  "Kuwait",
  "Jordan",
  "Bahrain",
  "Oman",
  "Lebanon",
  "Morocco",
  "Tunisia",
  "Algeria",
  "United States",
  "United Kingdom",
  "Germany",
  "France",
  "Other",
];

const phoneCountries = [
  { country: "Egypt", code: "+20", flag: "🇪🇬" },
  { country: "Saudi Arabia", code: "+966", flag: "🇸🇦" },
  { country: "United Arab Emirates", code: "+971", flag: "🇦🇪" },
  { country: "Qatar", code: "+974", flag: "🇶🇦" },
  { country: "Kuwait", code: "+965", flag: "🇰🇼" },
  { country: "Jordan", code: "+962", flag: "🇯🇴" },
  { country: "Bahrain", code: "+973", flag: "🇧🇭" },
  { country: "Oman", code: "+968", flag: "🇴🇲" },
  { country: "Lebanon", code: "+961", flag: "🇱🇧" },
  { country: "Morocco", code: "+212", flag: "🇲🇦" },
  { country: "Tunisia", code: "+216", flag: "🇹🇳" },
  { country: "Algeria", code: "+213", flag: "🇩🇿" },
  { country: "United States", code: "+1", flag: "🇺🇸" },
  { country: "United Kingdom", code: "+44", flag: "🇬🇧" },
  { country: "Germany", code: "+49", flag: "🇩🇪" },
  { country: "France", code: "+33", flag: "🇫🇷" },
];

function RegisterPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState<RegisterForm>({
    name: "",
    email: "",
    phoneCode: "+20",
    phone: "",
    country: "Egypt",
    role: "customer",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const checks = useMemo(
    () => ({
      length: form.password.length >= 8,
      uppercase: /[A-Z]/.test(form.password),
      lowercase: /[a-z]/.test(form.password),
      number: /\d/.test(form.password),
      special: /[^A-Za-z0-9]/.test(form.password),
    }),
    [form.password]
  );

  const updateField = <K extends keyof RegisterForm>(
    key: K,
    value: RegisterForm[K]
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const validate = () => {
    const email = form.email.trim().toLowerCase();
    const phoneDigits = form.phone.replace(/\D/g, "");

    if (form.name.trim().length < 3) {
      return "Full name must contain at least 3 characters.";
    }

    if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.com$/i.test(email)) {
      return "Email must be valid and end with .com.";
    }

    if (phoneDigits.length < 8) {
      return "Phone number must contain at least 8 digits.";
    }

    if (!Object.values(checks).every(Boolean)) {
      return "Password does not meet all security requirements.";
    }

    if (form.password !== form.confirmPassword) {
      return "Password and confirm password do not match.";
    }

    return "";
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: `${form.phoneCode}${form.phone.replace(/\D/g, "")}`,
        country: form.country,
        role: form.role,
        password: form.password,
      });

      navigate("/login", {
        state: {
          successMessage: "Account created successfully. You can now sign in.",
        },
      });
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <section className="register-brand-panel">
        <div className="register-brand-content">
          <div className="register-brand-logo">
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

          <div className="register-brand-message">
            <span className="register-brand-label">Customer Support Portal</span>
            <h1>Create your support account.</h1>
            <p>
              Submit requests, track progress and communicate with support from
              one secure workspace.
            </p>
          </div>

          <div className="register-benefits">
            <article>
              <span>✓</span>
              <div>
                <strong>Create support tickets</strong>
                <p>Describe your issue and choose its priority.</p>
              </div>
            </article>

            <article>
              <span>✓</span>
              <div>
                <strong>Track every request</strong>
                <p>See ticket status, updates and resolution progress.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="register-form-panel">
        <div className="register-card">
          <div className="register-card-heading">
            <span>Get started</span>
            <h2>Create your account</h2>
            <p>Complete the information below to join Service Desk.</p>
          </div>

          {error && (
            <div className="register-error">
              <span>!</span>
              <p>{error}</p>
            </div>
          )}

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="register-grid">
              <div className="register-form-group full-width">
                <label htmlFor="register-name">Full name</label>
                <input
                  id="register-name"
                  type="text"
                  placeholder="Mostafa Wael"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  required
                />
              </div>

              <div className="register-form-group">
                <label htmlFor="register-email">Email address</label>
                <input
                  id="register-email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  required
                />
                <small>Must end with .com</small>
              </div>

              <div className="register-form-group">
                <label htmlFor="register-phone">Phone number</label>

                <div className="phone-input-row">
                  <select
                    aria-label="Country calling code"
                    value={form.phoneCode}
                    onChange={(event) =>
                      updateField("phoneCode", event.target.value)
                    }
                    className="phone-code-select"
                  >
                    {phoneCountries.map((item) => (
                      <option
                        key={`${item.country}-${item.code}`}
                        value={item.code}
                      >
                        {item.flag} {item.code}
                      </option>
                    ))}
                  </select>

                  <input
                    id="register-phone"
                    type="tel"
                    placeholder="112 105 5045"
                    value={form.phone}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="register-form-group">
                <label htmlFor="register-country">Country</label>
                <select
                  id="register-country"
                  value={form.country}
                  onChange={(event) =>
                    updateField("country", event.target.value)
                  }
                >
                  {countries.map((country) => (
                    <option value={country} key={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div className="register-form-group">
                <label htmlFor="register-role">Role</label>
                <select
                  id="register-role"
                  value={form.role}
                  onChange={(event) =>
                    updateField("role", event.target.value as Role)
                  }
                >
                  <option value="customer">Customer</option>
                  <option value="agent">Support Agent</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="register-form-group full-width">
                <label htmlFor="register-password">Password</label>

                <div className="register-password-wrapper">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(event) =>
                      updateField("password", event.target.value)
                    }
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="password-requirements">
                  <span className={checks.length ? "valid" : ""}>
                    {checks.length ? "✓" : "○"} 8 characters
                  </span>
                  <span className={checks.uppercase ? "valid" : ""}>
                    {checks.uppercase ? "✓" : "○"} Uppercase
                  </span>
                  <span className={checks.lowercase ? "valid" : ""}>
                    {checks.lowercase ? "✓" : "○"} Lowercase
                  </span>
                  <span className={checks.number ? "valid" : ""}>
                    {checks.number ? "✓" : "○"} Number
                  </span>
                  <span className={checks.special ? "valid" : ""}>
                    {checks.special ? "✓" : "○"} Special character
                  </span>
                </div>
              </div>

              <div className="register-form-group full-width">
                <label htmlFor="register-confirm-password">
                  Confirm password
                </label>

                <div className="register-password-wrapper">
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Enter the password again"
                    value={form.confirmPassword}
                    onChange={(event) =>
                      updateField("confirmPassword", event.target.value)
                    }
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {form.confirmPassword && (
                  <small
                    className={
                      form.password === form.confirmPassword
                        ? "password-match"
                        : "password-mismatch"
                    }
                  >
                    {form.password === form.confirmPassword
                      ? "Passwords match."
                      : "Passwords do not match."}
                  </small>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="register-submit-button"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="register-login-link">
            <span>Already have an account?</span>
            <Link to="/login">Sign in</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
