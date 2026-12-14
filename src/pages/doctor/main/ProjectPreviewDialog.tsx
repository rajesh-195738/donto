import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  Avatar,
  Stack,
  Grid,
  Divider,
  IconButton,
  TextField,
} from "@mui/material";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import SendIcon from "@mui/icons-material/Send";
import { useEffect, useState } from "react";
import { generateClient } from "aws-amplify/api";
import { listProjectComments } from "../../../graphql/queries.js";
import { createProjectComment,deleteProjectComment } from "../../../graphql/mutations.js";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { fetchAuthSession } from "aws-amplify/auth";
import { timeAgo } from "../../../utils/timeAgo";



interface ProjectPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  project: any | null;
}

const ProjectPreviewDialog = ({
  open,
  onClose,
  project,
}: ProjectPreviewDialogProps) => {
  const client = generateClient();
  if (!project) return null;
const [comments, setComments] = useState<any[]>([]);
const [commentText, setCommentText] = useState("");
const [currentSub, setCurrentSub] = useState<string | null>(null);

useEffect(() => {
  const loadSub = async () => {
    const session = await fetchAuthSession();
    const sub = session.tokens?.idToken?.payload?.sub as string | undefined;
    if (sub) setCurrentSub(sub);
  };

  loadSub();
}, []);

const fetchComments = async (projectId: string) => {
  try {

    const res: any = await client.graphql({
      query: listProjectComments,
      variables: {
        filter: {
          project_id: { eq: projectId },
        },
        sortDirection: "DESC",
      },
      authMode: "userPool",
    });

    setComments(res.data.listProjectComments.items || []);
  } catch (err) {
    console.error("Failed to fetch comments", err);
  }
};
useEffect(() => {
  if (open && project?.id) {
    fetchComments(project.id);
  }
}, [open, project?.id]);
const submitComment = async () => {
  if (!commentText.trim() || !project?.id) return;

  const session = await fetchAuthSession();
  const sub = session.tokens?.idToken?.payload?.sub;

  if (!sub) return;

  const role = localStorage.getItem("role") ?? "Doctor";
  const userName =
    localStorage.getItem("doctorName") ||
    localStorage.getItem("clinicName") ||
    "Anonymous";

  await client.graphql({
    query: createProjectComment,
    variables: {
      input: {
        project_id: project.id,
        user_id: sub,          // ✅ IMPORTANT
        user_type: role,
        user_name: userName,
        comment: commentText.trim(),
        created_at: new Date().toISOString(),
      },
    },
    authMode: "userPool",
  });

  setCommentText("");
  fetchComments(project.id);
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

    // Optimistic UI update
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  } catch (err) {
    console.error("Failed to delete comment", err);
  }
};

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      scroll="paper"
    >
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
            <Stack direction="row" spacing={2} alignItems="center">
              <Avatar src={project.doctor_photo} />
              <Box>
                <Typography fontWeight={700}>
                  Dr. {project.doctor_name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  #{project.title}
                </Typography>
              </Box>
            </Stack>

            <Box flexGrow={1} />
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
                src={project.pre_op_image_url}
                alt="Before"
                style={{ width: "100%", borderRadius: 8 }}
              />
            </Grid>
            <Grid item xs={6}>
              <img
                src={project.post_op_image_url}
                alt="After"
                style={{ width: "100%", borderRadius: 8 }}
              />
            </Grid>
          </Grid>

          {/* DESCRIPTION + ACTIONS */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={9}>
              <Typography fontWeight={700} mb={1}>
                Project Description
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                lineHeight={1.7}
              >
                {project.description}
              </Typography>
            </Grid>

            <Grid
              item
              xs={12}
              md={3}
              display="flex"
              justifyContent={{ xs: "flex-start", md: "flex-end" }}
            >
              <Stack direction="row" spacing={2} alignItems="center">
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <ThumbUpAltOutlinedIcon fontSize="small" />
                  <Typography>{project.likes ?? 0}</Typography>
                </Stack>

                <Stack direction="row" spacing={0.5} alignItems="center">
                  <VisibilityOutlinedIcon fontSize="small" />
                  <Typography>{project.views ?? 0}</Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />

         {/* COMMENTS */}
<Typography fontWeight={700} mb={2}>
  Comments
</Typography>

{/* Comment list */}
<Stack spacing={2} mb={3}>
  {comments.length === 0 ? (
    <Typography variant="body2" color="text.secondary">
      No comments yet. Be the first to comment.
    </Typography>
  ) : (
    comments.map((c) => {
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

  {/* Content */}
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

  {/* RIGHT COLUMN (Time + Delete) */}
  <Stack
    spacing={1}
    alignItems="flex-end"
    sx={{ minWidth: 70 }}
  >
    {/* Time */}
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ whiteSpace: "nowrap" }}
    >
      {timeAgo(c.created_at)}
    </Typography>

    {/* Delete (owner only) */}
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
    })
  )}
</Stack>



{/* Input */}
<Stack direction="row" spacing={2} alignItems="center">
  <Avatar />
  <TextField
    fullWidth
    size="small"
    placeholder="What are your thoughts?"
    value={commentText}
    onChange={(e) => setCommentText(e.target.value)}
  />
  <IconButton color="primary" onClick={submitComment}>
    <SendIcon />
  </IconButton>
</Stack>

        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default ProjectPreviewDialog;
