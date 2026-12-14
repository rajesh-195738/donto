import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Dashboard as DashboardIcon,
  Business as BusinessIcon,
  PeopleAlt as PeopleIcon,
  Work as WorkIcon,
  BarChart as BarChartIcon,
  Message as MessageIcon,
  Feedback as FeedbackIcon,
  Image as ImageIcon,
  Description as DescriptionIcon,
  Article as ArticleIcon,
  Backup as BackupIcon,
  AccountCircle as AccountCircleIcon,
  Logout as LogoutIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import Swal from "sweetalert2";
import { signOut } from "aws-amplify/auth";
import AdminProfileDialog from "../../pages/admin/main/AdminProfileDialog";
import "./AdminSidebar.scss";

interface AdminSidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const menuGroups = [
  {
    title: "MAIN MENU",
    items: [
      { label: "Dashboard", path: "dashboard", icon: DashboardIcon },
      { label: "Clinics", path: "/Clinics", icon: BusinessIcon },
      { label: "Doctors", path: "/AdminDoctors", icon: PeopleIcon },
      { label: "Vendors", path: "/Vendors", icon: BusinessIcon },
      { label: "Careers", path: "/AdminCareer", icon: WorkIcon },
      { label: "Analytics", path: "/AdminCharts", icon: BarChartIcon },
    ],
  },
  {
    title: "COMMUNICATION",
    items: [
      { label: "Contact Messages", path: "/ContactMessages", icon: MessageIcon },
      { label: "Feedback", path: "/AdminFeedback", icon: FeedbackIcon },
      { label: "Banner Management", path: "/AdminBannerAdd", icon: ImageIcon },
      {
        label: "Terms & Conditions",
        path: "/AdminTermsCondition",
        icon: DescriptionIcon,
      },
    ],
  },
  {
    title: "SYSTEM MANAGEMENT",
    items: [
      { label: "System Logs", path: "/AdminLogs", icon: ArticleIcon },
      { label: "Backup & Restore", path: "/AdminBackUp", icon: BackupIcon },
    ],
  },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  mobileOpen,
  onClose,
}) => {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const dashboardPath = `/AdminDashboard/${
    localStorage.getItem("userId") || ""
  }`;

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to logout from the Donto Admin Portal?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      focusCancel: true,
    });

    if (!result.isConfirmed) return;

    try {
      await signOut();
      localStorage.removeItem("userType");
      localStorage.removeItem("userId");
      localStorage.removeItem("userName");
      localStorage.removeItem("email");
      localStorage.removeItem("phone");
      onClose();
      navigate("/adminLogin");
    } catch (error) {
      console.error("Admin logout failed:", error);
      Swal.fire({
        title: "Logout Failed",
        text: "Unable to logout. Please try again.",
        icon: "error",
        confirmButtonColor: "#2563eb",
      });
    }
  };

  return (
    <>
      <div
        className={`admin-sidebar-backdrop ${mobileOpen ? "show" : ""}`}
        onClick={onClose}
      />

      <aside className={`admin-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="admin-sidebar-brand">
          <div className="admin-brand-icon">
            <DashboardIcon />
          </div>

          <div className="admin-brand-text">
            <h2>DONTO</h2>
            <span>ADMIN PORTAL</span>
          </div>

          <button className="admin-mobile-close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>

        <div className="admin-sidebar-menu">
          {menuGroups.map((group) => (
            <div className="admin-menu-group" key={group.title}>
              <p className="admin-menu-heading">{group.title}</p>

              {group.items.map((item) => {
                const Icon = item.icon;
                const to =
                  item.path === "dashboard" ? dashboardPath : item.path;

                return (
                  <NavLink
                    key={item.label}
                    to={to}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      `admin-menu-item ${isActive ? "active" : ""}`
                    }
                  >
                    <Icon className="admin-menu-icon" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        <div className="admin-sidebar-bottom">
          <button
            className="admin-menu-item"
            onClick={() => setProfileOpen(true)}
          >
            <AccountCircleIcon className="admin-menu-icon" />
            <span>My Profile</span>
          </button>

          <button
            className="admin-menu-item admin-logout"
            onClick={handleLogout}
          >
            <LogoutIcon className="admin-menu-icon" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <AdminProfileDialog
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
    </>
  );
};

export default AdminSidebar;
