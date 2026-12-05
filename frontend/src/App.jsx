import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import CaseDetailsPage from "./pages/CaseDetailsPage.jsx";
import CreateCasePage from "./pages/CreateCasePage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import PolicyDocumentsPage from "./pages/PolicyDocumentsPage.jsx";
import PriorAuthPage from "./pages/PriorAuthPage.jsx";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage.jsx";
import AdminCasesPage from "./pages/admin/AdminCasesPage.jsx";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import AdminSettingsPage from "./pages/admin/AdminSettingsPage.jsx";
import AdminStaffPage from "./pages/admin/AdminStaffPage.jsx";
import CustomerCaseDetailsPage from "./pages/customer/CustomerCaseDetailsPage.jsx";
import CustomerCasesPage from "./pages/customer/CustomerCasesPage.jsx";
import CustomerDashboardPage from "./pages/customer/CustomerDashboardPage.jsx";
import CustomerProfilePage from "./pages/customer/CustomerProfilePage.jsx";
import CustomerSubmitCasePage from "./pages/customer/CustomerSubmitCasePage.jsx";
import StaffCasesPage from "./pages/staff/StaffCasesPage.jsx";
import StaffDashboardPage from "./pages/staff/StaffDashboardPage.jsx";
import { getStoredUser, getToken } from "./services/api.js";
import { getPortalBasePath, getUserRole, ROLES } from "./utils/roles.js";
import { applyTheme, getInitialTheme } from "./utils/theme.js";

function RoleRoute({ role, allowedRole, fallbackPath, children }) {
  if (role !== allowedRole) {
    return <Navigate to={fallbackPath} replace />;
  }
  return children;
}

function LegacyDetailRedirect({ role, section }) {
  const { id } = useParams();
  const base = getPortalBasePath(role);
  if (role === ROLES.CUSTOMER) {
    return <Navigate to={section === "cases" ? `/customer/cases/${id}` : "/customer"} replace />;
  }
  return <Navigate to={`${base}/${section}/${id}`} replace />;
}

export default function App() {
  const [user, setUser] = useState(() => (getToken() ? getStoredUser() : null));

  useEffect(() => {
    applyTheme(getInitialTheme());
  }, []);

  if (!user) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage onLogin={setUser} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  const role = getUserRole(user);
  const homePath = getPortalBasePath(role);

  return (
    <Layout user={user} onLogout={() => setUser(null)}>
      <Routes>
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<Navigate to={homePath} replace />} />
        <Route path="/" element={<Navigate to={homePath} replace />} />

        {/* Legacy paths redirected cleanly into the user's portal */}
        <Route path="/cases" element={<Navigate to={`${homePath}/cases`} replace />} />
        <Route
          path="/cases/new"
          element={<Navigate to={role === ROLES.CUSTOMER ? "/customer/submit" : `${homePath}/cases/new`} replace />}
        />
        <Route path="/cases/:id" element={<LegacyDetailRedirect role={role} section="cases" />} />
        <Route
          path="/pa"
          element={<Navigate to={role === ROLES.CUSTOMER ? "/customer" : `${homePath}/pa`} replace />}
        />
        <Route path="/pa/:id" element={<LegacyDetailRedirect role={role} section="pa" />} />
        <Route
          path="/policies"
          element={<Navigate to={role === ROLES.CUSTOMER ? "/customer" : `${homePath}/policies`} replace />}
        />

        {/* Admin Portal */}
        <Route
          path="/admin"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <AdminDashboardPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/cases"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <AdminCasesPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/cases/new"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <CreateCasePage portalBase="/admin" />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/cases/:id"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <CaseDetailsPage portalBase="/admin" canDelete />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/pa"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <PriorAuthPage portalBase="/admin" />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/pa/:id"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <PriorAuthPage portalBase="/admin" />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/policies"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <PolicyDocumentsPage canUpload />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/staff"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <AdminStaffPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <AdminAnalyticsPage />
            </RoleRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <RoleRoute role={role} allowedRole={ROLES.ADMIN} fallbackPath={homePath}>
              <AdminSettingsPage />
            </RoleRoute>
          }
        />

        {/* Staff Portal */}
        <Route
          path="/staff"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <StaffDashboardPage user={user} />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/cases"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <StaffCasesPage />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/cases/new"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <CreateCasePage portalBase="/staff" />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/cases/:id"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <CaseDetailsPage portalBase="/staff" canDelete={false} />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/pa"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <PriorAuthPage portalBase="/staff" />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/pa/:id"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <PriorAuthPage portalBase="/staff" />
            </RoleRoute>
          }
        />
        <Route
          path="/staff/policies"
          element={
            <RoleRoute role={role} allowedRole={ROLES.STAFF} fallbackPath={homePath}>
              <PolicyDocumentsPage canUpload={false} />
            </RoleRoute>
          }
        />

        {/* Customer / Patient Portal */}
        <Route
          path="/customer"
          element={
            <RoleRoute role={role} allowedRole={ROLES.CUSTOMER} fallbackPath={homePath}>
              <CustomerDashboardPage user={user} />
            </RoleRoute>
          }
        />
        <Route
          path="/customer/submit"
          element={
            <RoleRoute role={role} allowedRole={ROLES.CUSTOMER} fallbackPath={homePath}>
              <CustomerSubmitCasePage />
            </RoleRoute>
          }
        />
        <Route
          path="/customer/cases"
          element={
            <RoleRoute role={role} allowedRole={ROLES.CUSTOMER} fallbackPath={homePath}>
              <CustomerCasesPage />
            </RoleRoute>
          }
        />
        <Route
          path="/customer/cases/:id"
          element={
            <RoleRoute role={role} allowedRole={ROLES.CUSTOMER} fallbackPath={homePath}>
              <CustomerCaseDetailsPage />
            </RoleRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <RoleRoute role={role} allowedRole={ROLES.CUSTOMER} fallbackPath={homePath}>
              <CustomerProfilePage />
            </RoleRoute>
          }
        />

        <Route path="*" element={<Navigate to={homePath} replace />} />
      </Routes>
    </Layout>
  );
}
