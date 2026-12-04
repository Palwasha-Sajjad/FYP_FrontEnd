
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Home from "./publicPages/Home";
import ClientHome from "./publicPages/ClientHome";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Alerts from "./pages/Alerts";
import Logs from "./pages/Logs";
import ThreatIntel from "./pages/ThreatIntel";
import Actions from "./pages/Actions";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Users from "./pages/Users";
import useAuth from "./useAuth";
import { ROLE } from "./auth";
import SocWorkspace from "./pages/SocWorkspace";
import "./soc-theme.css";
import {SocThemeProvider,useSocTheme} from "./SocTheme";

function AppLayout({ children }) {
  const {theme}=useSocTheme();
  return (
    <div className="app-layout" data-soc-theme={theme}>
      <Sidebar />
      <div className="main-content">
        <Navbar />
        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, currentUser } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser?.role)) {
        return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <SocThemeProvider><BrowserRouter>
      <Routes>
        <Route path="/" element={<ClientHome />} />
        <Route path="/legacy-home" element={<Home />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/alerts"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Alerts />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/logs"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Logs />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/threat-intel"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <ThreatIntel />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/actions"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Actions />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Reports />
              </AppLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Settings />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={[ROLE.ADMIN, ROLE.ANALYST]}>
              <AppLayout>
                <Users />
              </AppLayout>
            </ProtectedRoute>
          }
        />

        {["incidents","anomalies","risk","endpoints","audit","system-health"].map(module => <Route key={module} path={"/"+module} element={<ProtectedRoute allowedRoles={[ROLE.ADMIN,ROLE.ANALYST]}><AppLayout><SocWorkspace key={module} module={module}/></AppLayout></ProtectedRoute>} />)}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <style>{`
        * { box-sizing: border-box; }
        body:not(.homepage-active) {
          margin: 0;
          background: #05070d;
          color: #dbe7ff;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          font-size: 13px;
          line-height: 1.45;
        }
        .app-layout,
        .app-layout * {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }

        .app-layout h1,
        .app-layout h2,
        .app-layout h3,
        .app-layout h4,
        .app-layout h5,
        .app-layout h6 {
          letter-spacing: -0.2px;
        }

        .app-layout h1 { font-size: 22px !important; font-weight: 800; }
        .app-layout h2 { font-size: 22px !important; font-weight: 700; }
        .app-layout h3 { font-size: 18px !important; font-weight: 700; }

        .app-layout p,
        .app-layout li,
        .app-layout td,
        .app-layout th,
        .app-layout span,
        .app-layout a {
          font-size: 12px;
        }

        .app-layout label,
        .app-layout .label,
        .app-layout small,
        .app-layout .caption {
          font-size: 11px;
        }

        .app-layout button,
        .app-layout input,
        .app-layout select,
        .app-layout textarea {
          font-family: 'Fira Code', monospace;
          font-size: 13px;
        }

        .app-layout code,
        .app-layout pre,
        .app-layout .mono {
          font-family: 'Fira Code', monospace;
        }
        .app-layout { display: flex; min-height: 100vh; }
        .main-content { flex: 1; min-width: 0; }
        .page-content { padding: 20px; }
      `}</style>
    </BrowserRouter></SocThemeProvider>
  );
}

export default App;