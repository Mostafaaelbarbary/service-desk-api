import { Routes, Route } from "react-router-dom";

import HomePage from "./page/HomePage";
import LoginPage from "./page/LoginPage";
import RegisterPage from "./page/RegisterPage";
import DashboardPage from "./page/DashboardPage";
import CreateTicketPage from "./page/CreateTicketPage";
import TicketDetailsPage from "./page/TicketDetailsPage";
import ProfilePage from "./page/ProfilePage";
import TicketsPage from "./page/TicketsPage";
import AgentDashboardPage from "./page/AgentDashboardpage";
import AdminDashboardPage from "./page/AdminDashboardPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/agent/dashboard" element={<AgentDashboardPage />} />
      <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

      <Route path="/tickets" element={<TicketsPage />} />
      <Route path="/tickets/create" element={<CreateTicketPage />} />
      <Route path="/tickets/:id" element={<TicketDetailsPage />} />

      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  );
}

export default App;