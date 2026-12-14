
import { useEffect } from "react";
import { initializeGTM } from "./analytics/gtm";
import GTMRouteTracker from "./analytics/GTMRouteTracker";

import "./styles/global.scss";
import { createBrowserRouter, RouterProvider, Outlet,useLocation, } from "react-router-dom";
import RequireAuth from "./auth/RequireAuth";
import { DoctorNotificationProvider } from "./context/DoctorNotificationProvider";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import DashboardFooter from "./components/footer/DashboardFooter";
import AppBarComponent from "./components/appBar/AppBarComponent";
import ErrorBoundary from "./components/ErrorBoundary";

// Home
import Home from "./pages/home/webpage/MainPage";
import Contact from "./pages/home/contact/Contact";
import Clients from "./pages/home/clients/Clients";
import Career from "./pages/home/career/Career";
import About from "./pages/home/about/About";
import PrivacyPolicy from "./pages/home/privacy/PrivacyPolicy";
import TermsAndConditions from "./pages/home/terms_conditions/TermsAndConditions";
import Banner from "./pages/home/webpage/Banner.js";
import DentalNews from "./pages/home/webpage/DentalNews.js";
import DeleteAccount from "./pages/home/privacy/DeleteAccount";

// Login
import Login from "./pages/login/Login";
import AdminLogin from "./pages/login/AdminLogin";

// Signup
import Signup from "./pages/signUp/Signup";
import VerifyEmail from "./pages/signUp/VerifyEmail";
import AdminReg from "./pages/signUp/AdminRegistrationPage";

// Doctor
import Feedback from "./pages/doctor/main/Feedback.js";
import DoctorNewRequest from "./pages/doctor/list/DoctorNewRequest";
import DoctorFinishRequest from "./pages/doctor/list/DoctorFinishRequest";
import DoctorPendingRequest from "./pages/doctor/list/DoctorPendingRequest";
import DoctorDeclinedRequest from "./pages/doctor/list/DoctorDeclinedRequest";
import CaseBook from "./pages/doctor/list/BestDentistryProjects.js";
import DoctorHomePage from "./pages/doctor/Landing/DoctorHomePage.js";
import DoctorDashboard from "./pages/doctor/main/DoctorDashboard";
import DoctorProfile from "./pages/doctor/main/DoctorProfile";
import DoctorProfileLayout from "./pages/doctor/main/DoctorProfileLayout";
import DoctorBackUp from "./pages/doctor/maintainance/DoctorBackUp";
import DoctorSettings from "./pages/doctor/maintainance/DoctorSettings";
import DoctorJobListing from "./pages/doctor/Landing/DoctorJobListing.js";
import DoctorNotifications from "./pages/doctor/main/DoctorNotificationsPage.js";

// Clinic
import ClinicNewRequest from "./pages/clinic/list/ClinicNewRequest";
import ClinicFinishRequest from "./pages/clinic/list/ClinicFinishRequest";
import ClinicPendingRequest from "./pages/clinic/list/ClinicPendingRequest";
import ClinicDeclinedRequest from "./pages/clinic/list/ClinicDeclinedRequest";
import Patients from "./pages/clinic/list/patientsProfile";
import ClinicHomePage from "./pages/clinic/Landing/ClinicHomePage.js";
import ClinicDashboard from "./pages/clinic/main/ClinicDashboard";
import DoctorList from "./pages/clinic/main/DoctorsList";
import ClinicProfile from "./pages/clinic/main/ClinicProfile";
import ClinicBackUp from "./pages/clinic/maintainance/ClinicBackUp";
import ClinicSettings from "./pages/clinic/maintainance/ClinicSettings";
import ClinicCharts from "./pages/clinic/analytics/ClinicCharts";
import ClinicLogs from "./pages/clinic/analytics/ClinicLogs";
import ClinicJobScreen from "./pages/clinic/Landing/ClinicJobListing.js";
import ClinicRequestSubscriptionProvider from "./context/ClinicRequestSubscriptionProvider.js";
import PaymentPage from "./pages/clinic/main/PaymentPage.js";

// Public Doctor
import PublicDoctorPage from "./pages/PublicDoctorPage.js";

// Admin
import AdminLayout from "./components/Admin/AdminLayout";
import AdminCareer from "./pages/admin/list/AdminCareer";
import Clinics from "./pages/admin/list/Clinics";
import Doctors from "./pages/admin/list/Doctors";
import Vendors from "./pages/admin/list/Vendors";
import DoctorDetails from "./pages/admin/list/DoctorDetails";
import ClinicDetails from "./pages/admin/list/ClinicDetails";
import AdminDashboard from "./pages/admin/main/AdminDashboard";
import AdminBackUp from "./pages/admin/maintainance/AdminBackUp";
import AdminCharts from "./pages/admin/analytics/AdminCharts";
import AdminLogs from "./pages/admin/analytics/AdminLogs";
import ContactMessages from "./pages/admin/maintainance/ContactMessages";
import FeedBackPage from "./pages/admin/maintainance/FeedbackPage.js";
import AdminTermsCondition from "./pages/admin/maintainance/AdminTermsCondition.js";
import AdminBannerAdd from "./pages/admin/maintainance/AdminBannerAdd.js";

// React Query
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";

// AWS Amplify
import { Amplify } from "aws-amplify";
import awsExports from "./aws-exports";

Amplify.configure(awsExports);

const queryClient = new QueryClient();

function App() {

  // Clinic Layout
  const Clinic = () => (
    <div className="main">
      <div className="app">
        <Navbar />
      </div>
      <div className="container">
        <div className="contentContainer">
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </QueryClientProvider>
        </div>
      </div>
      <DashboardFooter />
    </div>
  );
  
const GTM_ALLOWED_PATHS = [
  "/",
  "/contact",
  "/career",
  "/about",
  "/clients",
  "/privacy-policy",
  "/delete-account",
  "/terms-conditions",
  "/banner",
  "/dental-news",
];

const MainpageData = () => {
  const location = useLocation();

  useEffect(() => {
    if (GTM_ALLOWED_PATHS.includes(location.pathname)) {
      initializeGTM();
    }
  }, [location.pathname]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        minHeight: "100vh",
      }}
    >
      <AppBarComponent />

      <GTMRouteTracker />

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          paddingBottom: "80px",
        }}
      >
        <QueryClientProvider client={queryClient}>
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </QueryClientProvider>
      </div>

      <Footer />
    </div>
  );
};


  // Doctor Layout
  const Doctor = () => (
    <div className="main">
      <Navbar />
      <div className="container">
        <div className="contentContainer">
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <Outlet />
            </ErrorBoundary>
          </QueryClientProvider>
        </div>
      </div>
      <DashboardFooter />
    </div>
  );
// Admin Layout
const Admin = () => (
  <QueryClientProvider client={queryClient}>
    <ErrorBoundary>
      <AdminLayout />
    </ErrorBoundary>
  </QueryClientProvider>
);

  const router = createBrowserRouter([

    // ================= CLINIC ROUTES =================
    {
      element: (
        <RequireAuth allowedGroups={["Clinic"]}>
          <ClinicRequestSubscriptionProvider>
            <Clinic />
          </ClinicRequestSubscriptionProvider>
        </RequireAuth>
      ),
      children: [
        { path: "/ClinicDashboard", element: <ClinicDashboard /> },
        { path: "/ClinicHomePage/:id", element: <ClinicHomePage /> },
        { path: "/ClinicNewRequest", element: <ClinicNewRequest /> },
        { path: "/ClinicFinishRequest", element: <ClinicFinishRequest /> },
        { path: "/ClinicPendingRequest", element: <ClinicPendingRequest /> },
        { path: "/ClinicDeclinedRequest", element: <ClinicDeclinedRequest /> },
        { path: "/ClinicSettings", element: <ClinicSettings hasError={true} /> },
        { path: "/ClinicBackUp", element: <ClinicBackUp /> },
        { path: "/ClinicCharts", element: <ClinicCharts hasError={true} /> },
        { path: "/ClinicLogs", element: <ClinicLogs hasError={true} /> },
        { path: "/ClinicJobScreen", element: <ClinicJobScreen /> },
        { path: "/Patients", element: <Patients /> },

        // Clinic doctor list
        { path: "/ClinicDoctors", element: <DoctorList /> },

        { path: "/PublicDoctorPage", element: <PublicDoctorPage /> },
        { path: "/Feedback", element: <Feedback /> },
        { path: "/ClinicProjects", element: <CaseBook /> },
        { path: "/payment", element: <PaymentPage /> },
      ],
    },

    // ================= PUBLIC ROUTES =================
    {
      element: <MainpageData />,
      children: [
        { path: "/", element: <Home /> },
        { path: "/contact", element: <Contact /> },
        { path: "/career", element: <Career /> },
        { path: "/about", element: <About /> },
        { path: "/clients", element: <Clients /> },
        { path: "/privacy-policy", element: <PrivacyPolicy /> },
        { path: "/delete-account", element: <DeleteAccount /> },
        { path: "/terms-conditions", element: <TermsAndConditions /> },
        { path: "/banner", element: <Banner /> },
        { path: "/dental-news", element: <DentalNews /> },

        // Login & Signup
        { path: "/login", element: <Login /> },
        { path: "/adminLogin", element: <AdminLogin /> },
        { path: "/signup", element: <Signup /> },
        { path: "/adminReg", element: <AdminReg /> },
        { path: "/verify-email", element: <VerifyEmail /> },
      ],
    },

    // ================= DOCTOR PROFILE =================
    {
      element: (
        <RequireAuth allowedGroups={["Doctor"]}>
          <DoctorProfileLayout />
        </RequireAuth>
      ),
      children: [
        { path: "/DoctorProfile", element: <DoctorProfile /> },
      ],
    },

    // ================= CLINIC PROFILE =================
    {
      element: (
        <RequireAuth allowedGroups={["Clinic"]}>
          <DoctorProfileLayout />
        </RequireAuth>
      ),
      children: [
        { path: "/ClinicProfile", element: <ClinicProfile /> },
      ],
    },

    // ================= DOCTOR ROUTES =================
    {
      element: (
        <RequireAuth allowedGroups={["Doctor"]}>
          <DoctorNotificationProvider>
            <Doctor />
          </DoctorNotificationProvider>
        </RequireAuth>
      ),
      children: [
        { path: "/DoctorNewRequest", element: <DoctorNewRequest /> },
        { path: "/DoctorFinishRequest", element: <DoctorFinishRequest /> },
        { path: "/DoctorPendingRequest", element: <DoctorPendingRequest /> },
        { path: "/DoctorDeclinedRequest", element: <DoctorDeclinedRequest /> },
        { path: "/DoctorDashboard", element: <DoctorDashboard /> },
        { path: "/DoctorHomePage/:id", element: <DoctorHomePage /> },
        { path: "/DoctorBackUp", element: <DoctorBackUp /> },
        { path: "/DoctorSettings", element: <DoctorSettings hasError={true} /> },
        { path: "/DoctorJobListing", element: <DoctorJobListing /> },
        { path: "/DoctorProjects", element: <CaseBook /> },
        { path: "/PublicDoctorPage", element: <PublicDoctorPage /> },
        { path: "/Feedback", element: <Feedback /> },
        { path: "/DoctorNotifications", element: <DoctorNotifications /> },
      ],
    },

    // ================= ADMIN ROUTES =================
    {
      element: (
        <RequireAuth allowedGroups={["Admin"]}>
          <Admin />
        </RequireAuth>
      ),
      children: [
        { path: "/AdminCareer", element: <AdminCareer /> },
        { path: "/Clinics", element: <Clinics /> },
        { path: "/clinic/:id", element: <ClinicDetails /> },

        // Admin doctor list
        { path: "/AdminDoctors", element: <Doctors /> },

        { path: "/doctordetails/:doctorId", element: <DoctorDetails /> },
        { path: "/Vendors", element: <Vendors /> },
        { path: "/AdminDashboard/:id", element: <AdminDashboard /> },
        { path: "/AdminBackUp", element: <AdminBackUp /> },
        { path: "/AdminCharts", element: <AdminCharts /> },
        { path: "/AdminLogs", element: <AdminLogs /> },
        { path: "/ContactMessages", element: <ContactMessages /> },
        { path: "/AdminFeedback", element: <FeedBackPage /> },
        { path: "/AdminTermsCondition", element: <AdminTermsCondition /> },
        { path: "/AdminBannerAdd", element: <AdminBannerAdd /> },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
