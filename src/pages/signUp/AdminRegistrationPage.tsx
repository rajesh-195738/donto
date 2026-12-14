import React, { useState } from "react";
import {
  Container,
  TextField,
  Button,
  Typography,
  Grid,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Checkbox,
  ListItemText,
  Box,
} from "@mui/material";
import { signUp } from "aws-amplify/auth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const workAssignOptions = [
  "Clinic",
  "Doctor",
  "Vendor",
  "Revenue",
  "Chart Access",
  "Full Access",
];

const AdminRegistrationPage: React.FC = () => {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState("");
  const [username, setUsername] = useState(""); // email
  const [password, setPassword] = useState("");
  const [workAssign, setWorkAssign] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!firstName || !username || !password) {
      Swal.fire("Error", "All fields are required", "error");
      return;
    }

    setLoading(true);

    try {
      // 1️⃣ Cognito Signup (NO DB creation here)
      await signUp({
        username,
        password,
        options: {
          userAttributes: {
            email: username,
            name: firstName,
            "custom:userType": "admin", // 🔥 REQUIRED
          },
        },
      });

      // 2️⃣ Redirect to Verify Email
      navigate("/verify-email", {
        state: {
          email: username,
          password,
          userType: "admin",
          firstName,
          workAssign,
        },
      });

      Swal.fire({
        icon: "info",
        title: "Verify your email",
        text: "A verification code has been sent to your email.",
      });
    } catch (err: any) {
      console.error("Signup error:", err);

      Swal.fire(
        "Registration Failed",
        err.message || "Unable to create admin",
        "error"
      );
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
         backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",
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
          Admin Registration
        </Typography>

        <Typography
          fontSize={14}
          color="text.secondary"
          textAlign="center"
          mb={3}
        >
          Create a new admin account
        </Typography>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </Grid>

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
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Grid>

            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Work Assign</InputLabel>
                <Select
                  multiple
                  value={workAssign}
                  onChange={(e) =>
                    setWorkAssign(e.target.value as string[])
                  }
                  renderValue={(selected) => selected.join(", ")}
                >
                  {workAssignOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      <Checkbox checked={workAssign.includes(option)} />
                      <ListItemText primary={option} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
                {loading ? "Registering..." : "Register"}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default AdminRegistrationPage;
