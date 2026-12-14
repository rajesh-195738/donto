import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  Typography,
} from "@mui/material";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import EmailIcon from "@mui/icons-material/Email";
import PrivacyTipIcon from "@mui/icons-material/PrivacyTip";
import PhoneAndroidIcon from "@mui/icons-material/PhoneAndroid";

const DeleteAccount = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg,#f8fbff,#eef5ff)",
        py: 8,
      }}
    >
      <Container maxWidth="md">
        <Card
          elevation={8}
          sx={{
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: "linear-gradient(90deg,#2563eb,#4f46e5)",
              color: "#fff",
              py: 5,
              px: 4,
              textAlign: "center",
            }}
          >
            <DeleteForeverIcon sx={{ fontSize: 70, mb: 2 }} />

            <Typography variant="h3" fontWeight={700}>
              Delete Your Donto Account
            </Typography>

            <Typography mt={2} sx={{ opacity: 0.95 }}>
              Information about permanently deleting your Donto account and
              associated data.
            </Typography>
          </Box>

          <CardContent sx={{ p: 5 }}>
            <Typography variant="h5" fontWeight={700} gutterBottom>
              Delete your account from the Donto App
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              You can permanently delete your account directly from within the
              Donto mobile application.
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" fontWeight={700}>
              Steps
            </Typography>

            <Box component="ol" sx={{ pl: 3, mt: 2 }}>
              <li>
                <Typography>
                  Open the <strong>Donto</strong> mobile application.
                </Typography>
              </li>

              <li>
                <Typography>
                  Login to your account.
                </Typography>
              </li>

              <li>
                <Typography>
                  Navigate to <strong>Profile</strong>.
                </Typography>
              </li>

              <li>
                <Typography>
                  Tap <strong>Edit Profile</strong>.
                </Typography>
              </li>

              <li>
                <Typography>
                  Tap <strong>Delete Doctor Account</strong>.
                </Typography>
              </li>

              <li>
                <Typography>
                  Confirm the deletion request.
                </Typography>
              </li>
            </Box>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={700}>
              What happens after deletion?
            </Typography>

            <Box component="ul" sx={{ pl: 3, mt: 2 }}>
              <li>
                <Typography>
                  Your account will be permanently deleted.
                </Typography>
              </li>

              <li>
                <Typography>
                  Your profile information will be removed.
                </Typography>
              </li>

              <li>
                <Typography>
                  Your uploaded content associated with your account will be
                  removed.
                </Typography>
              </li>

              <li>
                <Typography>
                  You will no longer be able to access your account.
                </Typography>
              </li>
            </Box>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={700}>
              Data Retention
            </Typography>

            <Typography color="text.secondary" mt={2}>
              After your account deletion request is processed, your personal
              information is permanently removed from our active systems. Some
              information may be retained for a limited period only when
              required by applicable laws, fraud prevention, dispute resolution,
              or security purposes.
            </Typography>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" fontWeight={700}>
              Need Help?
            </Typography>

            <Typography mt={2} color="text.secondary">
              If you are unable to access your account and wish to request
              deletion, please contact our support team.
            </Typography>

            <Box mt={3}>
              <Button
                variant="contained"
                startIcon={<EmailIcon />}
                href="mailto:support@donto.in"
                sx={{
                  mr: 2,
                  textTransform: "none",
                }}
              >
                support@donto.in
              </Button>

              <Button
                variant="outlined"
                startIcon={<PrivacyTipIcon />}
                href="/privacy-policy"
                sx={{
                  textTransform: "none",
                }}
              >
                Privacy Policy
              </Button>
            </Box>

            <Divider sx={{ my: 4 }} />

            <Box textAlign="center">
              <PhoneAndroidIcon
                sx={{
                  fontSize: 45,
                  color: "#2563eb",
                }}
              />

              <Typography mt={2} fontWeight={700}>
                Donto
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default DeleteAccount;