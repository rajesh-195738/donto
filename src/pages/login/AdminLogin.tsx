import React, { useEffect, useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Grid,
  Box,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import {
  signIn,
  fetchAuthSession,
  signOut,
} from "aws-amplify/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const AdminLogin: React.FC = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  /**
   * 🔁 Auto-redirect if Admin already logged in
   */
  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await fetchAuthSession();
        const groups =
          session.tokens?.accessToken?.payload["cognito:groups"] as
            | string[]
            | undefined;

        if (groups?.includes("Admin")) {
          const sub = session.tokens?.idToken?.payload?.sub;
          const email = session.tokens?.idToken?.payload?.username;

          // ✅ Restore localStorage (important)
          localStorage.setItem("userType", "admin");
          if (sub) localStorage.setItem("userId", sub);
          if (email) localStorage.setItem("userName", username);

          navigate(`/AdminDashboard/${sub}`, {
            state: {
              userId: sub,
              userName: email,
            },
          });
        }
      } catch {
        // no active session
      }
    };

    checkSession();
  }, [navigate]);

  /**
   * 🔐 Admin Login
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ Clear any existing session
      await signOut({ global: false }).catch(() => {});

      // 2️⃣ Sign in
      await signIn({ username, password });

      // 3️⃣ Fetch session
      const session = await fetchAuthSession();
      const groups =
        session.tokens?.accessToken?.payload["cognito:groups"] as
          | string[]
          | undefined;

      if (!groups || !groups.includes("Admin")) {
        await signOut();
        throw new Error("You are not authorized as Admin");
      }

      // 4️⃣ Save REQUIRED localStorage values
      const sub = session.tokens?.idToken?.payload?.sub;
      const email = session.tokens?.idToken?.payload?.email;

      localStorage.setItem("userType", "admin");
      if (sub) localStorage.setItem("userId", sub);
      if (email) localStorage.setItem("userName", username);

      // 5️⃣ Success message
      Swal.fire({
        icon: "success",
        title: "Welcome Admin",
        timer: 1500,
        showConfirmButton: false,
      });

      // 6️⃣ Navigate
      navigate(`/AdminDashboard/${sub}`, {
        state: {
          userId: sub,
          userName: email,
        },
      });
    } catch (err: any) {
      console.error("ADMIN LOGIN ERROR:", err);

      if (err?.name === "UserNotConfirmedException") {
        Swal.fire({
          icon: "warning",
          title: "Email not verified",
          text: "Please verify your email before logging in.",
        });
        navigate("/verify-email");
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: err.message || "Invalid credentials",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "calc(100vh - 50px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #eff6ff 0%, #ffffff 50%, #f5f3ff 100%)",
      }}
    >
      <Container
        maxWidth="xs"
        sx={{
          p: 3,
          backgroundColor: "#fff",
          borderRadius: 3,
          boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
        }}
      >
        <Typography variant="h5" fontWeight={700} align="center" gutterBottom>
          Admin Login
        </Typography>

        <Typography fontSize={14} color="text.secondary" textAlign="center" mb={3}>
          Sign in to your admin account
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <span
                        style={{ cursor: "pointer" }}
                        onClick={() => setShowPassword((p) => !p)}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </span>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Button
                fullWidth
                type="submit"
                disabled={loading}
                sx={{
                  height: 44,
                  fontWeight: 600,
                  textTransform: "none",
                  color: "#fff",
                  background:
                    "linear-gradient(90deg,#2563eb,#7c3aed)",
                  "&:hover": {
                    background:
                      "linear-gradient(90deg,#1d4ed8,#6d28d9)",
                  },
                }}
              >
                {loading ? "Logging in..." : "Login"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default AdminLogin;
