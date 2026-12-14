import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Grid,
  Button,
  CircularProgress,
  Snackbar,
  Box,
  Avatar,
  IconButton,
   Dialog,
  DialogContent,
  TextField,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import EditIcon from "@mui/icons-material/Edit";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FavoriteIcon from "@mui/icons-material/Favorite";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useNavigate } from "react-router-dom";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import { generateClient } from "aws-amplify/data";
import * as queries from "../../../graphql/queries.js";
import * as mutations from "../../../graphql/mutations.js";
import AddIcon from "@mui/icons-material/Add"
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt.ts";
import { encryptPayload } from "../../../components/encrypt/cryptoClient.ts";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { DeleteOutline } from "@mui/icons-material";
import { useRef } from "react";

import { uploadDoctorPhoto } from "../../../utils/uploadDoctorPhoto.ts";
import { uploadProjectImage } from "../../../utils/uploadProjectImage";
import { getS3Url } from "../../../utils/getS3Url.ts";
import { remove } from "aws-amplify/storage";

import { v4 as uuid } from "uuid";
import ProjectPreviewDialog from "./ProjectPreviewDialog.tsx";
const DoctorProfile = () => {
  const navigate = useNavigate();
  const client = generateClient();
  const [doctor, setDoctor] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [fetchError, setFetchError] = useState(false);
const [openEdit, setOpenEdit] = useState(false);
const [openProject, setOpenProject] = useState(false);
const [preOpFile, setPreOpFile] = useState<File | null>(null);
const [postOpFile, setPostOpFile] = useState<File | null>(null);
const [photoFile, setPhotoFile] = useState<File | null>(null);
const [photoPreview, setPhotoPreview] = useState<string | null>(null);
const [projects, setProjects] = useState<any[]>([]);
const [projectsLoading, setProjectsLoading] = useState(true);
const [followersCount, setFollowersCount] = useState(0);
const [isFollowing, setIsFollowing] = useState(false);
const [preOpPreview, setPreOpPreview] = useState<string | null>(null);
const [postOpPreview, setPostOpPreview] = useState<string | null>(null);
const [totalLikes, setTotalLikes] = useState(0);
const [totalViews, setTotalViews] = useState(0);
const [totalProjects, setTotalProjects] = useState(0);
const [title, setTitle] = useState("");
const [description, setDescription] = useState("");
const [totalClinicWork, setTotalClinicWork] = useState(0);
const [previewProject, setPreviewProject] = useState<any | null>(null);
const [followingCount, setFollowingCount] = useState(0);



  const authUserId = localStorage.getItem("authUserId"); // logged-in doctor
const profileDoctorId = localStorage.getItem("profileDoctorId") || authUserId;
const role = localStorage.getItem("userType") as "Doctor" | "Clinic" | null;
const isOwner = authUserId === doctor?.doctor_id;
const doctorId = profileDoctorId;
const UploadBox = ({
  label,
  file,
  preview,
  onSelect,
  onRemove,
}: {
  label: string;
  file: File | null;
  preview: string | null;
  onSelect: (file: File, preview: string) => void;
  onRemove: () => void;
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <Box>
      <Typography fontWeight={600} mb={1}>
        {label}
      </Typography>

      <Box
        sx={{
          height: 180,
          border: "2px dashed #a5b4fc",
          borderRadius: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          overflow: "hidden",
          "&:hover": { backgroundColor: "#eef2ff" },
        }}
        onClick={() => inputRef.current?.click()}
      >
        {!preview ? (
          <Box textAlign="center">
            <AddIcon sx={{ fontSize: 42, color: "#6366f1", mb: 1 }} />
            <Typography fontWeight={600}>
              Drag file here or{" "}
              <Box component="span" color="#2563eb">
                Browse
              </Box>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Max file size up to 1mb
            </Typography>
          </Box>
        ) : (
          <Box
            component="img"
            src={preview}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}

        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/*"
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (!selected) return;
            if (!selected.type.startsWith("image/")) {
              setMessage("Only image files are allowed");
              return;
            }
            if (selected.size > 1024 * 1024) {
              setMessage("File size exceeds 1MB limit");
              return;
            }
            const previewUrl = URL.createObjectURL(selected);
            onSelect(selected, previewUrl);
          }}
        />
      </Box>

      {/* FILE INFO */}
      {file && (
        <Box
          mt={1}
          display="flex"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="body2">{file.name}</Typography>

          <IconButton size="small" onClick={onRemove}>
            <DeleteOutline fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};
const fetchTotalClinicWork = async () => {
  if (!doctor?.doctor_id) return;

  try {
    const res: any = await client.graphql({
      query: queries.listFinishedRequests,
      variables: {
        filter: {
          doctor_no: { eq: doctor.doctor_id },
        },
      },
      authMode: "userPool",
    });

    setTotalClinicWork(res.data.listFinishedRequests.items.length);
  } catch (err) {
    console.error("Failed to fetch clinic work count", err);
  }
};
useEffect(() => {
  if (doctor?.doctor_id) {
    fetchTotalClinicWork();
  }
}, [doctor?.doctor_id]);
const handleDeleteProject = async (project: any) => {
  if (!window.confirm("Delete this project permanently?")) return;

  try {
    setUpdating(true);

    // ✅ EXACT SAME PATTERN AS WORKING PAGE
    await Promise.all([
      remove({ key: project.pre_op_image }),   // KEY
      remove({ key: project.post_op_image }),  // KEY
    ]);

    await client.graphql({
      query: mutations.deleteProject,
      variables: { input: { id: project.id } },
      authMode: "userPool",
    });

    // optimistic UI
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
    setTotalProjects((c) => Math.max(0, c - 1));
    setMessage("Project deleted successfully");
  } catch (err) {
    console.error("Delete failed", err);
    setMessage("Delete failed");
  } finally {
    setUpdating(false);
  }
};


const fetchFollowers = async () => {
  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        following_id: { eq: doctor.doctor_id }
      }
    },
    authMode: "userPool",
  });

  setFollowersCount(res.data.listFollows.items.length);
};
const checkFollowing = async () => {
  const myId = authUserId;
  if (!myId) return;

  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        follower_id: { eq: myId },
        following_id: { eq: doctor.doctor_id }
      }
    },
    authMode: "userPool",
  });

  setIsFollowing(res.data.listFollows.items.length > 0);
};
useEffect(() => {
  if (doctor?.doctor_id) {
    fetchFollowers();
    fetchFollowing();
    checkFollowing();
  }
}, [doctor?.doctor_id]);

const handleFollow = async () => {
  if (!authUserId) {
    setMessage("Session expired. Please login again.");
    return;
  }

  if (!role) {
    setMessage("User role missing. Please re-login.");
    return;
  }

  if (authUserId === doctor?.doctor_id) {
    return; // owner safety
  }

  try {
    await client.graphql({
      query: mutations.createFollow,
      variables: {
        input: {
          follower_id: authUserId,
          follower_type: role,
          following_id: doctor.doctor_id,
          following_type: "Doctor",
          created_at: new Date().toISOString(),
        },
      },
      authMode: "userPool",
    });

    setIsFollowing(true);
    setFollowersCount((c) => c + 1);
  } catch (err) {
    console.error(err);
    setMessage("Failed to follow doctor.");
  }
};


const handleUnfollow = async () => {
  if (!authUserId || !doctor?.doctor_id) return;

  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        follower_id: { eq: authUserId },
        following_id: { eq: doctor.doctor_id },
      },
    },
    authMode: "userPool",
  });

  const followId = res.data.listFollows.items[0]?.id;
  if (!followId) return;

  await client.graphql({
    query: mutations.deleteFollow,
    variables: { input: { id: followId } },
    authMode: "userPool",
  });

  setIsFollowing(false);
  setFollowersCount((c) => Math.max(0, c - 1));
};
const fetchFollowing = async () => {
  const res: any = await client.graphql({
    query: queries.listFollows,
    variables: {
      filter: {
        follower_id: { eq: doctor.doctor_id },
      },
    },
    authMode: "userPool",
  });

  setFollowingCount(res.data.listFollows.items.length);
};


const fetchDoctorProjects = async () => {
  if (!doctor?.doctor_id) return;

  try {
    setProjectsLoading(true);

    const res: any = await client.graphql({
      query: queries.projectsByDoctor,
      variables: { doctor_id: doctor.doctor_id }, 
      authMode: "userPool",
    });

    const items = res?.data?.projectsByDoctor?.items || [];

    const hydrated = await Promise.all(
      items.map(async (p: any) => ({
        ...p,
        pre_op_image_url: await getS3Url(p.pre_op_image),
        post_op_image_url: await getS3Url(p.post_op_image),
      }))
    );
// 🔥 REAL STATS
const likesSum = hydrated.reduce(
  (sum, p) => sum + (p.likes || 0),
  0
);

const viewsSum = hydrated.reduce(
  (sum, p) => sum + (p.views || 0),
  0
);

setTotalLikes(likesSum);
setTotalViews(viewsSum);
setTotalProjects(hydrated.length);

// keep existing sort
setProjects(
  hydrated.sort(
    (a, b) =>
      new Date(b.created_at || 0).getTime() -
      new Date(a.created_at || 0).getTime()
  )
);

  } catch (err) {
    console.error("Failed to fetch projects", err);
  } finally {
    setProjectsLoading(false);
  }
};
useEffect(() => {
  if (doctor?.doctor_id) {
    fetchDoctorProjects();
  }
}, [doctor?.doctor_id]);
  /* ================= FETCH DOCTOR ================= */
const fetchDoctorProfile = async () => {
  try {
    setLoading(true);
    setFetchError(false);

    if (!doctorId) {
      throw new Error("Doctor ID not found");
    }

    const res: any = await client.graphql({
      query: queries.doctorById,
      variables: { doctor_id: doctorId },
      authMode: "userPool",
    });

    const item = res?.data?.doctorById?.items?.[0];
    if (!item) throw new Error("Doctor not found");

    // 🔐 Decrypt encrypted fields
    const decrypted = await decryptPayload({
      dr_name: item.dr_name,
      gender: item.gender,
      whatsapp_phone: item.whatsapp_phone,
      facebook: item.facebook,
      instagram: item.instagram,
    });

    // 🖼 Convert photo KEY → URL
    const photoUrl = item.photo
      ? await getS3Url(item.photo)
      : null;

    // ✅ Set final state
    setDoctor({
      ...item,
      ...decrypted,
      photo: photoUrl,     // URL for Avatar
      photo_key: item.photo, // KEY stored for updates
      work_status: item.work_status || "READY",
    });
  } catch (err) {
    console.error(err);
    setFetchError(true);
    setMessage("Failed to load doctor profile.");
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchDoctorProfile();
  }, [doctorId]);

  /* ================= UPDATE DOCTOR (kept) ================= */
const handleUpdate = async (): Promise<boolean> => {
  if (!doctor?.id || !doctor?.doctor_id) {
    setMessage("Invalid doctor session. Please re-login.");
    return false;
  }

  try {
    setUpdating(true);

    let photoKey: string | null = doctor.photo_key ?? null;

    if (photoFile) {
      photoKey = await uploadDoctorPhoto(photoFile, doctor.doctor_id);
    }

    const encrypted = await encryptPayload({
      dr_name: doctor.dr_name,
      gender: doctor.gender,
      whatsapp_phone: doctor.whatsapp_phone,
      facebook: doctor.facebook,
      instagram: doctor.instagram,
    });

    await client.graphql({
      query: mutations.updateDoctor,
      variables: {
        input: {
          id: doctor.id,
          email: doctor.email,
          photo: photoKey,
          work_status: doctor.work_status,
          ...encrypted,
        },
      },
      authMode: "userPool",
    });

    const photoUrl = photoKey ? await getS3Url(photoKey) : null;

    setDoctor((prev: any) => ({
      ...prev,
      photo: photoUrl,
      photo_key: photoKey,
    }));

    setPhotoFile(null);
    setPhotoPreview(null);
    setMessage("Profile updated successfully!");

    return true; // ✅ SUCCESS
  } catch (err) {
    console.error(err);
    setMessage("Failed to update profile.");
    return false; // ❌ FAILURE
  } finally {
    setUpdating(false);
  }
};
const handleDeleteAccount = async () => {
  if (!doctor?.doctor_id) return;

  const confirmDelete = window.confirm(
    "Are you sure you want to permanently delete your doctor account? This action cannot be undone."
  );

  if (!confirmDelete) return;

  try {
    await client.graphql({
      query: mutations.deleteDoctorAccount,
      variables: {
        doctor_id: doctor.doctor_id,
      },
      authMode: "userPool",
    });

    // clear session
    localStorage.clear();

    // redirect to login
    navigate("/login");

  } catch (err) {
    console.error(err);
    setMessage("Failed to delete account");
  }
};
  /* ================= SUBMIT PROJECT ================= */
const handleProjectSubmit = async () => {
  if (!preOpFile || !postOpFile) {
    setMessage("Please upload both Pre-Op and Post-Op images");
    return;
  }

  if (!title.trim()) {
    setMessage("Project title is required");
    return;
  }

  try {
    setUpdating(true);

    const projectId = uuid();

    // 1️⃣ Upload images
    const preOpKey  = await uploadProjectImage(
      preOpFile,
      doctor.doctor_id,
      projectId,
      "pre-op"
    );

    const postOpKey  = await uploadProjectImage(
      postOpFile,
      doctor.doctor_id,
      projectId,
      "post-op"
    );

    // 2️⃣ Create project record
    await client.graphql({
      query: mutations.createProject,
      variables: {
        input: {
          id: projectId,
          doctor_id: doctor.doctor_id,
          title,
          description,
          pre_op_image: preOpKey,
          post_op_image: postOpKey,
          likes: 0,
          views: 0,
          created_at: new Date().toISOString(),
        },
      },
      authMode: "userPool",
    });

    // 3️⃣ Reset UI
    setPreOpFile(null);
    setPostOpFile(null);
    setPreOpPreview(null);
    setPostOpPreview(null);
    setTitle("");
    setDescription("");
    setOpenProject(false);

    setMessage("Project uploaded successfully!");
  } catch (err) {
    console.error(err);
    setMessage("Failed to upload project");
  } finally {
    setUpdating(false);
  }
  await fetchDoctorProjects();
};

useEffect(() => {
  return () => {
    if (preOpPreview) URL.revokeObjectURL(preOpPreview);
    if (postOpPreview) URL.revokeObjectURL(postOpPreview);
  };
}, [preOpPreview, postOpPreview]);

useEffect(() => {
  return () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
  };
}, [photoPreview]);


  /* ================= LOADING ================= */
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" minHeight="60vh">
        <CircularProgress size={50} />
      </Box>
    );
  }

  /* ================= ERROR ================= */
  if (fetchError) {
    return (
      <Container maxWidth="sm">
        <Box textAlign="center" mt={10}>
          <ErrorOutlineIcon sx={{ fontSize: 56, color: "#ef4444" }} />
          <Typography fontWeight={700} mt={1}>
            Unable to Load Doctor Profile
          </Typography>
          <Button
            onClick={fetchDoctorProfile}
            variant="contained"
            sx={{ mt: 3 }}
          >
            Retry
          </Button>
        </Box>
      </Container>
    );
  }

  /* ================= UI ================= */
  return (
    <>
    <Box sx={{  backgroundImage: "url('/background.svg')",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center top",
        backgroundSize: "cover", minHeight: "100vh" }}>
      {/* ===== TOP BAR ===== */}
      <Box
  sx={{
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "linear-gradient(90deg, #2961EB 0%, #4F8BFF 100%)",
    borderBottom: "1px solid rgba(255,255,255,0.15)",
    px: 1,
    py: 1,
  }}
>
        <Box display="flex" alignItems="center" >
          <IconButton onClick={() => navigate(-1)} sx={{ color: "#ffffff" }}>
            <ArrowBackIcon />
          </IconButton>

          <Typography
            fontWeight={700}
            color="#ffffff"
            sx={{ flex: 1, textAlign: "center", mr: 4 }}
          >
            Profile
          </Typography>
        </Box>
      </Box>

      {/* ===== CONTENT ===== */}
      <Box maxWidth={900} mx="auto" px={2} pb={6} sx={{ backgroundColor: "#ffffff" }}>
       {/* PROFILE */}
<Box
  sx={{
    position: "relative",
    textAlign: "center",
    mt: 3,
    mb: 4,
  }}
>
  {/* EDIT BUTTON – TOP RIGHT */}
  {isOwner && (
  <Button
    startIcon={<EditIcon />}
    onClick={() => setOpenEdit(true)}
    variant="text"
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
  src={doctor?.photo || undefined}
  sx={{
    width: 110,
    height: 110,
    mx: "auto",
    border: "4px solid #bbf7d0",
    bgcolor: !doctor?.photo ? "#6366f1" : "transparent",
  }}
>
  {!doctor?.photo && doctor?.dr_name?.charAt(0)}
</Avatar>


  {/* NAME */}
  <Typography fontWeight={700} mt={1}>
   Dr. {doctor?.dr_name}
  </Typography>
  {/* WORK STATUS BADGE */}
<Box mt={1} display="flex" justifyContent="center">
  <Box
    sx={{
      px: 2,
      py: 0.6,
      borderRadius: 20,
      fontSize: 13,
      fontWeight: 700,
      display: "flex",
      alignItems: "center",
      gap: 0.8,
      backgroundColor:
        doctor?.work_status === "READY"
          ? "#dcfce7"
          : doctor?.work_status === "HIRING"
          ? "#e0f2fe"
          : "#f3f4f6",
      color:
        doctor?.work_status === "READY"
          ? "#166534"
          : doctor?.work_status === "HIRING"
          ? "#075985"
          : "#374151",
    }}
  >
    {doctor?.work_status === "READY" && "🟢 Ready to Work"}
    {doctor?.work_status === "HIRING" && "🔵 Hiring / Available"}
    {doctor?.work_status === "NOT_AVAILABLE" && "⚪ Not Available"}
  </Box>
</Box>

{/* FOLLOW BUTTON (Clinic / Other Doctors only) */}
{authUserId && authUserId !== doctor?.doctor_id && (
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

  {/* DETAILS */}
  <Box mt={1} textAlign="left" maxWidth={260} mx="auto">
    {/* Gender */}
    <Box display="flex" alignItems="center" mb={0.8}>
      <PersonOutlineIcon
        sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
      />
      <Typography variant="body2">
        {doctor?.gender}
      </Typography>
    </Box>

    {/* WhatsApp */}
    <Box display="flex" alignItems="center" mb={0.8}>
      <WhatsAppIcon
        sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
      />
      <Typography variant="body2">
        {doctor?.whatsapp_phone}
      </Typography>
    </Box>

    {/* Email */}
    <Box display="flex" alignItems="center" mb={0.8}>
      <EmailOutlinedIcon
        sx={{ fontSize: 18, mr: 1, color: "#3f3f3f" }}
      />
      <Typography variant="body2">
        {doctor?.email}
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


       {/* STATS */}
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
  {/* Following */}
  <Box sx={{ flex: 1, textAlign: "center" }}>
    <PersonAddIcon sx={{ fontSize: 28, mb: 0.5 }} />
    <Typography fontWeight={700} fontSize={20}>
     {followersCount}
    </Typography>
    <Typography variant="body2" sx={{ opacity: 0.9 }}>
      Followers
    </Typography>
  </Box>

  {/* Divider */}
  <Box
    sx={{
      width: "1px",
      height: "48px",
      backgroundColor: "rgba(255,255,255,0.4)",
    }}
  />
  <Box sx={{ flex: 1, textAlign: "center" }}>
    <PersonOutlineIcon sx={{ fontSize: 28, mb: 0.5 }} />
    <Typography fontWeight={700} fontSize={20}>
      {followingCount}
    </Typography>
    <Typography variant="body2" sx={{ opacity: 0.9 }}>
      Following
    </Typography>
  </Box>

  {/* Divider */}
  <Box
    sx={{
      width: "1px",
      height: "48px",
      backgroundColor: "rgba(255,255,255,0.4)",
    }}
  />
  {/* Appreciations */}
  <Box sx={{ flex: 1, textAlign: "center" }}>
    <ThumbUpAltIcon sx={{ fontSize: 28, mb: 0.5 }} />
    <Typography fontWeight={700} fontSize={20}>
       {totalLikes}
    </Typography>
    <Typography variant="body2" sx={{ opacity: 0.9 }}>
      Appreciations
    </Typography>
  </Box>

  {/* Divider */}
  <Box
    sx={{
      width: "1px",
      height: "48px",
      backgroundColor: "rgba(255,255,255,0.4)",
    }}
  />

  {/* Project Views */}
  <Box sx={{ flex: 1, textAlign: "center" }}>
    <VisibilityIcon sx={{ fontSize: 28, mb: 0.5 }} />
    <Typography fontWeight={700} fontSize={20}>
      {totalViews}
    </Typography>
    <Typography variant="body2" sx={{ opacity: 0.9 }}>
      Project Views
    </Typography>
  </Box>
</Box>
      {/* ===== RECENT PROJECTS ===== */}

{isOwner && (
<Box
  sx={{
    mt: 3,
    mb: 4,
    p: 2,
    borderRadius: 2,
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    gap: 3,
  }}
>
  {/* Total Clinic Work */}
  <Box>
    <Typography
      variant="caption"
      sx={{
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
      }}
    >
      Total Clinic Work
    </Typography>
    <Typography fontWeight={700} fontSize={20}>
       {totalClinicWork}
    </Typography>
  </Box>

  {/* Divider */}
  <Box
    sx={{
      width: "1px",
      height: "48px",
      backgroundColor: "rgba(255,255,255,0.4)",
    }}
  />

  {/* Total Uploading Project */}
  <Box>
    <Typography
      variant="caption"
      sx={{
        color: "#6b7280",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
      }}
    >
      Total Uploading Project
    </Typography>
    <Typography fontWeight={700} fontSize={20}>
      {totalProjects}
    </Typography>
  </Box>

  {/* Spacer */}
  <Box sx={{ flexGrow: 1 }} />

  {/* Action */}
  {isOwner && (
  <Button
    size="small"
    variant="contained"
    startIcon={<AddIcon />}
    onClick={() => setOpenProject(true)}
    sx={{
      borderRadius: 1.5,
      textTransform: "none",
      fontWeight: 600,
      px: 2.5,
      backgroundColor: "#2563eb",
    }}
  >
    Add Case
  </Button>
)}

</Box>
)}
        {/* ===== PROJECTS GRID ===== */}
<Box mt={3}>
  {projectsLoading ? (
    <Box display="flex" justifyContent="center" py={4}>
      <CircularProgress />
    </Box>
  ) : projects.length === 0 ? (
    /* EMPTY STATE */
    <Box
      textAlign="center"
      py={6}
      sx={{
        border: "1px dashed #d1d5db",
        borderRadius: 3,
        backgroundColor: "#f9fafb",
      }}
    >
      <AddIcon sx={{ fontSize: 48, color: "#9ca3af" }} />
      <Typography fontWeight={700} mt={1}>
        No posts yet
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={2}>
        Upload your first Before & After case
      </Typography>

      {isOwner && (
  <Button
    size="small"
    variant="contained"
    startIcon={<AddIcon />}
    onClick={() => setOpenProject(true)}
    sx={{
      borderRadius: 1.5,
      textTransform: "none",
      fontWeight: 600,
      px: 2.5,
      backgroundColor: "#2563eb",
    }}
  >
    Add Case
  </Button>
)}

    </Box>
  ) : (
    /* PROJECT LIST */
    <Grid container spacing={2}>
      {projects.map((project) => (
        <Grid item xs={6} sm={4} md={3} key={project.id}>
          <Box
            sx={{
              position: "relative",
              borderRadius: 2,
              overflow: "hidden",
              cursor: "pointer",
            }}
          >
            {/* DELETE ICON */}
  {isOwner && (
    <IconButton
      size="small"
      onClick={() => handleDeleteProject(project)}
      sx={{
        position: "absolute",
        top: 6,
        right: 6,
        zIndex: 2,
        bgcolor: "rgba(0,0,0,0.6)",
        color: "#fff",
        "&:hover": { bgcolor: "rgba(0,0,0,0.8)" },
      }}
    >
      <DeleteOutline fontSize="small" />
    </IconButton>
  )}
            {/* Thumbnail (Pre-Op) */}
            <Box
              component="img"
              src={project.pre_op_image_url}
              onClick={() => setPreviewProject(project)}
              sx={{
                width: "100%",
                height: 180,
                objectFit: "cover",
              }}
            />

            {/* Overlay */}
            <Box
              sx={{
                position: "absolute",
                bottom: 6,
                left: 6,
                display: "flex",
                gap: 1,
                color: "#fff",
                fontSize: 12,
              }}
            >
              <Box display="flex" alignItems="center" gap={0.3}>
                <FavoriteIcon sx={{ fontSize: 14 }} />
                {project.likes ?? 0}
              </Box>
              <Box display="flex" alignItems="center" gap={0.3}>
                <VisibilityIcon sx={{ fontSize: 14 }} />
                {project.views ?? 0}
              </Box>
            </Box>
          </Box>

          {/* Title */}
          <Typography
            variant="body2"
            fontWeight={600}
            mt={0.5}
            noWrap
          >
            {project.title}
          </Typography>
        </Grid>
      ))}
    </Grid>
  )}
</Box>

      </Box>

      <Snackbar
        open={!!message}
        autoHideDuration={3000}
        onClose={() => setMessage("")}
        message={message}
      />
      
    </Box>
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
  {/* HEADER */}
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
    Edit Profile
  </Box>

  <DialogContent sx={{ px: 3, pt: 4 }}>
    {/* AVATAR */}
    <Box display="flex" justifyContent="center" mb={3}>
      <Box position="relative">
       <Avatar
  src={photoPreview || doctor?.photo || undefined}
  sx={{
    width: 96,
    height: 96,
    fontSize: 36,
    fontWeight: 700,
    bgcolor: !photoPreview && !doctor?.photo ? "#6366f1" : "transparent",
  }}
>
  {!photoPreview && !doctor?.photo && doctor?.dr_name?.charAt(0)}
</Avatar>

        {/* CAMERA ICON */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: 32,
            height: 32,
            borderRadius: "50%",
            bgcolor: "#06b6d4",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid #fff",
            cursor: "pointer",
          }}
          component="label"
        >
          <AddIcon sx={{ color: "#fff", fontSize: 18 }} />
          <input
    hidden
    type="file"
    accept="image/*"
   onChange={(e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setMessage("Only image files are allowed");
    return;
  }

  if (file.size > 1024 * 1024) {
    setMessage("Profile photo must be under 1MB");
    return;
  }

  const preview = URL.createObjectURL(file);
  setPhotoFile(file);
  setPhotoPreview(preview);
}}

  />
        </Box>
      </Box>
    </Box>

    {/* NAME */}
    <TextField
      label="Doctor Name"
      fullWidth
      sx={{ mb: 2 }}
      value={doctor?.dr_name || ""}
      onChange={(e) =>
        setDoctor({ ...doctor, dr_name: e.target.value })
      }
    />

    {/* GENDER */}
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="body2"
        fontWeight={600}
        mb={1}
        color="text.secondary"
      >
        Your Gender
      </Typography>

     <Box display="flex" gap={1}>
  {["Male", "Female", "Other"].map((g) => {
    const selected = doctor?.gender === g;

    return (
      <Button
        key={g}
        onClick={() => setDoctor({ ...doctor, gender: g })}
        sx={{
          flex: 1,
          py: 1.2,
          borderRadius: 2,
          textTransform: "none",
          fontWeight: 600,

          /* SELECTED */
          ...(selected && {
            color: "#fff",
            border: "none",
            background: "linear-gradient(90deg, #2563eb, #7c3aed)",
            boxShadow: "0 6px 14px rgba(99,102,241,0.35)",
            "&:hover": {
              background: "linear-gradient(90deg, #1d4ed8, #6d28d9)",
            },
          }),

          /* NOT SELECTED */
          ...(!selected && {
            color: "#374151",
            border: "1px solid #d1d5db",
            background: "#fff",
            "&:hover": {
              backgroundColor: "#f9fafb",
            },
          }),
        }}
      >
        {g}
      </Button>
    );
  })}
</Box>

    </Box>
{/* WORK STATUS */}
<Box sx={{ mb: 3 }}>
  <Typography
    variant="body2"
    fontWeight={600}
    mb={1}
    color="text.secondary"
  >
    Work Status
  </Typography>

  <Box display="flex" gap={1}>
    {[
      { label: "Ready to Work", value: "READY", color: "#16a34a" },
      { label: "Hiring", value: "HIRING", color: "#0284c7" },
      { label: "Not Available", value: "NOT_AVAILABLE", color: "#6b7280" },
    ].map((s) => {
      const selected = doctor?.work_status === s.value;

      return (
        <Button
          key={s.value}
          onClick={() =>
            setDoctor({ ...doctor, work_status: s.value })
          }
          sx={{
            flex: 1,
            py: 1.2,
            borderRadius: 3,
            textTransform: "none",
            fontWeight: 700,
            ...(selected
              ? {
                  color: "#fff",
                  backgroundColor: s.color,
                }
              : {
                  color: "#374151",
                  border: "1px solid #d1d5db",
                  background: "#fff",
                }),
          }}
        >
          {s.label}
        </Button>
      );
    })}
  </Box>
</Box>

    {/* WHATSAPP */}
    <TextField
      label="WhatsApp Number"
      fullWidth
      sx={{ mb: 2 }}
      value={doctor?.whatsapp_phone || ""}
      onChange={(e) =>
        setDoctor({
          ...doctor,
          whatsapp_phone: e.target.value,
        })
      }
    />

    {/* FACEBOOK */}
    <TextField
      label="Facebook Link"
      fullWidth
      sx={{ mb: 2 }}
      value={doctor?.facebook || ""}
      onChange={(e) =>
        setDoctor({ ...doctor, facebook: e.target.value })
      }
    />

    {/* INSTAGRAM */}
    <TextField
      label="Instagram Link"
      fullWidth
      value={doctor?.instagram || ""}
      onChange={(e) =>
        setDoctor({ ...doctor, instagram: e.target.value })
      }
    />

  </DialogContent>

  {/* ACTIONS */}
 <Box sx={{ px: 3, pb: 3 }}>
  <Button
    fullWidth
    disabled={updating}
    onClick={async () => {
     const success = await handleUpdate();
if (success) setOpenEdit(false);

    }}
    sx={{
      py: 1.6,
      fontSize: 16,
      fontWeight: 700,
      textTransform: "none",
      borderRadius: 2,
      color: "#fff",
      background: "linear-gradient(90deg, #2563eb, #7c3aed)",
      boxShadow: "0 10px 20px rgba(99,102,241,0.3)",
      "&:hover": {
        background: "linear-gradient(90deg, #1d4ed8, #6d28d9)",
      },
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
    Delete Doctor Account
  </Button>
</Box>

</Dialog>
<Dialog
  open={openProject}
  onClose={() => setOpenProject(false)}
  maxWidth="md"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: 4,
      p: 3,
    },
  }}
>
  {/* HEADER */}
  <Box
  display="flex"
  flexDirection="column"
  alignItems="center"
  gap={1}
  mb={3}
>
  <Avatar
    src={doctor?.photo}
    sx={{
      width: 110,
      height: 110,
      border: "4px solid #bbf7d0",
    }}
  />

  <Typography fontWeight={700}>
    Dr. {doctor?.dr_name}
  </Typography>
</Box>


  <Typography
    variant="h5"
    fontWeight={800}
    textAlign="center"
    mb={2}
  >
    Image Upload
  </Typography>

  {/* UPLOAD BOXES */}
 <Grid container spacing={3}>
  <Grid item xs={12} md={6}>
    <UploadBox
      label="Pre-Op"
      file={preOpFile}
      preview={preOpPreview}
      onSelect={(file, preview) => {
        setPreOpFile(file);
        setPreOpPreview(preview);
      }}
      onRemove={() => {
        setPreOpFile(null);
        setPreOpPreview(null);
      }}
    />
  </Grid>

  <Grid item xs={12} md={6}>
    <UploadBox
      label="Post-Op"
      file={postOpFile}
      preview={postOpPreview}
      onSelect={(file, preview) => {
        setPostOpFile(file);
        setPostOpPreview(preview);
      }}
      onRemove={() => {
        setPostOpFile(null);
        setPostOpPreview(null);
      }}
    />
  </Grid>
</Grid>

{/* TITLE */}
<TextField
  fullWidth
  placeholder="Title"
  sx={{
    mt: 2,
    backgroundColor: "#f3f4f6",
    borderRadius: 2,
  }}
  value={title}
  onChange={(e) => setTitle(e.target.value)}
/>

  {/* DESCRIPTION */}
  <TextField
    multiline
    rows={4}
    fullWidth
    placeholder="Description"
    sx={{
      mt: 2,
      backgroundColor: "#f3f4f6",
      borderRadius: 2,
    }}
    value={description}
    onChange={(e) => setDescription(e.target.value)}
  />

  {/* SUBMIT */}
  <Button
  fullWidth
  onClick={handleProjectSubmit}
  disabled={updating}
  sx={{
    mt: 2,
    py: 1.6,
    borderRadius: 3,
    fontWeight: 700,
    fontSize: 16,
    textTransform: "none",
    color: "#fff",
    background: "linear-gradient(90deg,#2563eb,#7c3aed)",
  }}
>
  {updating ? "Uploading..." : "Submit Project"}
</Button>

</Dialog>
<ProjectPreviewDialog
  open={!!previewProject}
  onClose={() => setPreviewProject(null)}
  project={{
    ...previewProject,
    doctor_name: doctor?.dr_name,
    doctor_photo: doctor?.photo,
  }}
/>

</>
  );
};

export default DoctorProfile;
