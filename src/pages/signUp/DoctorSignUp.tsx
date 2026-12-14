// ------------------- DoctorSignUp.tsx -------------------
import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Grid,
  Container,
  InputAdornment,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Typography,
  Divider,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import { Link } from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { Room as LocationOn } from "@mui/icons-material";
import Swal from "sweetalert2";
import { signUp } from "aws-amplify/auth";
import { pushGTMEvent } from "../../analytics/gtm";
import { useNavigate } from "react-router-dom";
import { Geolocation } from '@capacitor/geolocation';
import { Capacitor } from '@capacitor/core';

/* ---------------- TYPES ---------------- */
type DoctorDocument = {
  type: string;
  file: File | null;
};
type DoctorEquipmentScheme = {
  predefined: string[]; // selected from dropdown
  custom: string[];     // added via textbox
};
const EQUIPMENT_OPTIONS = [
  "None",
  "Intraoral Scanner",
  "Implant Surgical Kit",
  "Physio-dispenser (Implant Motor)",
  "Bone Grafting Materials",
  "Sinus Lift Instruments",
  "Membranes (GBR)",
  "Impression Copings / Scan Bodies",
  "Piezo Surgery Unit",
  "Soft Tissue Laser",
  "PRF Centrifuge",
];

/* ---------------- CONSTANTS ---------------- */
const DOCUMENT_TYPES = [
  "BDS Certificate",
  "MDS Certificate",
  "College ID",
  "IDA Membership",
  "Association Membership (if any)",
  "Membership Renewal Challan",
];


const DoctorSignUp: React.FC = () => {

  const navigate = useNavigate();
  /* ---------------- STATE ---------------- */
  const [doctorName, setDoctorName] = useState("");
  const [gender, setGender] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
const [facebook, setFacebook] = useState("");
const [instagram, setInstagram] = useState("");
const [submitting, setSubmitting] = useState(false);
const [equipment, setEquipment] = useState<DoctorEquipmentScheme>({
  predefined: [],
  custom: [],
});
const [passwordError, setPasswordError] = useState("");
  const validatePassword = (password: string) => {
  const strongPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=])[A-Za-z\d@$!%*?&#^()_\-+=]{8,}$/;

  return strongPassword.test(password);
};
const [customEquipmentInput, setCustomEquipmentInput] = useState("");
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const [acceptTerms, setAcceptTerms] = useState(false);
const [acceptConsent, setAcceptConsent] = useState(false);
const [acceptDataSharing, setAcceptDataSharing] = useState(false);
const [acceptLocationConsent, setAcceptLocationConsent] = useState(false);
  const [documents, setDocuments] = useState<DoctorDocument[]>([]);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    geoLocation: null as { lat: number; lng: number } | null,
  });
const isValidUrl = (url: string) =>
  /^https?:\/\/.+/i.test(url);

  /* ---------------- AUTO LOCATION ---------------- */
  useEffect(() => {
    if (!navigator.geolocation) {
      Swal.fire("Error", "Geolocation not supported", "error");
      return;
    }
const getLocation = async () => {
    try {
      // Check if running on mobile
      if (Capacitor.isNativePlatform()) {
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
        // fallback for web (your existing logic)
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
if (submitting) return;
setSubmitting(true);
    if (!formData.geoLocation) {
      Swal.fire("Error", "Location is required", "error");
      return;
    }

    if (documents.length === 0 || documents.some((d) => !d.file)) {
      Swal.fire(
        "Verification Required",
        "Please upload at least one verification document",
        "warning"
      );
      return;
    }

    try {
      if (facebook && !isValidUrl(facebook)) {
  Swal.fire("Error", "Invalid Facebook URL", "error");
  return;
}
if (instagram && !isValidUrl(instagram)) {
  Swal.fire("Error", "Invalid Instagram URL", "error");
  return;
}

      // 1️⃣ Cognito signup
      await signUp({
        username: formData.email,
        password: formData.password,
        options: {
          userAttributes: {
            email: formData.email,
            "custom:userType": "doctor",
          },
        },
      });
      // Track successful clinic signup
pushGTMEvent("sign_up", {
  method: "email",
});
      // 3️⃣ Navigate
      navigate("/verify-email", {
        state: {
          userType: "doctor",
          email: formData.email,
          password: formData.password,
          doctorName,
          gender,
          equipment,
          whatsapp_phone: whatsappPhone,
          geoLocation: formData.geoLocation,
          documents,
          facebook: facebook?.trim() || null,
          instagram: instagram?.trim() || null,
          consentVersion: "v1.0-2026-03",
          consentTimestamp: new Date().toISOString(),
        },
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Doctor signup failed";
      Swal.fire("Signup Error", message, "error");
    }
finally {
      setSubmitting(false);
    }
  };
const handleEquipmentChange = (event: any) => {
  const value = event.target.value as string[];

  if (value.includes("None")) {
    setEquipment({ predefined: ["None"], custom: [] });
    return;
  }

  setEquipment((prev) => ({
    ...prev,
    predefined: value.filter((v) => v !== "None"),
  }));
};

const addCustomEquipment = () => {
  const trimmed = customEquipmentInput.trim();
  if (!trimmed) return;

  setEquipment((prev) => ({
    ...prev,
    custom: [...prev.custom, trimmed],
  }));

  setCustomEquipmentInput("");
};

  /* ---------------- UI ---------------- */
  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
        

  {/* ================= Doctor Information ================= */}
  <Grid item xs={12}>
      <Typography variant="h6">Doctor Information</Typography>
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Doctor Name"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            required
          />
        </Grid>

        <Grid item xs={12}>
          <FormControl fullWidth>
            <InputLabel>Gender</InputLabel>
            <Select
              label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value as string)}
              required
            >
              <MenuItem value="Male">Male</MenuItem>
              <MenuItem value="Female">Female</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            label="WhatsApp Number"
            value={whatsappPhone}
            onChange={(e) => setWhatsappPhone(e.target.value)}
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
{/* ================= Equipment Availability ================= */}
<Grid item xs={12}>
  <Typography variant="h6">Equipment Availability</Typography>
  <Divider sx={{ my: 2 }} />

  <Grid container spacing={2}>
    {/* Equipment Dropdown */}
    <Grid item xs={12}>
      <FormControl fullWidth>
        <InputLabel>Available Equipment</InputLabel>
        <Select
          multiple
          label="Available Equipment"
          value={equipment.predefined}
          onChange={handleEquipmentChange}
          renderValue={(selected) => selected.join(", ")}
        >
          {EQUIPMENT_OPTIONS.map((item) => (
            <MenuItem key={item} value={item}>
              <Checkbox checked={equipment.predefined.includes(item)} />
              <Typography>{item}</Typography>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>

    {/* Custom Equipment Input */}
    <Grid item xs={9}>
      <TextField
        fullWidth
        label="Other Equipment/Materials"
        placeholder="Eg: Microsurgical Loupes"
        value={customEquipmentInput}
        onChange={(e) => setCustomEquipmentInput(e.target.value)}
      />
    </Grid>

    <Grid item xs={3}>
      <Button
        fullWidth
        sx={{ height: "56px" }}
        variant="outlined"
        onClick={addCustomEquipment}
      >
        Add
      </Button>
    </Grid>

    {/* Display Added Custom Equipment */}
    {equipment.custom.length > 0 && (
      <Grid item xs={12}>
        <Typography variant="body2" color="text.secondary">
          Added Equipments:
        </Typography>
        {equipment.custom.map((eq, i) => (
          <Typography key={i} variant="caption" sx={{ mr: 1 }}>
            • {eq}
          </Typography>
        ))}
      </Grid>
    )}
  </Grid>
</Grid>

  {/* ================= Professional Verification ================= */}
  <Grid item xs={12}>
   
      <Typography variant="h6">Professional Verification</Typography>
      <Divider sx={{ my: 2 }} />

      <Grid container spacing={2}>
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
              {DOCUMENT_TYPES.map((doc) => (
                <MenuItem key={doc} value={doc}>
                  {doc}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>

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

  // 1️⃣ File type validation
  if (!ALLOWED_TYPES.includes(file.type)) {
    Swal.fire(
      "Invalid File",
      "Only PDF, JPG, PNG, WEBP images are allowed",
      "error"
    );
    return;
  }

  // 2️⃣ File size validation
  if (file.size > MAX_FILE_SIZE) {
    Swal.fire(
      "File Too Large",
      "Maximum file size allowed is 5MB",
      "error"
    );
    return;
  }

  // 3️⃣ File name sanitization
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "");

  const sanitizedFile = new File([file], safeName, { type: file.type });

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
    <Grid container spacing={2}>
  {/* Facebook */}
  <Grid item xs={12}>
    <TextField
      fullWidth
      label="Facebook Profile Link"
      placeholder="https://www.facebook.com/yourpage"
      value={facebook}
      onChange={(e) => setFacebook(e.target.value)}
      variant="outlined"
    />
  </Grid>

  {/* Instagram */}
  <Grid item xs={12}>
    <TextField
      fullWidth
      label="Instagram Profile Link"
      placeholder="https://www.instagram.com/yourprofile"
      value={instagram}
      onChange={(e) => setInstagram(e.target.value)}
      variant="outlined"
    />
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
    
    {/* Consent — document upload */}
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
            I consent to upload my professional verification documents for
            identity verification.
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
            I consent to my professional information being shared with verified
            clinics on the platform for the purpose of facilitating appointments.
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
            nearby clinics.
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
      disabled={!acceptTerms || !acceptConsent || !acceptDataSharing || !acceptLocationConsent || submitting}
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
      Create Doctor Account
    </Button>
  </Grid>

        </Grid>
      </form>
    </Container>
  );
};

export default DoctorSignUp;
