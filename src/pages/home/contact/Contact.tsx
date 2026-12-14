import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  Divider,
  Stack,
  IconButton,
} from "@mui/material";
import { useState } from "react";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { generateClient } from "aws-amplify/api";
import { createContactMessage } from "../../../graphql/mutations.js";
import { pushGTMEvent } from "../../../analytics/gtm";
export default function Contact() {
  const client = generateClient();

const [name, setName] = useState("");
const [email, setEmail] = useState("");
const [subject, setSubject] = useState("");
const [message, setMessage] = useState("");
const [loading, setLoading] = useState(false);
const handleSubmit = async () => {
  if (!name || !email || !message) return;

  try {
    setLoading(true);

    await client.graphql({
      query: createContactMessage,
      variables: {
        input: {
          name,
          email,
          subject,
          message,
          status: "new",
        },
      },
    });
    // GTM conversion event
pushGTMEvent("generate_lead", {
  form_name: "contact",
  source_page: window.location.pathname,
});
    // reset form
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");

    alert("Message sent successfully!");
  } catch (err) {
    console.error(err);
    alert("Failed to send message");
  } finally {
    setLoading(false);
  }
};

  return (
    <Box minHeight="100vh" bgcolor="#fff">
      {/* ================= HERO ================= */}
      <Box
        sx={{
          py: { xs: 8, md: 12 },
          textAlign: "center",
          background:
            "linear-gradient(135deg,#eff6ff 0%,#ffffff 50%,#f5f3ff 100%)",
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h3" fontWeight={800}>
            Get in&nbsp;
            <Box
              component="span"
              sx={{
                background: "linear-gradient(90deg,#2563eb,#7c3aed)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Touch
            </Box>
          </Typography>

          <Typography
            sx={{
              mt: 2,
              fontSize: 18,
              color: "text.secondary",
            }}
          >
            We’d love to hear from you. Reach out to us anytime and our team will
            respond quickly.
          </Typography>
        </Container>
      </Box>

      {/* ================= CONTENT ================= */}
      <Container maxWidth="lg" sx={{ py: 10 }}>
        <Grid container spacing={6}>
          {/* ================= FORM ================= */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                p: 4,
                height: "100%",
                borderRadius: "20px",
                border: "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
              }}
            >
              <Typography fontSize={20} fontWeight={700}>
                Send us a message
              </Typography>
              <Typography
                fontSize={14}
                color="text.secondary"
                sx={{ mt: 1, mb: 3 }}
              >
                Fill out the form and we’ll get back to you shortly.
              </Typography>

              <Stack spacing={2.5}>
                <TextField
  fullWidth
  label="Name"
  required
  value={name}
  onChange={(e) => setName(e.target.value)}
/>

<TextField
  fullWidth
  label="Email"
  required
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>

<TextField
  fullWidth
  label="Subject"
  value={subject}
  onChange={(e) => setSubject(e.target.value)}
/>

<TextField
  fullWidth
  label="Message"
  multiline
  rows={4}
  required
  value={message}
  onChange={(e) => setMessage(e.target.value)}
/>

<Button
  size="large"
  variant="contained"
  disabled={loading}
  onClick={handleSubmit}
>
  {loading ? "Sending..." : "Send Message"}
</Button>

              </Stack>
            </Paper>
          </Grid>

          {/* ================= INFO ================= */}
          <Grid item xs={12} md={6}>
            <Paper
              elevation={0}
              sx={{
                p: 4,
                height: "100%",
                borderRadius: "20px",
                border: "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
              }}
            >
              <Typography fontSize={20} fontWeight={700}>
                Contact Information
              </Typography>

              <Stack spacing={3} sx={{ mt: 3 }}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <EmailIcon color="primary" />
                  <Typography>info@donto.in</Typography>
                </Stack>

                <Divider />

                <Stack direction="row" spacing={2} alignItems="center">
                  <PhoneIcon color="primary" />
                  <Typography>+91 98843 58810</Typography>
                </Stack>

                <Divider />

                <Stack direction="row" spacing={2} alignItems="flex-start">
                  <LocationOnIcon color="primary" sx={{ mt: 0.3 }} />
                  <Typography>
                    99/235, Paper Mills Road,
                    <br />
                    Perambur, Chennai,
                    <br />
                    Tamil Nadu 600011, India
                  </Typography>
                </Stack>
              </Stack>

              {/* SOCIAL */}
              <Box sx={{ mt: 4 }}>
                <Typography
                  fontSize={14}
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Follow us
                </Typography>

                <Stack direction="row" spacing={1}>
                  {[FacebookIcon, TwitterIcon, LinkedInIcon, InstagramIcon].map(
                    (Icon, i) => (
                      <IconButton
                        key={i}
                        sx={{
                          border: "1px solid rgba(0,0,0,0.08)",
                          "&:hover": {
                            background:
                              "linear-gradient(90deg,#2563eb,#7c3aed)",
                            color: "#fff",
                          },
                        }}
                      >
                        <Icon />
                      </IconButton>
                    )
                  )}
                </Stack>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
