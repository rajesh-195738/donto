
import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  Menu as MenuIcon,
} from "@mui/icons-material";

import AdminSidebar from "./AdminSidebar";
import "./AdminSidebar.scss";
import { CssBaseline } from "@mui/material";
const AdminLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const pageTitles: Record<string, string> = {
    "/Clinics": "Clinics",
    "/AdminDoctors": "Doctors",
    "/Vendors": "Vendors",
    "/AdminCareer": "Careers",
    "/AdminCharts": "Analytics",
    "/ContactMessages": "Contact Messages",
    "/AdminFeedback": "Feedback",
    "/AdminBannerAdd": "Banner Management",
    "/AdminTermsCondition": "Terms & Conditions",
    "/AdminLogs": "System Logs",
    "/AdminBackUp": "Backup & Restore",
    "/AdminSettings": "Settings",
    "/AdminProfile": "My Profile",
  };

  const pageTitle =
    location.pathname.startsWith("/AdminDashboard")
      ? "Dashboard"
      : pageTitles[location.pathname] || "Admin Portal";

  return (
  <>
    <CssBaseline />

    <div className="admin-layout">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="admin-main">
        <header className="admin-header">
          <button
            className="admin-mobile-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
          >
            <MenuIcon />
          </button>

          <h1>{pageTitle}</h1>

          <span className="admin-header-label">
            DONTO ADMIN
          </span>
        </header>

        <section className="admin-content">
          <Outlet />
        </section>
      </main>
    </div>
  </>
);
};

export default AdminLayout;
