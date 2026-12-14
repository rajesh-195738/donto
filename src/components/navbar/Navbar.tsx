import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  MenuList,
  Divider,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import TopMenu from "../doctorMenu/Menu";   
import MenuIcons from "../menu/Menu"; // adjust path if needed
import AdminTopNavMenu from "../adminMenu/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import CloseIcon from "@mui/icons-material/Close";
import SettingsIcon from "@mui/icons-material/Settings";
import AccountBoxIcon from "@mui/icons-material/AccountBox";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { signOut } from "aws-amplify/auth";


import DoctorsList from "../../pages/clinic/main/DoctorsList";
import TotalRequests from "../../pages/clinic/main/TotalRequests";
import RecentActivity from "../../pages/doctor/main/RecentActivity";
import Search from "../../pages/home/webpage/Search";
import DoctorNotifications from "../../pages/doctor/main/DoctorNotificationsPage";
import ClinicNotificationsPage from "../../pages/clinic/main/ClinicNotificationsPage";
import DoctorSettings from "../../pages/doctor/maintainance/DoctorSettings.js";

import { generateClient } from "@aws-amplify/api";
import * as queries from "../../graphql/queries.js";
import { GraphQLResult } from "@aws-amplify/api";


const Navbar = () => {
  const client = generateClient();
  const [userName, setUserName] = useState("");
  const [userType, setUserType] = useState<string | null>("");
  const [, setAdminName] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notificationCount, setNotificationCount] = useState(0);

  const [openDialog, setOpenDialog] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const [dialogContent, setDialogContent] = useState<
  | "profile"
  | "recentActivity"
  | "doctors"
  | "totalRequests"
  | "search"
  | "notifications"
  | "settings"
  | null
>(null);

const handleDialogClose = () => {
  setOpenDialog(false);
  setDialogContent(null);
  fetchNotificationCount(); // 🔁 refresh badge
};
const fetchNotificationCount = async () => {
  try {
    const doctorId = localStorage.getItem("authUserId");
    if (!doctorId) return;

     const res = (await client.graphql({
      query: queries.listDoctorNotifications,
      authMode: "userPool",
    })) as GraphQLResult<any>;

    const items =
      res.data?.listDoctorNotifications?.items || [];

    // count only this doctor's notifications
    const count = items.filter(
      (n: any) => n.doctor_id === doctorId
    ).length;

    setNotificationCount(count);
  } catch (err) {
    console.error("Notification count error", err);
  }
};

const fetchNotificationsByRole = async () => {
  try {
    if (userType === "doctor") {
      const doctorId = localStorage.getItem("authUserId");
      if (!doctorId) return;

      const res: any = await client.graphql({
        query: queries.listDoctorNotifications,
        authMode: "userPool",
      });

      const items = res.data?.listDoctorNotifications?.items || [];

      setNotificationCount(
        items.filter((n: any) => n.doctor_id === doctorId).length
      );
    }

    if (userType === "clinic") {
      const clinicId = localStorage.getItem("clinicId");
      if (!clinicId) return;

      const res: any = await client.graphql({
        query: queries.notificationsByClinic,
        variables: { clinic_id: clinicId },
        authMode: "userPool",
      });

      setNotificationCount(
        res.data?.notificationsByClinic?.items?.length || 0
      );
    }
  } catch (err) {
    console.error("Notification fetch error", err);
  }
};

useEffect(() => {
  if (!userType) return;

  // initial fetch
  fetchNotificationsByRole();

  const interval = setInterval(
    fetchNotificationsByRole,
    5 * 60 * 1000 // 5 minutes
  );

  return () => clearInterval(interval);
}, [userType]);

  const navigate = useNavigate();

  useEffect(() => {
    setUserName(localStorage.getItem("userName") || "");
    setUserType(localStorage.getItem("userType"));
    setAdminName(localStorage.getItem("adminName") || "");
  }, []);

  const handleLogout = async () => {
    await signOut();
     // 🔐 auth + profile context
  localStorage.removeItem("authUserId");
  localStorage.removeItem("profileDoctorId");
  localStorage.removeItem("clinicId");

  // UI / role context
  localStorage.removeItem("userType");
  localStorage.removeItem("userName");
  localStorage.removeItem("adminName");
    navigate("/");
  };
const handleHomeClick = () => {
  const type = localStorage.getItem("userType");

  if (type === "doctor") {
    const doctorId = localStorage.getItem("authUserId");
    if (doctorId) {
      navigate(`/DoctorHomePage/${doctorId}`);
      return;
    }
  }

  if (type === "clinic") {
    const clinicId = localStorage.getItem("clinicId");
    if (clinicId) {
      navigate(`/ClinicHomePage/${clinicId}`);
      return;
    }
  }

  if (type === "admin") {
    const adminId = localStorage.getItem("authUserId");
    if (adminId) {
      navigate(`/AdminDashboard/${adminId}`);
      return;
    }
  }

  navigate("/");
};


  const handleAvatarClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => setAnchorEl(null);

  const openDialogWith = (type: typeof dialogContent) => {
    setDialogContent(type);
    setOpenDialog(true);
    handleMenuClose();
  };

  const activeName = userName || "User";
  const initials = activeName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const avatarUrl = `https://ui-avatars.com/api/?name=${initials}&background=073159&color=fff`;

 const logoSrc =
  userType === "doctor"
    ? "/Donto-Doctor.png"
    : userType === "clinic"
    ? "/Donto-Clinic.png"
    : "/Donto-Admin.png";

  return (
    <>
    
   {/* ===== GLASS NAVBAR ===== */}
<Box
  sx={{
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: 64,
    zIndex: 1200,
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    backgroundColor: "rgba(255,255,255,0.85)",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "center",
    px: 3,
  }}
>
  {/* LEFT: LOGO */}
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
    <img
      src={logoSrc}
      width={40}
      height={40}
      style={{ borderRadius: "50%" }}
    />
 <Box
  onClick={handleHomeClick}
  sx={{
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
  }}
>
  <Typography
    sx={{
      fontSize: "30px",
      fontWeight: 800,
      letterSpacing: "-0.5px",
      color: "#1e3a8a",
    }}
  >
    Donto
  </Typography>

  <Typography
    sx={{
      fontSize: { xs: "22px", sm: "26px", md: "30px" },
      fontWeight: 800,
      letterSpacing: "-0.5px",
      background: "linear-gradient(90deg,#3b82f6,#8b5cf6)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
    }}
  >
    .in
  </Typography>
</Box>


  </Box>
{/* CENTER: MENU (DESKTOP ONLY) */}
<Box
  sx={{
    display: { xs: "none", md: "flex" },
    justifyContent: "center",
    alignItems: "center",
  }}
>
  {userType === "clinic" && <MenuIcons />}
  {userType === "doctor" && <TopMenu />}
  {userType === "admin" && <AdminTopNavMenu />}
</Box>

{/* RIGHT: HAMBURGER (MOBILE) + AVATAR */}
<Box
  sx={{
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 1,
  }}
>
  {/* MOBILE ONLY MENU */}
  <Box sx={{ display: { xs: "block", md: "none" } }}>
    {userType === "clinic" && <MenuIcons />}
    {userType === "doctor" && <TopMenu />}
    {userType === "admin" && <AdminTopNavMenu />}
  </Box>

  {/* AVATAR */}
  <IconButton onClick={handleAvatarClick}>
    <img
      src={avatarUrl}
      width={40}
      height={40}
      style={{
        borderRadius: "50%",
        border: "2px solid rgba(59,130,246,0.25)",
      }}
    />
  </IconButton>
</Box>

</Box>



      {/* ===== GLASS MENU ===== */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        PaperProps={{
          sx: {
            mt: 1,
            minWidth: 230,
            borderRadius: "14px",
            backdropFilter: "blur(14px)",
            backgroundColor: "rgba(255,255,255,0.9)",
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
          },
        }}
      >
        <MenuList>
          <MenuItem disabled>
            <ListItemText
              primary={activeName || "Guest"}
              primaryTypographyProps={{ fontWeight: 600 }}
            />
          </MenuItem>

          <Divider />

         <MenuItem
  onClick={() => {
    handleMenuClose();

    if (userType === "doctor") {
      localStorage.removeItem("profileDoctorId");
      navigate("/doctorprofile");
      return;
    }

    if (userType === "clinic") {
      navigate("/clinicprofile");
      return;
    }

    if (userType === "admin") {
      navigate("/adminprofile");
      return;
    }
  }}
>
  <ListItemIcon><AccountCircleIcon /></ListItemIcon>
  <ListItemText primary="Profile" />
</MenuItem>
 <MenuItem onClick={() => openDialogWith("search")}>
  <ListItemIcon><SearchIcon /></ListItemIcon>
  <ListItemText primary="Search" />
</MenuItem>
          {userType === "clinic" && (
          <MenuItem onClick={() => openDialogWith("totalRequests")}>
            <ListItemIcon><AccountBoxIcon /></ListItemIcon>
            <ListItemText primary="Total Requests" />
          </MenuItem>
        )}
        {userType === "doctor" && (
            <MenuItem onClick={() => openDialogWith("recentActivity")}>
              <ListItemIcon><AccountBoxIcon /></ListItemIcon>
              <ListItemText primary="Recent Activity" />
            </MenuItem>
          )}
          <Divider />

         <MenuItem onClick={() => openDialogWith("notifications")}>
  <ListItemIcon><NotificationsIcon /></ListItemIcon>
  <ListItemText primary="Notifications" />
  {notificationCount > 0 && (
    <Box
      sx={{
        ml: "auto",
        bgcolor: "red",
        color: "#fff",
        px: 1,
        borderRadius: 10,
      }}
    >
      {notificationCount}
    </Box>
  )}
</MenuItem>


          <MenuItem onClick={() => openDialogWith("settings")}>
            <ListItemIcon><SettingsIcon /></ListItemIcon>
            <ListItemText primary="Settings" />
          </MenuItem>

          <Divider />

          <MenuItem onClick={() => {setConfirmLogout(true); handleMenuClose();}}>
            <ListItemIcon>
              <LogoutIcon sx={{ color: "#ef4444" }} />
            </ListItemIcon>
            <ListItemText
              primary="Logout"
              primaryTypographyProps={{ color: "#ef4444", fontWeight: 600 }}
            />
          </MenuItem>
        </MenuList>
      </Menu>

      {/* ===== DIALOG ===== */}
     <Dialog
  open={openDialog}
  onClose={handleDialogClose}
  maxWidth="md"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: "16px",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      backgroundColor: "rgba(255,255,255,0.92)",
      border: "1px solid rgba(0,0,0,0.08)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
      overflow: "hidden",
    },
  }}
>
  {/* ===== GLASS HEADER ===== */}
  <DialogTitle
    sx={{
      px: 3,
      py: 2,
      fontWeight: 700,
      fontSize: "1rem",
      color: "#1e293b",
      borderBottom: "1px solid rgba(0,0,0,0.06)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: "rgba(255,255,255,0.75)",
      backdropFilter: "blur(12px)",
    }}
  >
    {dialogContent === "profile"
      ? `${userType ? userType.charAt(0).toUpperCase() + userType.slice(1) : ""} Profile`
      : dialogContent === "search"
  ? "Global Search"
      : dialogContent === "doctors"
      ? "Doctors"
      : dialogContent === "totalRequests"
      ? "Total Requests"
      : dialogContent === "recentActivity"
      ? "Recent Activity"
      : dialogContent === "settings"
      ? "Settings"
      : ""}

    <IconButton
      onClick={handleDialogClose}
      sx={{
        width: 36,
        height: 36,
        borderRadius: "10px",
        backgroundColor: "rgba(59,130,246,0.08)",
        border: "1px solid rgba(59,130,246,0.15)",
        color: "#1e3a8a",
        "&:hover": {
          backgroundColor: "rgba(59,130,246,0.15)",
        },
      }}
    >
      <CloseIcon />
    </IconButton>
  </DialogTitle>

  {/* ===== GLASS CONTENT ===== */}
  <DialogContent
    sx={{
      p: 5,
      backgroundColor: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(10px)",
      justifyContent: "center", // 👈 KEY
    }}
  >
   {dialogContent === "notifications" ? (
  userType === "doctor" ? (
    <DoctorNotifications />
  ) : userType === "clinic" ? (
    <ClinicNotificationsPage />
  ) : null
) : dialogContent === "search" ? (
 
    <Search />
 
) :
    dialogContent === "doctors" ? (
      <DoctorsList />
    ) : dialogContent === "totalRequests" ? (
      <TotalRequests />
    ) : dialogContent === "recentActivity" ? (

      <Box
      sx={{
        minWidth: 580,
        maxWidth: 820,
        marginTop: 2,
      }}
    >
      <RecentActivity />
    </Box>
    ) : dialogContent === "settings" ? (
  <DoctorSettings hasError={true} />
) : null}
  </DialogContent>
</Dialog>
<Dialog
  open={confirmLogout}
  onClose={() => setConfirmLogout(false)}
  maxWidth="xs"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: "16px",
      backdropFilter: "blur(16px)",
      backgroundColor: "rgba(255,255,255,0.92)",
      border: "1px solid rgba(0,0,0,0.08)",
    },
  }}
>
  <DialogTitle
    sx={{
      fontWeight: 700,
      textAlign: "center",
      color: "#1e293b",
    }}
  >
    Confirm Logout
  </DialogTitle>

  <DialogContent sx={{ textAlign: "center", py: 2 }}>
    <Typography sx={{ color: "#475569" }}>
      Are you sure you want to logout?
    </Typography>

    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        gap: 2,
        mt: 3,
      }}
    >
      <IconButton
        onClick={() => setConfirmLogout(false)}
        sx={{
          px: 3,
          borderRadius: "10px",
          border: "1px solid rgba(0,0,0,0.15)",
        }}
      >
        Cancel
      </IconButton>

      <IconButton
        onClick={async () => {
          setConfirmLogout(false);
          await handleLogout();
        }}
        sx={{
          px: 3,
          borderRadius: "10px",
          backgroundColor: "#ef4444",
          color: "#fff",
          "&:hover": {
            backgroundColor: "#dc2626",
          },
        }}
      >
        Logout
      </IconButton>
    </Box>
  </DialogContent>
</Dialog>

    </>
  );
};

export default Navbar;
