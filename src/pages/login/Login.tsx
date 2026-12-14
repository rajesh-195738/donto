import React, { useEffect, useState } from "react";
import {
  TextField,
  Button,
  Grid,
  Box,
  Typography,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  CircularProgress,
  Dialog,
  DialogContent,
  Container,
  InputAdornment,
  IconButton,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import {
  Checkbox,
  FormControlLabel,
  Link as MuiLink,
} from "@mui/material";
import {
  resetPassword,
  confirmResetPassword,
} from "aws-amplify/auth";
import "../../styles/global.scss";
import { generateClient  } from "aws-amplify/api";
import Swal from "sweetalert2";
import { listDoctors, listClinics } from "../../graphql/queries.js";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { decryptPayload } from "../../components/decrypt/cryptoDecrypt.ts";
import { signIn, getCurrentUser, signOut } from "aws-amplify/auth";
import { getLoginQuote } from "../../utils/loginQuotes.ts";
import { configureAuthStorage } from "../../auth/authStorage";
const APPBAR = 50;


const Login: React.FC = () => {
  const client = generateClient({
  authMode: "userPool", // 🔥 force Cognito JWT for GraphQL
});
  const [userType, setUserType] = useState("doctor");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
const [forgotOpen, setForgotOpen] = useState(false);
const [resetStep, setResetStep] = useState<"email" | "confirm">("email");
const [resetEmail, setResetEmail] = useState("");
const [otp, setOtp] = useState("");
const [newPassword, setNewPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (rememberMe) {
  localStorage.setItem("rememberMe", "true");
} else {
  localStorage.removeItem("rememberMe");
}
      // 1️⃣ Check if user is already signed in
      try {
        const existing = await getCurrentUser();
        if (existing) {
          await signOut();
        }
      } catch (_) {}

      // 2️⃣ Now safe to sign in
      configureAuthStorage(rememberMe);
      await signIn({ username: email, password });

      // 3️⃣ Fetch profile from DB
      if (userType === "doctor") {
        const resp: any = await client.graphql({
          query: listDoctors,
          variables: { filter: { email: { eq: email } } },
          authMode: "userPool",
        });

        let doctor = resp?.data?.listDoctors?.items?.[0];
        if (doctor) doctor = await decryptPayload(doctor);

        if (!doctor) {
           await signOut(); // IMPORTANT
          Swal.fire({ icon: "error", title: "Doctor not found" });
          return;
        }
        // 🔒 VERIFICATION CHECK (CRITICAL)
if (!doctor.verification_status || doctor.verification_status !== "APPROVED") {
  await signOut();

  Swal.fire({
    icon: "info",
    title: "Verification Pending",
    text:
      doctor.verification_status === "REJECTED"
        ? "Your verification was rejected. Please contact support."
        : "Your profile is under verification. Please wait for approval.",
  });

  setLoading(false);
  return;
}

       // 🔐 AUTH ID (NEVER CHANGES)
localStorage.setItem("authUserId", doctor.doctor_id);

// 👁️ DEFAULT PROFILE = OWN PROFILE
localStorage.setItem("profileDoctorId", doctor.doctor_id);

// OPTIONAL UI DATA
localStorage.setItem("userName", doctor.dr_name || doctor.email);
localStorage.setItem("userType", "doctor");


        Swal.fire({
  title: `Welcome Dr. ${doctor.dr_name}`,
  text: getLoginQuote("doctor"),
  timer: 2000,
  showConfirmButton: false,
  background: "#ffffff",
  iconColor: "#7c3aed",
  customClass: {
    popup: "swal-premium",
    title: "swal-title",
    htmlContainer: "swal-quote",
  },
});

        navigate(`/DoctorHomePage/${doctor.doctor_id}`);
      }

      if (userType === "clinic") {
        const resp: any = await client.graphql({
          query: listClinics,
          variables: { filter: { email: { eq: email } } },
          authMode: "userPool",
        });

        let clinic = resp?.data?.listClinics?.items?.[0];
        if (clinic) clinic = await decryptPayload(clinic);

        if (!clinic) {
          Swal.fire({ icon: "error", title: "Clinic not found" });
          return;
        }
        // 🔒 VERIFICATION CHECK (CRITICAL)
if (!clinic.verification_status || clinic.verification_status !== "APPROVED") {
  await signOut();

  Swal.fire({
    icon: "info",
    title: "Verification Pending",
    text:
      clinic.verification_status === "REJECTED"
        ? "Your clinic verification was rejected. Please contact support."
        : "Your clinic profile is under verification. Please wait for approval.",
  });

  return;
}
        // 🔐 AUTH ID
localStorage.setItem("authUserId", clinic.clinic_id);

// CLINIC CONTEXT
localStorage.setItem("clinicId", clinic.clinic_id);

// CLEAR ANY DOCTOR PROFILE VIEW
localStorage.removeItem("profileDoctorId");

localStorage.setItem("userName", clinic.clinic_name || clinic.email);
localStorage.setItem("userType", "clinic");
        localStorage.setItem("adminName", clinic.admin_name); // FOR BACKWARD COMPATIBILITY

       Swal.fire({
  title: `Welcome ${clinic.clinic_name}`,
  text: getLoginQuote("clinic"),
  timer: 2000,
  showConfirmButton: false,
  background: "#ffffff",
  iconColor: "#2563eb",
  customClass: {
    popup: "swal-premium",
    title: "swal-title",
    htmlContainer: "swal-quote",
  },
});



        navigate(`/ClinicHomePage/${clinic.clinic_id}`);
      }

    } catch (err: any) {
      console.error("Login error:", err);
      Swal.fire({ icon: "error", title: "Error", text: err.message });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
  const saved = localStorage.getItem("rememberMe");
  if (saved === "true") setRememberMe(true);
}, []);
const handleForgotPassword = async () => {
  try {
    await resetPassword({ username: resetEmail });
    Swal.fire("OTP Sent", "Check your email for the verification code", "success");
    setResetStep("confirm");
  } catch (err: any) {
    Swal.fire("Error", err.message, "error");
  }
};

const handleConfirmReset = async () => {
  try {
    await confirmResetPassword({
      username: resetEmail,
      confirmationCode: otp,
      newPassword,
    });

    Swal.fire("Success", "Password reset successfully", "success");
    setForgotOpen(false);

    // cleanup
    setResetStep("email");
    setResetEmail("");
    setOtp("");
    setNewPassword("");
  } catch (err: any) {
    Swal.fire("Error", err.message, "error");
  }
};

 return (
  <Box sx={{ pt: `${APPBAR + 12}px`,  /* SVG background */
      backgroundImage: "url('/background.svg')",
      backgroundRepeat: "no-repeat",
      backgroundPosition: "center top",
      backgroundSize: "cover",
  
     }}>

    {/* ================= MAIN CONTENT ================= */}
    <Container maxWidth={"lg"}>
      <Grid
        container
        minHeight="calc(100vh - 64px)"
        alignItems="center"
        spacing={6}
      >
        {/* LEFT IMAGE */}
        <Grid
  item
  xs={12}
  md={6}
  sx={{ display: { xs: "none", md: "block" } }}
  textAlign="center"
>
          <Box
            component="img"
            src="/login.png"
            alt="Doctors"
            sx={{
              maxWidth: "100%",
              height: "auto",
            }}
          />
        </Grid>

        {/* RIGHT LOGIN CARD */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              maxWidth: 480,
              mx: "auto",
              bgcolor: "#fff",
              p: 4,
              borderRadius: 4,
              boxShadow: "0 20px 50px rgba(0,0,0,0.12)",
            }}
          >
            {/* LOGO + TITLE */}
            <Box textAlign="center" mb={2}  sx={{ display: { xs: "none", md: "block" } }}>
              <Box
                component="img"
                src="/donto-logo.png"
                alt="Donto"
                sx={{ height: 82, mb: 1 }}
              />
              <Typography
                fontSize={26}
                fontWeight={800}
                color="#2563eb"
              >
                Get Started
              </Typography>
            </Box>

            <Typography
              fontWeight={700}
              mb={2}
              fontSize={16}
              textAlign="center"
            >
              Sign in to Donto
            </Typography>

            {/* ================= LOGIN FORM ================= */}
            <form onSubmit={handleLogin}>
              <Grid container spacing={2}>
                {/* USER TYPE */}
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>I am a</InputLabel>
                    <Select
                      value={userType}
                      label="I am a"
                      onChange={(e) =>
                        setUserType(e.target.value)
                      }
                    >
                      <MenuItem value="doctor">Doctor</MenuItem>
                      <MenuItem value="clinic">Clinic</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* EMAIL */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Email address"
                    type="email"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    required
                  />
                </Grid>

                {/* PASSWORD */}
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
        <IconButton
          onClick={() => setShowPassword((prev) => !prev)}
          onMouseDown={(e) => e.preventDefault()}
          edge="end"
        >
          {showPassword ? <VisibilityOff /> : <Visibility />}
        </IconButton>
      </InputAdornment>
    ),
  }}
/>
                </Grid>

                {/* REMEMBER + FORGOT */}
                <Grid
                  item
                  xs={12}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={rememberMe}
                        onChange={(e) =>
                          setRememberMe(e.target.checked)
                        }
                        size="small"
                      />
                    }
                    label={
                      <Typography fontSize={14}>
                        Remember me
                      </Typography>
                    }
                  />

                  <MuiLink
                    component="button"
                    type="button"
                    underline="hover"
                    fontSize={14}
                    onClick={() => setForgotOpen(true)}
                  >
                    Forgot password?
                  </MuiLink>
                </Grid>

                {/* LOGIN BUTTON */}
                <Grid item xs={12}>
                  <Button
                    type="submit"
                    fullWidth
                    sx={{
                      height: 46,
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: 2,
                      color: "#fff",
                      background:
                        "linear-gradient(90deg,#2563eb,#7c3aed)",
                      "&:hover": {
                        background:
                          "linear-gradient(90deg,#1d4ed8,#6d28d9)",
                      },
                    }}
                  >
                    {loading ? (
                      <CircularProgress
                        size={22}
                        color="inherit"
                      />
                    ) : (
                      "Continue →"
                    )}
                  </Button>
                </Grid>
              </Grid>
            </form>

            <Typography
              textAlign="center"
              fontSize={13}
              color="text.secondary"
              mt={3}
            >
              Don’t have an account?{" "}
              <MuiLink
                component={RouterLink}
                to="/signup"
                underline="hover"
              >
                Sign up
              </MuiLink>
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Container>

    {/* ================= BOTTOM BLUE STRIP ================= */}
   

    {/* ================= FORGOT PASSWORD DIALOG ================= */}
    <Dialog
      open={forgotOpen}
      onClose={() => setForgotOpen(false)}
      maxWidth="xs"
      fullWidth
    >
      <DialogContent sx={{ p: 3 }}>
        <Typography fontWeight={700} fontSize={18} mb={1}>
          Reset Password
        </Typography>

        {resetStep === "email" ? (
          <>
            <Typography fontSize={14} color="text.secondary" mb={2}>
              Enter your registered email
            </Typography>

            <TextField
              fullWidth
              label="Email"
              type="email"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
            />

            <Button
              fullWidth
              sx={{
                mt: 2,
                height: 44,
                fontWeight: 600,
                textTransform: "none",
                color: "#fff",
                background:
                  "linear-gradient(90deg,#2563eb,#7c3aed)",
              }}
              variant="contained"
              onClick={handleForgotPassword}
              disabled={!resetEmail}
            >
              Send OTP
            </Button>
          </>
        ) : (
          <>
            <Typography fontSize={14} color="text.secondary" mb={2}>
              Enter OTP and new password
            </Typography>

            <TextField
              fullWidth
              label="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <Button
              fullWidth
              sx={{
                mt: 2,
                height: 44,
                fontWeight: 600,
                textTransform: "none",
                color: "#fff",
                background:
                  "linear-gradient(90deg,#2563eb,#7c3aed)",
              }}
              variant="contained"
              onClick={handleConfirmReset}
              disabled={!otp || !newPassword}
            >
              Reset Password
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  </Box>
);


};

export default Login;
