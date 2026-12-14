import React from "react";
import {
  Box,
  Typography,
  IconButton,
  Grid,
  Tooltip,
} from "@mui/material";
import { Facebook, Instagram, LinkedIn, Description } from "@mui/icons-material";
import SecurityIcon from "@mui/icons-material/Security";
import { Link as RouterLink } from "react-router-dom";

const Footer: React.FC = () => {
  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        width: "100%",
        zIndex: 1100,
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        backgroundColor: "rgba(255,255,255,0.85)",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 -6px 20px rgba(0,0,0,0.06)",
      }}
    >
      <Grid
        container
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: { xs: 2, sm: 3, md: 4 },
          height: 56,
        }}
      >
        {/* LEFT ICONS */}
        <Grid item>
          {[
            { icon: <Facebook />, label: "Facebook", href: "https://www.facebook.com/profile.php?id=61579975852142" },
            { icon: <Instagram />, label: "Instagram", href: "https://www.instagram.com/donto.in/" },
            { icon: <LinkedIn />, label: "LinkedIn", href: "https://www.linkedin.com/company/dental-icons/posts/?feedView=all" },
          ].map((item, index) => (
            <Tooltip key={index} title={item.label}>
              <IconButton
                component="a"
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                sx={{
                  mx: 0.5,
                  width: 36,
                  height: 36,
                  borderRadius: "10px",
                  color: "#1e3a8a",
                  backgroundColor: "rgba(59,130,246,0.08)",
                  border: "1px solid rgba(59,130,246,0.15)",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    backgroundColor: "rgba(59,130,246,0.15)",
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {item.icon}
              </IconButton>
            </Tooltip>
          ))}

          {/* POLICY ICONS */}
          <Tooltip title="Privacy Policy">
            <IconButton
              component={RouterLink}
              to="/privacy-policy"
              sx={{
                mx: 0.5,
                width: 36,
                height: 36,
                borderRadius: "10px",
                color: "#1e3a8a",
                backgroundColor: "rgba(59,130,246,0.08)",
                border: "1px solid rgba(59,130,246,0.15)",
                "&:hover": {
                  backgroundColor: "rgba(59,130,246,0.15)",
                  transform: "translateY(-1px)",
                },
              }}
            >
              <SecurityIcon />
            </IconButton>
          </Tooltip>

          <Tooltip title="Terms & Conditions">
            <IconButton
              component={RouterLink}
              to="/terms-conditions"
              sx={{
                mx: 0.5,
                width: 36,
                height: 36,
                borderRadius: "10px",
                color: "#1e3a8a",
                backgroundColor: "rgba(59,130,246,0.08)",
                border: "1px solid rgba(59,130,246,0.15)",
                "&:hover": {
                  backgroundColor: "rgba(59,130,246,0.15)",
                  transform: "translateY(-1px)",
                },
              }}
            >
              <Description />
            </IconButton>
          </Tooltip>
        </Grid>

        {/* RIGHT TEXT */}
        <Grid item>
          <Typography
            variant="body2"
            sx={{
              color: "#334155",
              fontWeight: 500,
              fontSize: "0.85rem",
            }}
          >
            ©2025-26 White Square Medical Innovations
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Footer;
