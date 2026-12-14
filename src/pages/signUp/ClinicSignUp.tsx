// ------------------- ClinicSignUp.tsx -------------------
import { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Grid,
  Container,
  InputAdornment,
  IconButton,
  Typography,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Room as LocationOn } from "@mui/icons-material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import Swal from "sweetalert2";
import { signUp } from "aws-amplify/auth";
import { useNavigate } from "react-router-dom";
import { Checkbox, FormControlLabel, Link } from "@mui/material";
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';
import { pushGTMEvent } from "../../analytics/gtm";
type ClinicDocument = {
  type: string;
  file: File | null;
};
const CLINIC_DOCUMENT_TYPES = [
  "Clinic Registration Certificate",
  "GST Certificate",
  "Trade License",
  "Medical Establishment License",
  "Other Government Certificate",
];
const ClinicSignUp: React.FC = () => {
  const navigate = useNavigate();

  /* ---------------- STATE ---------------- */
  const [clinicName, setClinicName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
const [acceptConsent, setAcceptConsent] = useState(false);
const [acceptDataSharing, setAcceptDataSharing] = useState(false);
const [acceptLocationConsent, setAcceptLocationConsent] = useState(false);
const [documents, setDocuments] = useState<ClinicDocument[]>([]);

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
  const validatePassword = (password: string) => {
  const strongPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;

  return strongPassword.test(password);
};
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    phoneNumber: "",
    geoLocation: null as { lat: number; lng: number } | null,
    websiteUrl: "",
    socialLink: "",
  });

  /* ---------------- HELPERS ---------------- */
  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  /* ---------------- AUTO LOCATION ---------------- */
useEffect(() => {
  const getLocation = async () => {
    try {
      if (Capacitor.isNativePlatform()) {
        // 📱 Mobile app (Capacitor)
        const permission = await Geolocation.requestPermissions();

        if (permission.location !== 'granted') {
          Swal.fire("Permission Denied", "Location access is required", "warning");
          return;
        }

        const position = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
        });

        setFormData((prev) => ({
          ...prev,
          geoLocation: {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          },
        }));

      } else {
        // 🌐 Web fallback (your original logic)
        if (!navigator.geolocation) {
          Swal.fire("Error", "Geolocation not supported", "error");
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setFormData((prev) => ({
              ...prev,
              geoLocation: { lat: latitude, lng: longitude },
            }));
          },
          () => {
            Swal.fire("Error", "Location access denied", "error");
          }
        );
      }

    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Failed to get location", "error");
    }
  };

  getLocation();
}, []);

  /* ---------------- HANDLERS ---------------- */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target;

  setFormData((prev) => ({ ...prev, [name]: value }));

  if (name === "password") {
    if (!validatePassword(value)) {
      setPasswordError(
        "Password must contain 8 characters, uppercase, lowercase, number and special character"
      );
    } else {
      setPasswordError("");
    }
  }
};
  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePassword(formData.password)) {
  Swal.fire(
    "Weak Password",
    "Password must contain uppercase, lowercase, number and special character",
    "warning"
  );
  return;
}
if (documents.length === 0 || documents.some((d) => !d.file)) {
  Swal.fire(
    "Verification Required",
    "Please upload at least one government certificate",
    "warning"
  );
  return;
}
    if (!formData.websiteUrl && !formData.socialLink) {
      Swal.fire(
        "Verification Required",
        "Please provide either a website or a social media link for verification.",
        "warning"
      );
      return;
    }

    if (formData.websiteUrl && !isValidUrl(formData.websiteUrl)) {
      Swal.fire("Invalid URL", "Please enter a valid website URL", "error");
      return;
    }

    if (formData.socialLink && !isValidUrl(formData.socialLink)) {
      Swal.fire("Invalid URL", "Please enter a valid social media link", "error");
      return;
    }

    if (!formData.geoLocation) {
      Swal.fire("Error", "Location is required", "error");
      return;
    }

    try {
      await signUp({
        username: formData.email,
        password: formData.password,
        options: {
          userAttributes: {
            email: formData.email,
            "custom:userType": "clinic",
          },
        },
      });
      // Track successful doctor signup
        pushGTMEvent("sign_up", {
        method: "email",
        });
      navigate("/verify-email", {
        state: {
          userType: "clinic",
          email: formData.email,
          password: formData.password,
          clinicName,
          adminName,
          documents,
          verificationStatus: "PENDING",
          phoneNumber: formData.phoneNumber,
          geoLocation: formData.geoLocation,
          websiteUrl: formData.websiteUrl,
          socialLink: formData.socialLink,
          consentVersion: "v1.0-2026-03",
          consentTimestamp: new Date().toISOString(),
        },
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Signup failed";
      Swal.fire("Signup Error", errorMessage, "error");
    }
  };

  /* ---------------- UI ---------------- */
  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>

  {/* ================= Clinic Information ================= */}
  <Grid item xs={12}>
   
      <Typography variant="h6">Clinic Information</Typography>
      <Divider sx={{ my: 2 }} />

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Clinic Name"
            value={clinicName}
            onChange={(e) => setClinicName(e.target.value)}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Admin Name"
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            name="phoneNumber"
            label="Phone Number"
            value={formData.phoneNumber}
            onChange={handleChange}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            name="email"
            label="Email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            name="password"
            label="Password"
            type={showPassword ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
            required
            error={!!passwordError}
            helperText={
            passwordError ||
            "Min 12 chars, 1 uppercase, 1 lowercase, 1 number, 1 special character"
            }
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Grid>
      </Grid>
    
  </Grid>

  {/* ================= Clinic Verification ================= */}
  <Grid item xs={12}>
      <Typography variant="h6">Clinic Verification</Typography>
      <Divider sx={{ my: 2 }} />

      <Grid container spacing={2}>
        <Grid item xs={12}>
  <Typography variant="h6">Government Verification</Typography>
  <Divider sx={{ my: 2 }} />

  <Grid container spacing={2}>

    {/* Document Type Dropdown */}
    <Grid item xs={12}>
      <FormControl fullWidth>
        <InputLabel>Document Type</InputLabel>
        <Select
          label="Document Type"
          value=""
          onChange={(e) => {
            const type = e.target.value;

            if (documents.some((d) => d.type === type)) {
              Swal.fire(
                "Duplicate Document",
                "This document type is already added",
                "warning"
              );
              return;
            }

            setDocuments((prev) => [...prev, { type, file: null }]);
          }}
        >
          {CLINIC_DOCUMENT_TYPES.map((doc) => (
            <MenuItem key={doc} value={doc}>
              {doc}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>

    {/* Upload per document */}
    {documents.map((doc, index) => (
      <Grid item xs={12} key={index}>
        <Button variant="outlined" component="label" fullWidth>
          Upload {doc.type}
          <input
            type="file"
            hidden
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;

              // Type validation
              if (!ALLOWED_TYPES.includes(file.type)) {
                Swal.fire(
                  "Invalid File",
                  "Only PDF, JPG, PNG, WEBP allowed",
                  "error"
                );
                return;
              }

              // Size validation
              if (file.size > MAX_FILE_SIZE) {
                Swal.fire(
                  "File Too Large",
                  "Max 5MB allowed",
                  "error"
                );
                return;
              }

              // Sanitize name
              const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "");
              const sanitizedFile = new File([file], safeName, {
                type: file.type,
              });

              setDocuments((prev) => {
                const copy = [...prev];
                copy[index] = { ...copy[index], file: sanitizedFile };
                return copy;
              });
            }}
          />

          {doc.file && (
            <Typography variant="caption" color="success.main">
              ✔ {doc.file.name}
            </Typography>
          )}
        </Button>
      </Grid>
    ))}

    <Grid item xs={12}>
      <Typography variant="caption" color="text.secondary">
        Documents are securely reviewed by admin
      </Typography>
    </Grid>

  </Grid>
</Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            name="websiteUrl"
            label="Clinic Website (optional)"
            placeholder="https://www.exampleclinic.com"
            value={formData.websiteUrl}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            name="socialLink"
            label="Social Media / Google Business Link (optional)"
            placeholder="https://instagram.com/yourclinic"
            value={formData.socialLink}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <Typography variant="caption" color="text.secondary">
            Links are securely reviewed by admin
          </Typography>
        </Grid>
      </Grid>
  </Grid>

  {/* ================= Location ================= */}
  <Grid item xs={12}>
    
      <Typography variant="h6">Location</Typography>
      <Divider sx={{ my: 2 }} />

      <TextField
        fullWidth
        value={
          formData.geoLocation
            ? `${formData.geoLocation.lat}, ${formData.geoLocation.lng}`
            : "Detecting location..."
        }
        InputProps={{
          readOnly: true,
          endAdornment: (
            <InputAdornment position="end">
              <LocationOn color="primary" />
            </InputAdornment>
          ),
        }}
      />
    
  </Grid>
  {/* ================= Consent & Terms ================= */}
<Grid item xs={12}>
  <Grid container spacing={1}>

    {/* Consent — verification */}
    <Grid item xs={12}>
      <FormControlLabel
        sx={{ alignItems: "flex-start", ml: 0 }}
        control={
          <Checkbox
            size="small"
            checked={acceptConsent}
            onChange={(e) => setAcceptConsent(e.target.checked)}
          />
        }
        label={
          <Typography variant="body2">
            I consent to provide clinic verification information for identity
            and authenticity verification.
          </Typography>
        }
      />
    </Grid>

    {/* Consent — data sharing */}
    <Grid item xs={12}>
      <FormControlLabel
        sx={{ alignItems: "flex-start", ml: 0 }}
        control={
          <Checkbox
            size="small"
            checked={acceptDataSharing}
            onChange={(e) => setAcceptDataSharing(e.target.checked)}
          />
        }
        label={
          <Typography variant="body2">
            I consent to my clinic information being shared with verified
            doctors on the platform for the purpose of facilitating appointments.
          </Typography>
        }
      />
    </Grid>

    {/* Consent — location */}
    <Grid item xs={12}>
      <FormControlLabel
        sx={{ alignItems: "flex-start", ml: 0 }}
        control={
          <Checkbox
            size="small"
            checked={acceptLocationConsent}
            onChange={(e) => setAcceptLocationConsent(e.target.checked)}
          />
        }
        label={
          <Typography variant="body2">
            I consent to my location data being used for proximity matching with
            nearby doctors.
          </Typography>
        }
      />
    </Grid>

    {/* Terms */}
    <Grid item xs={12}>
      <FormControlLabel
        sx={{ alignItems: "flex-start", ml: 0 }}
        control={
          <Checkbox
            size="small"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
          />
        }
        label={
          <Typography variant="body2">
            I agree to the{" "}
            <Link
              href="/terms-conditions"
              target="_blank"
              underline="hover"
              sx={{ fontWeight: 500 }}
            >
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy-policy"
              target="_blank"
              underline="hover"
              sx={{ fontWeight: 500 }}
            >
              Privacy Policy
            </Link>
            .
          </Typography>
        }
      />
    </Grid>

  </Grid>
</Grid>
  {/* ================= Submit ================= */}
  <Grid item xs={12}>
    <Button
      fullWidth
      type="submit"
       disabled={!acceptTerms || !acceptConsent || !acceptDataSharing || !acceptLocationConsent}
      sx={{
        height: 52,
        fontWeight: 600,
        textTransform: "none",
        color: "#fff",
        background: "linear-gradient(90deg,#2563eb,#7c3aed)",
        "&:hover": {
          background: "linear-gradient(90deg,#1d4ed8,#6d28d9)",
        },
      }}
    >
      Create Clinic Account
    </Button>
  </Grid>

</Grid>

      </form>
    </Container>
  );
};

export default ClinicSignUp;
