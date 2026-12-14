import { useEffect, useState } from "react";
import {
  Typography,
  CircularProgress,
  List,
  ListItemButton,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  IconButton,
  Container,
  Button,
  Chip,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

import { generateClient } from "aws-amplify/api";
import type { GraphQLResult } from "@aws-amplify/api";

import GlassCard from "../../../components/ui/GlassCard";

import {
  acceptedByDoctor,
  declinedByDoctor,
  finishedByDoctor,
  followupsByDoctor,
} from "../../../graphql/queries.js";


import Avatar from "@mui/material/Avatar";

const statusConfig = (type: Activity["type"]) => {
  switch (type) {
    case "Follow-up":
      return {
        label: "Follow Ups",
        gradient: "linear-gradient(135deg, #F87140, #FABB58)",
        chipText: "#ffffff",
        titleText: "#c2410c",
      };

    case "Accepted":
      return {
        label: "Accepted",
        gradient: "linear-gradient(135deg, #0AB5CF, #168DEF)",
        chipText: "#ffffff",
        titleText: "#168DEF",
      };

    case "Finished":
      return {
        label: "Finished",
        gradient: "linear-gradient(135deg, #2CAB53, #BCCB0A)",
        chipText: "#ffffff",
        titleText: "#2CAB53",
      };

    case "Declined":
      return {
        label: "Declined",
        gradient: "linear-gradient(135deg, #ED786E, #F23E2E)",
        chipText: "#ffffff",
        titleText: "#F23E2E",
      };

    default:
      return {
        label: type,
        gradient: "linear-gradient(135deg, #e5e7eb, #d1d5db)",
        chipText: "#374151",
        titleText: "#374151",
      };
  }
};



type Activity = {
  type: "Accepted" | "Declined" | "Finished" | "Follow-up";
  request_no?: string;
  clinic_no?: string;
  date: string;
};

const chipColor = (type: Activity["type"]) => {
  switch (type) {
    case "Accepted":
      return "success";
    case "Finished":
      return "primary";
    case "Declined":
      return "error";
    default:
      return "warning";
  }
};

const RecentActivity = () => {
  const client = generateClient();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<Activity | null>(null);

  const doctorNo = localStorage.getItem("authUserId");

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError(false);

      const [
        acceptedRes,
        declinedRes,
        finishedRes,
        followupRes,
      ] = (await Promise.all([
        client.graphql({ query: acceptedByDoctor, variables: { doctor_no: doctorNo }, authMode: "userPool" }),
        client.graphql({ query: declinedByDoctor, variables: { doctor_no: doctorNo }, authMode: "userPool" }),
        client.graphql({ query: finishedByDoctor, variables: { doctor_no: doctorNo }, authMode: "userPool" }),
        client.graphql({ query: followupsByDoctor, variables: { doctor_no: doctorNo }, authMode: "userPool" }),
      ])) as GraphQLResult<any>[];

      const normalize = (items: any[] = [], type: Activity["type"], dateKey: string) =>
        items.map((i) => ({
          type,
          request_no: i.request_no,
          clinic_no: i.clinic_no,
          date: i[dateKey],
        }));

      const combined = [
        ...normalize(acceptedRes.data?.acceptedByDoctor?.items, "Accepted", "accepted_date_time"),
        ...normalize(declinedRes.data?.declinedByDoctor?.items, "Declined", "declined_date_time"),
        ...normalize(finishedRes.data?.finishedByDoctor?.items, "Finished", "finished_date_time"),
        ...normalize(followupRes.data?.followupsByDoctor?.items, "Follow-up", "followup_date_time"),
      ].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      setActivities(combined);
    } catch (err) {
      console.error("Recent activity error", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (doctorNo) fetchActivities();
  }, [doctorNo]);

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight={220}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  /* ================= ERROR ================= */
  if (error) {
    return (
      <Container maxWidth="sm">
        <GlassCard>
          <Box textAlign="center">
            <ErrorOutlineIcon sx={{ fontSize: 52, color: "#ef4444" }} />
            <Typography fontWeight={700} mt={1}>
              Unable to Load Activity
            </Typography>
            <Typography variant="body2" color="text.secondary" mt={1}>
              Please try again.
            </Typography>

            <Button
              onClick={fetchActivities}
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

  /* ================= MAIN ================= */
  return (
    <>
    <Box
  sx={{
    minWidth: 580,          // optional (prevents too narrow)
    maxWidth: 820,          // optional (keeps it clean)
  }}
>
      <GlassCard>
        {activities.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No recent activities found.
          </Typography>
        ) : (
          <List disablePadding>
  {activities.map((a, i) => {
    const status = statusConfig(a.type);

    return (
      <Box key={i}>
        <ListItemButton
          onClick={() => setSelected(a)}
          sx={{
            py: 2,
            px: 1,
            "&:hover": { backgroundColor: "rgba(0,0,0,0.03)" },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2} width="100%">
            {/* STATUS */}
           <Chip
  label={status.label}
  size="small"
  sx={{
    background: status.gradient,   // ✅ MUST use `background`
    color: status.chipText,
    fontWeight: 600,
    minWidth: 96,
    borderRadius: "999px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
  }}
/>


            {/* CENTER */}
            <Box flex={1}>
              <Typography fontWeight={600} sx={{ color: status.titleText }}>
                {a.type}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(a.date).toLocaleDateString()} /{" "}
                {new Date(a.date).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Typography>
            </Box>

            {/* RIGHT */}
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Avatar sx={{ bgcolor: "#0f172a", width: 36, height: 36 }}>
                {a.clinic_no?.[0] || "C"}
              </Avatar>

              <Box>
                <Typography fontWeight={600} fontSize={14}>
                  Clinic {a.clinic_no || "-"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Patient: {a.request_no || "-"}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </ListItemButton>

        <Divider />
      </Box>
    );
  })}
</List>

        )}
      </GlassCard>

      {/* ================= DETAILS DIALOG ================= */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth={false} maxWidth="md">
        <DialogTitle>
          Activity Details
          <IconButton
            onClick={() => setSelected(null)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          {selected && (
            <Stack spacing={2}>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Type
                </Typography>
                <Chip label={selected.type} color={chipColor(selected.type)} />
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  Request Number
                </Typography>
                <Typography fontWeight={600}>
                  {selected.request_no}
                </Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  Date & Time
                </Typography>
                <Typography fontWeight={600}>
                  {new Date(selected.date).toLocaleString()}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
      </Dialog>
      </Box>
    </>
  );
};

export default RecentActivity;
