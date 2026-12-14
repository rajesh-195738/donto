import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Grid,
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Box,
  IconButton,
  Dialog,
  Avatar,
} from "@mui/material";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { generateClient } from "@aws-amplify/api";
import { clinicById } from "../../../graphql/queries.js";
import { updateClinic } from "../../../graphql/mutations.js";
import * as queries from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt.ts";
import { encryptPayload } from "../../../components/encrypt/cryptoClient.ts";
import GlassCard from "../../../components/ui/GlassCard";
import * as mutations from "../../../graphql/mutations.js";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";

import { useNavigate } from "react-router-dom";
const ClinicProfile = () => {
  const client = generateClient();
  const [clinic, setClinic] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [fetchError, setFetchError] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const clinicId = localStorage.getItem("clinicId");
  const navigate = useNavigate();
const role = localStorage.getItem("userType"); // "Clinic" | "Doctor"
const [joinedDoctorsCount, setJoinedDoctorsCount] = useState(0);
const [joinedDoctors, setJoinedDoctors] = useState<any[]>([]);

const isOwner = clinicId === clinic?.clinic_id;

const [followersCount, setFollowersCount] = useState(0);
const [isFollowing, setIsFollowing] = useState(false);
const [requestsCount, setRequestsCount] = useState(0);
const [doctors, setDoctors] = useState<any[]>([]);

const fetchDoctorProfiles = async (doctorNos: string[]) => {
  if (!doctorNos.length) {
    setDoctors([]);
    return;
  }

  try {
    const results = await Promise.all(
      doctorNos.map((doctorId) =>
        client.graphql({
          query: queries.doctorById,
          variables: { doctor_id: doctorId },
          authMode: "userPool",
        })
      )
    );

    // Extract + decrypt each doctor
    const decryptedDoctors = await Promise.all(
  results
    .map((res: any) => res.data?.doctorById?.items?.[0])
    .filter(Boolean)
    .map(async (doctor: any) => {
      try {
        return await decryptPayload(doctor);
      } catch {
        return doctor;
      }
    })
);


    setDoctors(decryptedDoctors);
  } catch (err) {
    console.error("Failed to fetch doctors", err);
    setDoctors([]);
  }
};


useEffect(() => {
  if (joinedDoctors.length) {
    fetchDoctorProfiles(joinedDoctors);
  }
}, [joinedDoctors]);

const fetchJoinedDoctors = async () => {
  if (!clinic?.clinic_id) return;

  try {
    const res: any = await client.graphql({
      query: queries.listFinishedRequests,
      variables: {
        filter: { clinic_no: { eq: clinic.clinic_id } },
      },
      authMode: "userPool",
    });

    const items = res.data.listFinishedRequests.items || [];

    // ✅ unique doctors
    const uniqueDoctorNos = Array.from(
      new Set(items.map((r: any) => r.doctor_no))
    );

    setJoinedDoctorsCount(uniqueDoctorNos.length);
    setJoinedDoctors(uniqueDoctorNos);
  } catch (err) {
    console.error("Failed to fetch joined doctors", err);
    setJoinedDoctorsCount(0);
    setJoinedDoctors([]);
  }
};
useEffect(() => {
  if (clinic?.clinic_id) {
    fetchJoinedDoctors();
  }
}, [clinic?.clinic_id]);

const checkFollowing = async () => {
  if (!clinicId || !clinic?.clinic_id) return;

  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        follower_id: { eq: clinicId },   // 👈 clinicId
        following_id: { eq: clinic.clinic_id },
      },
    },
    authMode: "userPool",
  });

  setIsFollowing(res.data.listFollows.items.length > 0);
};
useEffect(() => {
  if (clinic?.clinic_id && clinicId && !isOwner) {
    checkFollowing();
  }
}, [clinic?.clinic_id, clinicId, isOwner]);
const fetchFollowers = async () => {
  if (!clinic?.clinic_id) return;

  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        following_id: { eq: clinic.clinic_id },
      },
    },
    authMode: "userPool",
  });

  setFollowersCount(res.data.listFollows.items.length);
};

useEffect(() => {
  if (clinic?.clinic_id) {
    fetchFollowers();
  }
}, [clinic?.clinic_id]);

const handleFollow = async () => {
  if (!clinicId || !clinic || isOwner) return;

  try {
    await client.graphql({
      query: mutations.createFollow,
      variables: {
        input: {
          follower_id: clinicId,          // 👈 clinicId
          follower_type: role,            // "Clinic"
          following_id: clinic.clinic_id,
          following_type: "Clinic",
          created_at: new Date().toISOString(),
        },
      },
      authMode: "userPool",
    });

    setIsFollowing(true);
    setFollowersCount((c) => c + 1);
  } catch {
    setMessage("Failed to follow clinic");
  }
};
const handleUnfollow = async () => {
 if (!clinicId || !clinic || isOwner) return;

  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        follower_id: { eq: clinicId },   // 👈 clinicId
        following_id: { eq: clinic.clinic_id },
      },
    },
    authMode: "userPool",
  });

  await Promise.all(
    res.data.listFollows.items.map((f: any) =>
      client.graphql({
        query: mutations.deleteFollow,
        variables: { input: { id: f.id } },
        authMode: "userPool",
      })
    )
  );

  setIsFollowing(false);
  setFollowersCount((c) => Math.max(0, c - 1));
};
const fetchRequestsCount = async () => {
  if (!clinic?.clinic_id) return;

  try {
    const res: any = await client.graphql({
      query: queries.requestsByClinic,
      variables: { clinic_no: clinic.clinic_id },
      authMode: "userPool",
    });

    setRequestsCount(res.data.requestsByClinic.items.length);
  } catch (err) {
    console.error("Failed to fetch requests count", err);
    setRequestsCount(0);
  }
};

useEffect(() => {
  if (clinic?.clinic_id) {
    fetchRequestsCount();
  }
}, [clinic?.clinic_id]);

  /* ================= FETCH CLINIC ================= */
  const fetchClinicData = async () => {
  try {
    setLoading(true);
    setFetchError(false);

    const res: any = await client.graphql({
      query: clinicById,
      variables: { clinic_id: clinicId },
      authMode: "userPool",
    });

    const item = res?.data?.clinicById?.items?.[0];
    if (!item) throw new Error("Clinic not found");

    const decrypted = await decryptPayload(item);
    setClinic(decrypted);

    // 🔥 LOAD DEPENDENT DATA IN PARALLEL
    await Promise.all([
      fetchJoinedDoctors(),
      fetchFollowers(),
      fetchRequestsCount(),
      !isOwner ? checkFollowing() : Promise.resolve(),
    ]);
  } catch (err) {
    console.error(err);
    setFetchError(true);
    setMessage("Failed to load clinic profile.");
  } finally {
    setLoading(false);
  }
};


 useEffect(() => {
  if (!clinicId) return;

  const loadAll = async () => {
    await fetchClinicData();
  };

  loadAll();
}, [clinicId]);

  /* ================= UPDATE CLINIC ================= */
  const handleUpdate = async () => {
    try {
      setUpdating(true);

      const encrypted = await encryptPayload({
        clinic_name: clinic.clinic_name,
        admin_name: clinic.admin_name,
        phone_number: clinic.phone_number,
      });

      const res: any = await client.graphql({
        query: updateClinic,
        variables: {
          input: {
            id: clinic.id,
            email: clinic.email,
            ...encrypted,
          },
        },
        authMode: "userPool",
      });

      const decrypted = await decryptPayload(res.data.updateClinic);
      setClinic(decrypted);
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to update profile.");
    } finally {
      setUpdating(false);
    }
  };
const handleDeleteAccount = async () => {
  if (!clinic?.clinic_id) return;

  const confirmDelete = window.confirm(
    "Are you sure you want to permanently delete your clinic account? This action cannot be undone."
  );

  if (!confirmDelete) return;

  try {
    await client.graphql({
      query: mutations.deleteClinicAccount,
      variables: {
        clinicId: clinic.clinic_id,
      },
      authMode: "userPool",
    });

    localStorage.clear();
    navigate("/login");
  } catch (err) {
    console.error(err);
    setMessage("Failed to delete account");
  }
};
  /* ================= LOADING ================= */
  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="300px"
      >
        <CircularProgress size={50} />
      </Box>
    );
  }

  /* ================= ERROR ================= */
  if (fetchError) {
    return (
      <Container maxWidth="sm">
        <GlassCard>
          <Box textAlign="center">
            <ErrorOutlineIcon sx={{ fontSize: 56, color: "#ef4444" }} />
            <Typography fontWeight={700} mt={1}>
              Unable to Load Clinic Profile
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Please check your network or try again.
            </Typography>

            <Button
              onClick={fetchClinicData}
              variant="contained"
              sx={{
                mt: 3,
                px: 4,
                backgroundColor: "#073159",
                "&:hover": { backgroundColor: "#0a447d" },
              }}
            >
              Retry
            </Button>
          </Box>
        </GlassCard>
      </Container>
    );
  }

return (
  <>
    {/* PAGE BACKGROUND */}
    <Box
      sx={{
        backgroundImage: "url('/background.svg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center top",
        backgroundSize: "cover",
        minHeight: "100vh",
      }}
    >
      {/* ===== TOP BAR ===== */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          background: "linear-gradient(90deg, #2961EB 0%, #4F8BFF 100%)",
          px: 1,
          py: 1,
        }}
      >
        <Box display="flex" alignItems="center">
          <IconButton onClick={() => navigate(-1)} sx={{ color: "#ffffff" }}>
            <ArrowBackIcon />
          </IconButton>

          <Typography
            fontWeight={700}
            color="#fff"
            sx={{ flex: 1, textAlign: "center", mr: 4 }}
          >
            Profile
          </Typography>
        </Box>
      </Box>

      {/* ===== CONTENT ===== */}
      <Box maxWidth={900} mx="auto" px={2} pb={6} bgcolor="#fff">
        {/* ===== CLINIC PROFILE HEADER ===== */}
        <Box
          sx={{
            position: "relative",
            textAlign: "center",
            mt: 3,
            mb: 4,
          }}
        >
          {/* EDIT PROFILE – OWNER ONLY */}
          {isOwner && (
            <Button
              onClick={() => setOpenEdit(true)}
              sx={{
                position: "absolute",
                top: 0,
                right: 0,
                textTransform: "none",
                fontWeight: 600,
                color: "#2563eb",
              }}
            >
              Edit Profile
            </Button>
          )}

          {/* AVATAR */}
          <Avatar
  src={clinic?.photo || undefined}
  sx={{
    width: 110,
    height: 110,
    mx: "auto",
    border: "4px solid #bbf7d0",
    bgcolor: !clinic?.photo ? "#6366f1" : "transparent",
  }}
>
  {!clinic?.photo && clinic?.clinic_name?.charAt(0)}
</Avatar>

          {/* NAME */}
          <Typography fontWeight={700} mt={1}>
            {clinic?.clinic_name}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Admin: {clinic?.admin_name}
          </Typography>

          {/* FOLLOW BUTTON – NOT OWNER */}
          {clinicId && !isOwner && (
            <Button
              variant={isFollowing ? "outlined" : "contained"}
              size="small"
              onClick={isFollowing ? handleUnfollow : handleFollow}
              sx={{
                mt: 1,
                textTransform: "none",
                fontWeight: 600,
                borderRadius: 2,
                px: 3,
              }}
            >
              {isFollowing ? "Following" : "Follow"}
            </Button>
          )}

         {/* CLINIC DETAILS */}
<Box mt={1} textAlign="left" maxWidth={260} mx="auto">
  {/* Phone */}
  <Box display="flex" alignItems="center" mb={0.8}>
    <PhoneOutlinedIcon
      sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
    />
    <Typography variant="body2">
      {clinic?.phone_number}
    </Typography>
  </Box>

  {/* Email */}
  <Box display="flex" alignItems="center" mb={0.8}>
    <EmailOutlinedIcon
      sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
    />
    <Typography variant="body2">
      {clinic?.email}
    </Typography>
  </Box>

  {/* Location */}
  <Box display="flex" alignItems="center">
    <LocationOnOutlinedIcon
      sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
    />
    <Typography variant="body2" color="text.secondary">
      Chennai, Tamilnadu, India
    </Typography>
  </Box>
</Box>

        </Box>

        {/* ===== STATS BAR ===== */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(90deg, #7c3aed, #3b82f6, #22c1dc)",
            borderRadius: "14px",
            px: 4,
            py: 2.5,
            color: "#fff",
          }}
        >
          {/* FOLLOWERS */}
          <Box flex={1} textAlign="center">
            <Typography fontWeight={700} fontSize={20}>
              {followersCount}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Followers
            </Typography>
          </Box>

          <Box
            sx={{
              width: "1px",
              height: "48px",
              backgroundColor: "rgba(255,255,255,0.4)",
            }}
          />

          {/* JOIN DOCTOR (PLACEHOLDER) */}
          <Box flex={1} textAlign="center">
            <Typography fontWeight={700} fontSize={20}>
               {joinedDoctorsCount}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Joined Doctors
            </Typography>
          </Box>

          <Box
            sx={{
              width: "1px",
              height: "48px",
              backgroundColor: "rgba(255,255,255,0.4)",
            }}
          />

          {/* TOTAL TASK (PLACEHOLDER) */}
          <Box flex={1} textAlign="center">
            <Typography fontWeight={700} fontSize={20}>
             {requestsCount ?? "—"}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Total Requests 
            </Typography>
          </Box>
        </Box>

        {/* ===== SEARCH ===== */}
        <TextField
          placeholder="Search Doctor"
          size="small"
          sx={{
            mt: 2,
            backgroundColor: "#f3f4f6",
            borderRadius: 3,
          }}
        />

        {/* ===== DOCTORS LIST (MOCK FOR NOW) ===== */}
        <Box mt={2}>
          <Grid container spacing={2}>
  {doctors.map((doc) => (
    <Grid item xs={6} sm={4} md={3} key={doc.id}>
      <Box
        sx={{
          p: 2,
          borderRadius: 2,
          textAlign: "center",
          border: "1px solid #e5e7eb",
          "&:hover": {
            boxShadow: "0 6px 14px rgba(0,0,0,0.08)",
          },
        }}
      >
        <Avatar
          src={doc.photo || undefined}
          sx={{ width: 56, height: 56, mx: "auto", mb: 1 }}
        >
          {!doc.photo && doc.dr_name?.charAt(0)}
        </Avatar>

        <Typography fontWeight={600}>
          Dr. {doc.dr_name}
        </Typography>

        <Typography variant="caption" color="text.secondary">
          {doc.specialty || "—"}
        </Typography>
      </Box>
    </Grid>
  ))}

  {doctors.length === 0 && (
    <Typography
      variant="body2"
      color="text.secondary"
      textAlign="center"
      width="100%"
      mt={3}
    >
      No doctors have completed work yet
    </Typography>
  )}
</Grid>

        </Box>
      </Box>
    </Box>

    {/* ===== SNACKBAR ===== */}
    <Snackbar
      open={!!message}
      autoHideDuration={3000}
      onClose={() => setMessage("")}
      message={message}
      anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
    />

    {/* ===== EDIT PROFILE DIALOG ===== */}
    <Dialog
      open={openEdit}
      onClose={() => setOpenEdit(false)}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: "hidden",
        },
      }}
    >
      <Box
        sx={{
          px: 3,
          py: 2,
          background: "linear-gradient(90deg, #2563eb, #7c3aed)",
          color: "#fff",
          fontWeight: 700,
          fontSize: 20,
        }}
      >
        Edit Clinic Profile
      </Box>

      <Box px={3} pt={4}>
        <TextField
          label="Clinic Name"
          fullWidth
          sx={{ mb: 2 }}
          value={clinic?.clinic_name || ""}
          onChange={(e) =>
            setClinic({ ...clinic, clinic_name: e.target.value })
          }
        />

        <TextField
          label="Admin Name"
          fullWidth
          sx={{ mb: 2 }}
          value={clinic?.admin_name || ""}
          onChange={(e) =>
            setClinic({ ...clinic, admin_name: e.target.value })
          }
        />

        <TextField
          label="Phone Number"
          fullWidth
          sx={{ mb: 2 }}
          value={clinic?.phone_number || ""}
          onChange={(e) =>
            setClinic({ ...clinic, phone_number: e.target.value })
          }
        />

        <TextField
          label="Email"
          fullWidth
          disabled
          value={clinic?.email || ""}
          sx={{ mb: 3 }}
        />
      </Box>

      <Box px={3} pb={3}>
        <Button
          fullWidth
          disabled={updating}
          onClick={async () => {
            await handleUpdate();
            setOpenEdit(false);
          }}
          sx={{
            py: 1.6,
            fontSize: 16,
            fontWeight: 700,
            textTransform: "none",
            borderRadius: 2,
            color: "#fff",
            background: "linear-gradient(90deg, #2563eb, #7c3aed)",
          }}
        >
          {updating ? "Updating..." : "Update Profile"}
        </Button>
        {/* DELETE ACCOUNT */}
  <Button
    fullWidth
    variant="outlined"
    color="error"
    onClick={handleDeleteAccount}
    sx={{
      py: 1.4,
      fontWeight: 600,
      borderRadius: 2,
      textTransform: "none",
    }}
  >
    Delete Clinic Account
  </Button>
      </Box>
    </Dialog>
  </>
);



};

export default ClinicProfile;
