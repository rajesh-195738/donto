import React, { useEffect, useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Button,
} from "@mui/material";
import { Link } from "react-router-dom";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import LoginIcon from "@mui/icons-material/Login";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import { pushGTMEvent } from "../../analytics/gtm";
const AppBarComponent: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const logoSrc = "/Donto-Clinic.png"; // Path to your logo image
  // Scroll shadow + blur effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: 1200,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        transition: "all 0.3s ease",
        backgroundColor: scrolled
          ? "rgba(255,255,255,0.80)"
          : "rgba(255,255,255,0.95)",
        borderBottom: scrolled
          ? "1px solid rgba(0,0,0,0.08)"
          : "1px solid rgba(0,0,0,0.04)",
        boxShadow: scrolled
          ? "0 8px 24px rgba(0,0,0,0.08)"
          : "none",
        color: "#0f172a",
      }}
    >
      <Toolbar
        sx={{
          height: { xs: 64, sm: 72 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          px: { xs: 2, sm: 3, md: 4 },
        }}
      >
          {/* LOGO (same weight & hierarchy) */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
            }}
          >
             <img
      src={logoSrc}
      width={40}
      height={40}
      alt="Donto Logo"
      style={{ borderRadius: "50%",gap: "8px", marginRight: "8px" }}
    />
            <Typography
              sx={{
  fontSize: "30px",
  fontWeight: 800,
  letterSpacing: "-0.5px",
  color: "#1e3a8a",
}}>
              Donto
            </Typography>
            <Typography
              sx={{
              fontSize: { xs: "22px", sm: "26px", md: "30px" },
              fontWeight: 800,
              letterSpacing: "-0.5px",
              background: "linear-gradient(90deg,#3b82f6,#8b5cf6)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",}}>
              .in
            </Typography>
          </Box>
        {/* RIGHT ACTIONS */}
{/* RIGHT ACTIONS */}
<Box sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 1 } }}>

  {/* ================= DESKTOP BUTTONS ================= */}
  <Box sx={{ display: { xs: "none", sm: "flex" }, gap: 1 }}>

    <Button
      component={Link}
      to="/login"
      variant="outlined"
      sx={{
        height: 40,
        px: 2,
        borderRadius: "12px",
        textTransform: "none",
        fontWeight: 600,
        color: "#1e3a8a",
        border: "1px solid rgba(59,130,246,0.25)",
        backgroundColor: "rgba(59,130,246,0.04)",
      }}
    >
      Sign In
    </Button>

    <Button
      component={Link}
      to="/signup"
       onClick={() =>
    pushGTMEvent("cta_click", {
      cta_name: "new_user",
      source_page: window.location.pathname,
    })
  }
      sx={{
        height: 40,
        px: 2.5,
        borderRadius: "12px",
        textTransform: "none",
        fontWeight: 700,
        color: "#fff",
        background: "linear-gradient(90deg,#3b82f6,#8b5cf6)",
        boxShadow: "0 6px 16px rgba(59,130,246,0.35)",
      }}
    >
      New User
    </Button>
  </Box>

  {/* ================= MOBILE ICONS ================= */}
  <Box sx={{ display: { xs: "flex", sm: "none" }, gap: 0.5 }}>

    <IconButton
      component={Link}
      to="/login"
      sx={{
        width: 36,
        height: 36,
        borderRadius: "10px",
        color: "#1e3a8a",
        backgroundColor: "rgba(59,130,246,0.08)",
      }}
    >
      <LoginIcon fontSize="small" />
    </IconButton>

    <IconButton
      component={Link}
      to="/signup"
       onClick={() =>
    pushGTMEvent("cta_click", {
      cta_name: "new_user",
      source_page: window.location.pathname,
    })
  }
      sx={{
        width: 36,
        height: 36,
        borderRadius: "10px",
        color: "#fff",
        background: "linear-gradient(90deg,#3b82f6,#8b5cf6)",
      }}
    >
      <PersonAddAlt1Icon fontSize="small" />
    </IconButton>

  </Box>

  {/* ================= MAIL ICON (ALWAYS VISIBLE) ================= */}
  <IconButton
    component={Link}
    to="/contact"
     onClick={() =>
    pushGTMEvent("cta_click", {
      cta_name: "new_user",
      source_page: window.location.pathname,
    })
  }
    aria-label="Contact"
    sx={{
      width: 36,
      height: 36,
      borderRadius: "10px",
      color: "#1e3a8a",
      backgroundColor: "rgba(59,130,246,0.08)",
      border: "1px solid rgba(59,130,246,0.15)",
    }}
  >
    <MailOutlineIcon fontSize="small" />
  </IconButton>

</Box>


      </Toolbar>
    </AppBar>
  );
};

export default AppBarComponent;
