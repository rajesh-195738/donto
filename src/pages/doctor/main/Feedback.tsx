import { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Rating,
  CssBaseline,
  Divider,
  Snackbar,
} from "@mui/material";
import FeedbackIcon from "@mui/icons-material/Feedback";
import SendIcon from "@mui/icons-material/Send";
import { generateClient } from "aws-amplify/api";
import { createSoftwareFeedback } from "../../../graphql/mutations.js";
import { getTTL } from "../../../utils/ttl.js";
const APPBAR = 50;

export default function Feedback() {
    
  const [submitted, setSubmitted] = useState(false);
const client = generateClient({ authMode: "userPool" });
  const [form, setForm] = useState({
    overall: 0,
    likeMost: "",
    improve: "",
  });

  const handleChange = (key: string, value: any) => {
    setForm({ ...form, [key]: value });
  };

  const handleSubmit = async () => {
  try {
    const userId = localStorage.getItem("authUserId");
    const userType = localStorage.getItem("userType");
    const userName = localStorage.getItem("userName");

    if (!userId || !userType) {
      console.error("User not logged in");
      return;
    }

    await client.graphql({
      query: createSoftwareFeedback,
      variables: {
        input: {
          overall: form.overall,
          likeMost: form.likeMost,
          improve: form.improve,
          userId,
          userType,
          userName,
          ttl: getTTL(90), // 90 days TTL
        },
      },
    });

    setSubmitted(true);

    // optional reset
    setForm({
      overall: 0,
      likeMost: "",
      improve: "",
    });
  } catch (err) {
    console.error("Feedback submit failed:", err);
  }
};

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px` }}>
        <Container maxWidth={false} sx={{ mt: 4, mb: 4 }}>
          {/* HEADER */}
          <Paper
            elevation={0}
            sx={{
              mb: 4,
              p: 3,
              borderRadius: 3,
              background:
                "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
              color: "#fff",
            }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              <FeedbackIcon />
              <Typography variant="h5" fontWeight={700}>
                Feedback & Suggestions
              </Typography>
            </Box>
            <Typography sx={{ mt: 1, color: "#dbeafe" }}>
              Your feedback helps us improve your experience
            </Typography>
          </Paper>

          {/* FORM */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 3,
              border: "1px solid #e5e7eb",
            }}
          >
            {/* RATINGS */}
            <Typography fontWeight={600} mb={1}>
              Overall Experience
            </Typography>
            <Rating
              value={form.overall}
              onChange={(_, v) => handleChange("overall", v)}
              size="large"
            />

            <Divider sx={{ my: 3 }} />

          
            {/* TEXT FEEDBACK */}
            <TextField
              label="What did you like the most?"
              multiline
              rows={3}
              fullWidth
              sx={{ mb: 2 }}
              value={form.likeMost}
              onChange={(e) => handleChange("likeMost", e.target.value)}
            />

            <TextField
              label="What can we improve?"
              multiline
              rows={3}
              fullWidth
              sx={{ mb: 2 }}
              value={form.improve}
              onChange={(e) => handleChange("improve", e.target.value)}
            />
            {/* ACTION */}
            <Box mt={3} textAlign="right">
              <Button
                variant="contained"
                size="large"
                endIcon={<SendIcon />}
                onClick={handleSubmit}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  background:
                    "linear-gradient(135deg, #2563eb, #7c3aed)",
                }}
              >
                Submit Feedback
              </Button>
            </Box>
          </Paper>
        </Container>
      </Box>

      <Snackbar
        open={submitted}
        autoHideDuration={3000}
        message="Thank you for your feedback!"
        onClose={() => setSubmitted(false)}
      />
    </>
  );
}
