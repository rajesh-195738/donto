// VerifyEmail.tsx - Common verification page for Clinic & Doctor
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Box, TextField, Button, Grid, Typography } from "@mui/material";
import Swal from "sweetalert2";
import { confirmSignUp,signIn, signOut } from "aws-amplify/auth";
import { generateClient } from "aws-amplify/api";
import { encryptPayload } from "../../components/encrypt/cryptoClient.ts";
import { createClinic, createDoctor,createAdmin,createClinicDocument } from "../../graphql/mutations.js";
import { uploadDoctorDocument } from "../../utils/uploadDoctorDocument";
import { uploadClinicDocument } from "../../utils/uploadClinicDocument";
import { fetchAuthSession } from "aws-amplify/auth";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Data passed from signup page
  const {
  email,
  password,
  userType,

  // clinic
  clinicName,
  adminName,
  phoneNumber,
  geoLocation,

  // doctor
  doctorName,
  gender,
  whatsapp_phone,
  documents,
  // admin
  firstName,
  workAssign,
} = location.state || {};

  const [code, setCode] = useState("");

const [verifying, setVerifying] = useState(false);
const client = generateClient({ authMode: "userPool" });

const handleVerify = async () => {
  setVerifying(true);

  // 🔒 Basic validation
  if (!email || !password || !userType) {
    Swal.fire("Error", "Session expired. Please signup again.", "error");
    navigate("/signup");
    setVerifying(false);
    return;
  }

  // 1️⃣ Confirm email
  try {
    await confirmSignUp({
      username: email,
      confirmationCode: code,
    });
    console.log("✅ Confirm success");
  } catch (err: any) {
    if (
      err?.name === "NotAuthorizedException" &&
      err?.message?.includes("CONFIRMED")
    ) {
      console.warn("⚠️ User already confirmed");
    } else {
      console.error("❌ Confirm error:", err);
      Swal.fire("Verification Error", err.message, "error");
      setVerifying(false);
      return;
    }
  }


// 2️⃣ Wait for Lambda (group assignment - FIXED)
console.log("⏳ Waiting for group assignment...");

let groups: string[] | undefined;
let identityId: string | undefined;
for (let i = 0; i < 5; i++) {
  const session = await fetchAuthSession({ forceRefresh: true });
  identityId = session.identityId;
  groups = session.tokens?.idToken?.payload["cognito:groups"] as string[] | undefined;

  console.log(`Attempt ${i + 1} groups:`, groups);

  if (groups && groups.length > 0) {
    console.log("✅ Groups ready:", groups);
    break;
  }

  await new Promise((res) => setTimeout(res, 1000));
}
if (!identityId) {
  throw new Error("IdentityId not found");
}
if (!groups || groups.length === 0) {
  console.warn("⚠️ No groups found, proceeding anyway");
}

  // 3️⃣ SIGN IN (NO RETRY FIRST → SEE REAL ERROR)
  try {
  console.log("🔐 Attempting signIn...");

  await signIn({
    username: email,
    password,
  });

  console.log("✅ SIGNIN SUCCESS");
} catch (err: any) {
  if (err.name === "UserAlreadyAuthenticatedException") {
    console.warn("⚠️ User already signed in, continuing...");
  } else {
    console.error("❌ SIGNIN FAILED:", err);

    Swal.fire(
      "Login Failed",
      err?.message || "Unable to login. Please try again.",
      "error"
    );

    setVerifying(false);
    return;
  }
}

  // 4️⃣ FORCE TOKEN REFRESH (IMPORTANT)
  let session;
  try {
    session = await fetchAuthSession({ forceRefresh: true });

    console.log(
  "GROUPS:",
  session.tokens?.idToken?.payload["cognito:groups"]
);

    const groups = session.tokens?.idToken?.payload["cognito:groups"] as string[] | undefined;

if (!groups || groups.length === 0) {
  console.warn("⚠️ No groups found in token");
}
  } catch (err: any) {
    console.error("❌ Token refresh failed:", err);
    Swal.fire("Auth Error", "Failed to refresh session", "error");
    setVerifying(false);
    return;
  }

 // 5️⃣ Upload documents (doctor + clinic)

let uploadedClinicDocs: any[] = [];
let uploadedDoctorDocs: any[] = [];
try {
  // 🔵 Doctor
  if (userType === "doctor" && documents?.length) {
  console.log("📄 Uploading doctor documents...");

  for (const doc of documents) {
    if (doc.file) {
      const uploaded = await uploadDoctorDocument(
        doc.file,
        email,
        doc.type
      );

      uploadedDoctorDocs.push(uploaded); // ✅ store result
    }
  }
}

  // 🟢 Clinic
  if (userType === "clinic" && documents?.length) {
    console.log("📄 Uploading clinic documents...");

    for (const doc of documents) {
      if (doc.file) {
        const uploaded = await uploadClinicDocument(
          doc.file,
          email,
          doc.type
        );

        uploadedClinicDocs.push(uploaded);
      }
    }
  }

} catch (err) {
  console.error("❌ Document upload error:", err);
}

  // 6️⃣ Create DynamoDB record
  try {
    console.log("💾 Creating DB record...");

    if (userType === "clinic") {
      const encrypted = await encryptPayload({
        clinic_name: clinicName,
        admin_name: adminName,
        email,
        phone_number: phoneNumber,
        geo_location: JSON.stringify(geoLocation),
      });

      const clinicId = `CLN-${Date.now()}`;

await client.graphql({
  query: createClinic,
  variables: {
    input: {
      clinic_id: clinicId,
      clinic_name: encrypted.clinic_name,
      admin_name: encrypted.admin_name,
      email,
      phone_number: encrypted.phone_number,
      geo_location: encrypted.geo_location,
      verification_status: "PENDING",
      created_at: new Date().toISOString(),
    },
  },
});
// 💾 Save clinic documents
if (uploadedClinicDocs.length > 0) {
  console.log("💾 Saving clinic documents...");

  for (const doc of uploadedClinicDocs) {
    await client.graphql({
      query: createClinicDocument,
      variables: {
        input: {
          clinic_id: clinicId,
          document_type: doc.type,
          file_url: doc.url,
          uploaded_at: new Date().toISOString(),
        },
      },
    });
  }
}
    }
    

   if (userType === "doctor") {
  const encrypted = await encryptPayload({
    dr_name: doctorName,
    gender,
    email,
    whatsapp_phone,
    geo_location: JSON.stringify(geoLocation),
  });

  await client.graphql({
    query: createDoctor,
    variables: {
      input: {
        doctor_id: `DR-${Date.now()}`,
        dr_name: encrypted.dr_name,
        gender: encrypted.gender,
        email,
        identity_id: identityId, // 🔥 ADD THIS
        whatsapp_phone: encrypted.whatsapp_phone,
        geo_location: encrypted.geo_location,

        // 🔥 SAVE S3 KEYS ONLY
        documents: JSON.stringify(uploadedDoctorDocs),

        verification_status: "PENDING",
        created_at: new Date().toISOString(),
      },
    },
  });
}

    if (userType === "admin") {
      if (!firstName || !workAssign) {
        Swal.fire("Error", "Invalid admin signup data", "error");
        setVerifying(false);
        return;
      }

      await client.graphql({
        query: createAdmin,
        variables: {
          input: {
            firstname: firstName,
            username: email,
            workasign: workAssign,
            create_time: new Date().toISOString(),
            custom_id: email,
          },
        },
      });
    }

    // 7️⃣ Sign out
    await signOut();

    Swal.fire({
      icon: "success",
      title: "Account Created",
      text:
        userType === "doctor" || userType === "clinic"
          ? "Your profile has been submitted for verification. You can login once approved."
          : "Please login to continue",
    });

    navigate(userType === "admin" ? "/adminLogin" : "/login");

  } catch (err: any) {
    console.error("❌ DB ERROR:", err);
    Swal.fire("Account Creation Failed", err.message, "error");
  } finally {
    setVerifying(false);
  }
};



  return (
  <Box
    sx={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",
      px: 2,
    }}
  >
    <Box
      sx={{
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#fff",
        borderRadius: "16px",
        border: "1px solid rgba(0,0,0,0.08)",
        boxShadow: "0 20px 60px rgba(0,0,0,0.12)",
        p: 3,
      }}
    >
      {/* HEADER */}
      <Typography
        fontSize={22}
        fontWeight={700}
        textAlign="center"
        mb={1}
      >
        Verify your email
      </Typography>

      <Typography
        fontSize={14}
        color="text.secondary"
        textAlign="center"
        mb={3}
      >
        Enter the 6-digit verification code sent to <br />
        <strong>{email}</strong>
      </Typography>

      {/* FORM */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Verification code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputProps={{ maxLength: 6 }}
          />
        </Grid>

        <Grid item xs={12}>
          <Button
            fullWidth
            onClick={handleVerify}
            disabled={!code|| verifying}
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
            Verify Email
          </Button>
        </Grid>
      </Grid>

      {/* FOOTER */}
      <Typography
        fontSize={13}
        color="text.secondary"
        textAlign="center"
        mt={3}
      >
        Didn’t receive the code?  
        <Box
          component="span"
          sx={{
            ml: 0.5,
            color: "#2563eb",
            cursor: "pointer",
            fontWeight: 500,
          }}
          onClick={() =>
            Swal.fire(
              "Resend Code",
              "Please use the signup page to resend verification.",
              "info"
            )
          }
        >
          Resend
        </Box>
      </Typography>
    </Box>
  </Box>
);

};

export default VerifyEmail;
