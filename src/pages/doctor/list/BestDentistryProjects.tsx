import {
  Box,
  Typography,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Avatar,
  Stack,
  Skeleton,
  FormControl,
  Select,
  MenuItem,
  ListItemText,
  Dialog,
  DialogContent,
  TextField,
  Container,
  CssBaseline,
  Divider,
  IconButton,
  Button,
  Checkbox,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SendIcon from "@mui/icons-material/Send";
import ThumbUpAltIcon from "@mui/icons-material/ThumbUpAlt";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useEffect, useState } from "react";
import { Project } from "./types";
const APPBAR = 50;
import { updateProject,createProjectComment,
  deleteProjectComment  } from "../../../graphql/mutations.js";
import { generateClient } from "aws-amplify/api";
import { listProjects,listProjectComments } from "../../../graphql/queries.js";
import { getS3Url } from "../../../utils/getS3Url";
import { fetchAuthSession } from "aws-amplify/auth";
import { timeAgo } from "../../../utils/timeAgo";
import { remove } from "aws-amplify/storage";
import { deleteProject } from "../../../graphql/mutations.js";
const CATEGORY_OPTIONS = [
  "All",
  "Prosthodontist",
  "Endodontist",
  "Restorative Dentist",
  "Pedodontist",
  "Periodontist",
  "Implantologist",
  "Oral Surgeon",
];


export default function BestDentistryProjects() {
  const client = generateClient();
  const userId = localStorage.getItem("userId") || "guest";
const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

const REAL_CATEGORIES = ["Prosthodontist",
  "Endodontist",
  "Restorative Dentist",
  "Pedodontist",
  "Periodontist",
  "Implantologist",
  "Oral Surgeon"];
const [categories, setCategories] = useState<string[]>(REAL_CATEGORIES);

  const [preview, setPreview] = useState<Project | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
const [search, setSearch] = useState("");
const [projects, setProjects] = useState<Project[]>([]);
const [loading, setLoading] = useState(true);
const [viewedProjects, setViewedProjects] = useState<Set<string>>(new Set());
const [comments, setComments] = useState<any[]>([]);
const [commentText, setCommentText] = useState("");
const [commentsLoading, setCommentsLoading] = useState(false);
const [currentSub, setCurrentSub] = useState<string | null>(null);
useEffect(() => {
  const loadSub = async () => {
    const session = await fetchAuthSession();
    const sub = session.tokens?.idToken?.payload?.sub as string | undefined;
    if (sub) setCurrentSub(sub);
  };

  loadSub();
}, []);

const toggleLike = async (project: Project) => {
  const isLiked = likedMap[project.id];

  // optimistic UI
  setLikedMap((prev) => ({
    ...prev,
    [project.id]: !isLiked,
  }));

  setProjects((prev) =>
    prev.map((p) =>
      p.id === project.id
        ? { ...p, likes: p.likes + (isLiked ? -1 : 1) }
        : p
    )
  );

  // store like locally
  localStorage.setItem(
    `liked_${userId}_${project.id}`,
    (!isLiked).toString()
  );

  // backend counter update
  try {
    await client.graphql({
      query: updateProject,
      variables: {
        input: {
          id: project.id,
          likes: project.likes + (isLiked ? -1 : 1),
        },
      },
      authMode: "userPool",
    });
  } catch (err) {
    console.error("Like update failed", err);
  }
};
 
const fetchComments = async (projectId: string) => {
  try {
    setCommentsLoading(true);

    const res: any = await client.graphql({
      query: listProjectComments,
      variables: {
        filter: {
          project_id: { eq: projectId },
        },
      },
      authMode: "userPool",
    });

    const items = res?.data?.listProjectComments?.items ?? [];

    // sort oldest → newest
    setComments(
      items.sort(
        (a: any, b: any) =>
          new Date(a.created_at).getTime() -
          new Date(b.created_at).getTime()
      )
    );
  } catch (err) {
    console.error("Failed to load comments", err);
  } finally {
    setCommentsLoading(false);
  }
};

useEffect(() => {
  loadProjects();
}, []);

const loadProjects = async () => {
  try {
    setLoading(true);

    const res: any = await client.graphql({
      query: listProjects,
      authMode: "userPool", // ✅ exactly as you want
    });

    const items = res?.data?.listProjects?.items ?? [];

   const resolvedProjects: Project[] = await Promise.all(
  items.map(async (p: any) => ({
    id: p.id,
    doctor_id: p.doctor_id,

    title: p.title,
    description: p.description,

    preOpKey: p.pre_op_image,
    postOpKey: p.post_op_image,

    pre_op_image: await getS3Url(p.pre_op_image),
    post_op_image: await getS3Url(p.post_op_image),

    likes: p.likes ?? 0,
    views: p.views ?? 0,

    author: `Dr. ${p.doctor_id}`,
    avatar: undefined,

    // ✅ FIXED
    category: p.category ?? "Implant",
  }))
);


    setProjects(resolvedProjects);
    const likeState: Record<string, boolean> = {};

resolvedProjects.forEach((p) => {
  likeState[p.id] =
    localStorage.getItem(`liked_${userId}_${p.id}`) === "true";
});

setLikedMap(likeState);

  } catch (error) {
    console.error("Failed to load projects", error);
  } finally {
    setLoading(false);
  }
};
const openPreview = async (item: Project) => {
  setPreview(item);

  // ✅ LOAD COMMENTS HERE
  fetchComments(item.id);

  const key = `viewed_project_${item.id}`;
  const alreadyViewed =
    viewedProjects.has(item.id) || localStorage.getItem(key);

  if (alreadyViewed) return;

  // ✅ mark viewed (session + browser)
  setViewedProjects((prev) => new Set(prev).add(item.id));
  localStorage.setItem(key, "true");

  // optimistic UI
  setProjects((prev) =>
    prev.map((p) =>
      p.id === item.id ? { ...p, views: p.views + 1 } : p
    )
  );

  try {
    await client.graphql({
      query: updateProject,
      variables: {
        input: {
          id: item.id,
          views: item.views + 1,
        },
      },
      authMode: "userPool",
    });
  } catch (err) {
    console.error("View update failed", err);
  }
};
const submitComment = async () => {
  if (!commentText.trim() || !preview) return;

  const session = await fetchAuthSession();
const sub = session.tokens?.idToken?.payload?.sub;

if (!sub) return;

  const role =
    localStorage.getItem("role") ?? "Doctor";

  const userName =
    localStorage.getItem("doctorName") ||
    localStorage.getItem("clinicName") ||
    "Anonymous";

  try {
    await client.graphql({
      query: createProjectComment,
      variables: {
        input: {
          project_id: preview.id,
          user_id: sub,
          user_type: role,
          user_name: userName,
          comment: commentText.trim(),
          created_at: new Date().toISOString(),
        },
      },
      authMode: "userPool",
    });

    setCommentText("");
    fetchComments(preview.id);
  } catch (err) {
    console.error("Failed to submit comment", err);
  }
};
const deleteComment = async (commentId: string) => {
  try {
    await client.graphql({
      query: deleteProjectComment,
      variables: {
        input: { id: commentId },
      },
      authMode: "userPool",
    });

    // Optimistic UI
    setComments((prev) =>
      prev.filter((c) => c.id !== commentId)
    );
  } catch (err) {
    console.error("Failed to delete comment", err);
  }
};

useEffect(() => {
  if (preview?.id) {
    fetchComments(preview.id);
  }
}, [preview?.id]);

const deleteProjectHandler = async (project: Project) => {
  if (!window.confirm("Delete this project permanently?")) return;

  try {
    await Promise.all([
      remove({ key: project.preOpKey }),
      remove({ key: project.postOpKey }),
    ]);

    await client.graphql({
      query: deleteProject,
      variables: { input: { id: project.id } },
      authMode: "userPool",
    });
    await deleteAllComments(project.id);

    // Optimistic UI
    setProjects((prev) =>
      prev.filter((p) => p.id !== project.id)
    );

    setPreview(null);
  } catch (err) {
    console.error("Delete failed", err);
    alert("Delete failed");
  }
};
const deleteAllComments = async (projectId: string) => {
  const res: any = await client.graphql({
    query: listProjectComments,
    variables: {
      filter: { project_id: { eq: projectId } },
    },
    authMode: "userPool",
  });

  const items = res?.data?.listProjectComments?.items ?? [];

  await Promise.all(
    items.map((c: any) =>
      client.graphql({
        query: deleteProjectComment,
        variables: { input: { id: c.id } },
        authMode: "userPool",
      })
    )
  );
};
const filtered = projects.filter((p) => {
  const matchCategory =
    categories.length === 0 ||
    categories.includes(p.category);

  const matchSearch =
    p.author.toLowerCase().includes(search.toLowerCase());

  return matchCategory && matchSearch;
});


  return (
    <>
      <CssBaseline />
      <Box
              sx={{
                pt: `${APPBAR}px`,
                minHeight: "100vh",
                backgroundImage: "url('/background.svg')",
                backgroundSize: "cover",
              }}
            >
        <Container maxWidth={false} sx={{ mt: 4 }}>
          {/* HEADER */}
          <Box
            sx={{
              mb: 4,
              borderRadius: 3,
              p: 3,
              background:
                "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
              color: "#fff",
            }}
          >
  <Stack
    direction={{ xs: "column", md: "row" }}
    justifyContent="space-between"
    alignItems={{ xs: "flex-start", md: "center" }}
    spacing={3}
  >
    {/* Title */}
    <Box>
      <Typography variant="h4" fontWeight={700}>
        Best of Dentistry Projects
      </Typography>
      <Typography sx={{ opacity: 0.9, mt: 1 }}>
        Hand-picked cases and procedures recommended for you
      </Typography>
    </Box>

    {/* Actions */}
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={2}
      alignItems="center"
    >
      {/* Search */}
      <TextField
        size="small"
        placeholder="Search projects..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{
          minWidth: 220,
          "& .MuiOutlinedInput-root": {
            color: "#fff",
            backgroundColor: "rgba(255,255,255,0.15)",
            borderRadius: 2,
            "& fieldset": {
              borderColor: "rgba(255,255,255,0.3)",
            },
            "&:hover fieldset": {
              borderColor: "#fff",
            },
          },
          "& input::placeholder": {
            color: "rgba(255,255,255,0.8)",
          },
        }}
      />

      <FormControl size="small">
  <Select
    multiple
    value={categories}
        onChange={(e) => {
  const value = e.target.value as string[];

  // Clicked "All"
  if (value.includes("All")) {
    const allSelected =
      categories.length === REAL_CATEGORIES.length;

    setCategories(allSelected ? [] : REAL_CATEGORIES);
    return;
  }

  // Normal category toggle
  setCategories(value);
}}


    renderValue={() =>
  categories.length === REAL_CATEGORIES.length
    ? "All"
    : categories.join(", ")
}
    sx={{
      minWidth: 220,
      background: "rgba(255,255,255,0.15)",
      color: "#fff",
      borderRadius: 2,
      "& .MuiSvgIcon-root": {
        color: "#fff",
      },
      "& fieldset": {
        border: "none",
      },
    }}
    MenuProps={{
      PaperProps: {
        sx: {
          borderRadius: 2,
        },
      },
    }}
  >
    {CATEGORY_OPTIONS.map((option) => (
      <MenuItem key={option} value={option}>
       <Checkbox
  checked={
  option === "All"
    ? categories.length === REAL_CATEGORIES.length
    : categories.includes(option)
}
/>
        <ListItemText primary={option} />
      </MenuItem>
    ))}
  </Select>
</FormControl>
    </Stack>
  </Stack>
</Box>
      {/* Grid */}
      <Grid container spacing={3}>
        {(loading ? Array.from(new Array(4)) : filtered).map((item, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            {loading ? (
              <Skeleton
                variant="rectangular"
                height={260}
                sx={{ borderRadius: 2 }}
              />
            ) : (
              <Card
                sx={{
                  borderRadius: 2,
                  cursor: "pointer",
                  transition: "0.3s",
                  "&:hover": { transform: "translateY(-4px)" },
                }}
                onClick={() => openPreview(item)}
              >
                <CardMedia
                  component="img"
                  height="170"
                  image={item.post_op_image}
                />

                <CardContent>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  >
                    {/* Author */}
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Avatar src={item.avatar} />
                      <Typography variant="body2">
                        {item.author}
                      </Typography>
                    </Stack>

                    {/* Actions */}
                   {/* Actions */}
<Stack direction="row" spacing={1.5} alignItems="center">
  {/* Like */}
  <Stack
    direction="row"
    spacing={0.5}
    alignItems="center"
     onClick={(e) => {
    e.stopPropagation();
    toggleLike(item);
  }}
    sx={{ cursor: "pointer" }}
  >
    {likedMap[item.id] ? (
      <ThumbUpAltIcon
        fontSize="small"
        color="primary"
      />
    ) : (
      <ThumbUpAltOutlinedIcon fontSize="small" />
    )}

    <Typography variant="caption" fontWeight={500}>
      {item.likes}
    </Typography>
  </Stack>

  {/* Views */}
  <Stack direction="row" spacing={0.5} alignItems="center">
    <VisibilityOutlinedIcon fontSize="small" />
    <Typography variant="caption">
      {item.views}
    </Typography>
  </Stack>
</Stack>

                  </Stack>
                </CardContent>
              </Card>
            )}
          </Grid>
        ))}
      </Grid>

    <Dialog
  open={!!preview}
  onClose={() => setPreview(null)}
  maxWidth="lg"
  fullWidth
  scroll="paper"
>
  
  {preview && (() => {
    const isProjectOwner = currentSub === preview.doctor_id;

    return (
    <DialogContent sx={{ p: 0 }}>
    {/* ================= STICKY HEADER ================= */}
<Box
  sx={{
    position: "sticky",
    top: 0,
    zIndex: 10,
    backgroundColor: "#fff",
    borderBottom: "1px solid #eee",
    px: 2,
    py: 1.5,
  }}
>
  <Stack direction="row" alignItems="center">
    {/* Left – Author */}
    <Stack direction="row" spacing={2} alignItems="center">
      <Avatar src={preview.avatar} />
      <Box>
        <Typography fontWeight={700}>
          {preview.author}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          #NeerDentalCase · Chennai
        </Typography>
      </Box>
    </Stack>

    <Box flexGrow={1} />

    {/* Right – Follow Button */}
    {!isProjectOwner && (
  <Button
    variant={isFollowing ? "contained" : "outlined"}
    size="small"
    onClick={() => setIsFollowing((prev) => !prev)}
    sx={{
      textTransform: "none",
      fontWeight: 600,
      borderRadius: 2,
    }}
  >
    {isFollowing ? "Following" : "Follow"}
  </Button>
)}

  <IconButton
    onClick={() => deleteProjectHandler(preview)}
    sx={{
      color: "#ef4444",
      ml: 1,
      "&:hover": {
        backgroundColor: "rgba(239,68,68,0.1)",
      },
    }}
  >
    <DeleteOutlineIcon />
  </IconButton>

  </Stack>
</Box>


      {/* ================= BODY ================= */}
      <Box sx={{ p: 3 }}>
        {/* BEFORE / AFTER */}
        <Typography fontWeight={700} mb={2}>
          Treatment Result
        </Typography>

<Grid container spacing={2} mb={4}>
  <Grid item xs={6}>
    <img
      src={preview.pre_op_image}
      alt="Pre-op"
      style={{ width: "100%", borderRadius: 8 }}
    />
  </Grid>

  <Grid item xs={6}>
    <img
      src={preview.post_op_image}
      alt="Post-op"
      style={{ width: "100%", borderRadius: 8 }}
    />
  </Grid>
</Grid>




        {/* ================= PROJECT DESCRIPTION ROW ================= */}
<Box sx={{ px: 3, pb: 2 }}>
  <Grid container alignItems="flex-start">
    {/* LEFT – DESCRIPTION */}
    <Grid item xs={12} md={9}>
      <Typography fontWeight={700} mb={1}>
        Project Description
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        lineHeight={1.7}
      >
      {preview.description || "No description provided."}
      </Typography>
    </Grid>

    {/* RIGHT – ACTIONS INLINE */}
    <Grid
      item
      xs={12}
      md={3}
      sx={{
        display: "flex",
        justifyContent: { xs: "flex-start", md: "flex-end" },
        mt: { xs: 2, md: 0 },
      }}
    >
      <Stack
        direction="row"
        spacing={2}
        alignItems="center"
      >
        {/* Like */}
        <Stack direction="row" spacing={0.5} alignItems="center">
          <ThumbUpAltOutlinedIcon fontSize="small" />
          <Typography variant="body2">{preview.likes}</Typography>
        </Stack>

        {/* Views */}
        <Stack direction="row" spacing={0.5} alignItems="center">
          <VisibilityOutlinedIcon fontSize="small" />
          <Typography variant="body2">{preview.views}</Typography>
        </Stack>

        {/* Facebook */}
        <IconButton size="small">
          <img
            src="https://cdn-icons-png.flaticon.com/512/733/733547.png"
            width={18}
          />
        </IconButton>

        {/* Instagram */}
        <IconButton size="small">
          <img
            src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png"
            width={18}
          />
        </IconButton>

        {/* Share */}
        <IconButton size="small">
          <img
            src="https://cdn-icons-png.flaticon.com/512/929/929610.png"
            width={18}
          />
        </IconButton>
      </Stack>
    </Grid>
  </Grid>

  {/* FULL WIDTH DIVIDER */}
  <Divider sx={{ mt: 3 }} />
</Box>

        {/* ================= COMMENTS ================= */}
        <Box mt={3}>
          <Typography fontWeight={700} mb={2}>
            Comments
          </Typography>

         {commentsLoading ? (
  <Typography variant="body2">Loading comments...</Typography>
) : comments.length === 0 ? (
  <Typography variant="body2" color="text.secondary">
    No comments yet. Be the first to comment.
  </Typography>
) : (
  <Stack spacing={2}>
  {comments.map((c) => {
    const isOwner = c.user_id === currentSub;

    return (
      <Box
        key={c.id}
        sx={{
          display: "flex",
          gap: 2,
          p: 2,
          borderRadius: 2,
          backgroundColor: "#f9fafb",
          border: "1px solid #e5e7eb",
        }}
      >
        {/* Avatar */}
        <Avatar
          sx={{
            bgcolor: "#6366f1",
            width: 40,
            height: 40,
            fontWeight: 700,
          }}
        >
          {c.user_name?.charAt(0)}
        </Avatar>

        {/* Comment content */}
        <Box flexGrow={1}>
          <Typography fontWeight={600} variant="body2">
            {c.user_name}
          </Typography>

          <Typography
            variant="body2"
            sx={{ mt: 0.5, color: "#374151" }}
          >
            {c.comment}
          </Typography>
        </Box>

        {/* RIGHT COLUMN → Time + Delete */}
        <Stack
          spacing={1}
          alignItems="flex-end"
          sx={{ minWidth: 80 }}
        >
          {/* Time */}
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ whiteSpace: "nowrap" }}
          >
            {timeAgo(c.created_at)}
          </Typography>

          {/* 🗑 Delete – owner only */}
          {isOwner && (
            <IconButton
              size="small"
              onClick={() => deleteComment(c.id)}
              sx={{
                color: "#6b7280",
                "&:hover": { color: "#ef4444" },
              }}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </Box>
    );
  })}
</Stack>


)}

          {/* ================= COMMENT INPUT ================= */}
         <Box mt={3}>
  <Stack
    direction="row"
    spacing={2}
    alignItems="center"
  >
    {/* Doctor Avatar */}
    <Avatar src="/doctor-avatar.png" />

    {/* Input */}
    <TextField
      fullWidth
      size="small"
      placeholder="What are your thoughts on this project?"
      value={commentText}
      onChange={(e) => setCommentText(e.target.value)}
    />

    {/* Send */}
    <IconButton color="primary" onClick={submitComment}>
      <SendIcon />
    </IconButton>
  </Stack>
</Box>

        </Box>
      </Box>
    </DialogContent>
    );
  })()}
</Dialog>


    </Container>
    </Box>
    </>

  );
}
