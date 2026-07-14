import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { PublicLayout } from "./routes/PublicLayout";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import { PrivateLayout } from "./routes/PrivateLayout";
import Dashboard from "./pages/private/Dashboard";
import { Toaster } from "sonner";
import { AdminLayout } from "./routes/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route index element={<LoginPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* fallback for public area */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Route>

        {/* Private routes */}
        <Route element={<PrivateLayout />}>
          <Route path="app">
            <Route path="dashboard" element={<Dashboard />} />

            {/* default private route */}
            <Route index element={<Navigate to="dashboard" replace />} />

            {/* fallback inside /app */}
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>
        <Route element={<AdminLayout />}>
          <Route path="admin">
            <Route path="dashboard" element={<AdminDashboard />} />

            {/* default private route */}
            <Route index element={<Navigate to="dashboard" replace />} />

            {/* fallback inside /app */}
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <Toaster richColors position="bottom-center" />
    </BrowserRouter>
  );
}

export default App;
