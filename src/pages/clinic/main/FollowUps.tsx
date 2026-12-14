import { useEffect, useState, useMemo } from "react";
import {
  Paper,
  Typography,
  TextField,
  Box,
  Divider,
  IconButton,
} from "@mui/material";
import Chip from "@mui/material/Chip";
import { format } from "date-fns";
import dayjs, { Dayjs } from "dayjs";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { generateClient } from "@aws-amplify/api";
import Avatar from "@mui/material/Avatar";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import PhoneIcon from "@mui/icons-material/Phone";


import { listFollowups, newRequestByRequestNo } from "../../../graphql/queries.js";
import { updateFollowup } from "../../../graphql/mutations.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";


interface FollowUpsProps {
  selectedDate: string;
}

interface FormState {
  review: string;
  appointmentDateTime: Dayjs | null;
}

export default function FollowUps({ selectedDate }: FollowUpsProps) {
  const [data, setData] = useState<any[]>([]);
  const [formState, setFormState] = useState<Record<string, FormState>>({});
  const client = generateClient();
const requestCache = new Map<string, any>();
  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  // --------------------------------------------------
  // Fetch Followups + Join Request
  // --------------------------------------------------
const fetchData = async () => {
  const isoDate = selectedDate.split("T")[0];

  try {
    const res: any = await client.graphql({
      query: listFollowups,
      variables: {
        filter: {
          followup_appointment_date_time: { beginsWith: isoDate },
        },
      },
      authMode: "userPool",
    });

    const followups = res?.data?.listFollowups?.items ?? [];

    const enriched = (
      await Promise.all(
        followups.map(async (f: any) => {
          try {
            // 🔓 decrypt followup
            const decryptedFollowup = await decryptPayload(f);
            const requestNo = decryptedFollowup.request_no;

            // 🧠 REQUEST CACHE
            let requestData = requestCache.get(requestNo);

            if (!requestData) {
              const reqRes: any = await client.graphql({
                query: newRequestByRequestNo,
                variables: { request_no: requestNo },
                authMode: "userPool",
              });

              const requestItem =
                reqRes?.data?.newRequestByRequestNo?.items?.[0];

              if (!requestItem) return null;

              requestData = await decryptPayload(requestItem);
              requestCache.set(requestNo, requestData);
            }

            return {
              ...decryptedFollowup,
              patient_name: requestData.patient_name,
              procedure_plan: requestData.procedure_plan,
            };
          } catch (e) {
            console.warn("Followup enrich failed", e);
            return null;
          }
        })
      )
    ).filter(Boolean);

    setData(enriched);

    // 🧠 Initialize per-item form state
    const init: Record<string, FormState> = {};
    enriched.forEach((i: any) => {
      init[i.id] = {
        review: i.review ?? "",
        appointmentDateTime: i.followup_appointment_date_time
          ? dayjs(i.followup_appointment_date_time)
          : null,
      };
    });

    setFormState(init);
  } catch (err) {
    console.error("Fetch followups failed", err);
  }
};


  // --------------------------------------------------
  // Update Followup
  // --------------------------------------------------
  const handleUpdate = async (id: string) => {
    const state = formState[id];
    if (!state) return;

    try {
      await client.graphql({
        query: updateFollowup,
        variables: {
          input: {
            id,
            review: state.review,
            ...(state.appointmentDateTime && {
              followup_appointment_date_time:
                state.appointmentDateTime.toISOString(),
            }),
            followup_status: true,
          },
        },
        authMode: "userPool",
      });

      fetchData();
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  // --------------------------------------------------
  // Group by date
  // --------------------------------------------------
  const groupedData = useMemo(() => {
    return data.reduce((acc: any, item: any) => {
      if (!item.followup_appointment_date_time) return acc;

      const date = format(
        new Date(item.followup_appointment_date_time),
        "dd-MMM-yyyy"
      );

      acc[date] = acc[date] || [];
      acc[date].push(item);
      return acc;
    }, {});
  }, [data]);

  return Object.keys(groupedData).length ? (
    <Box sx={{ maxHeight: 350, overflowY: "auto", pr: 1 }}>
      {Object.entries(groupedData).map(([date, items]: any) => (
        <Box key={date} mb={3}>
         {items.map((item: any) => {
  const state = formState[item.id] ?? {
    review: "",
    appointmentDateTime: null,
  };
const isDirty =
  state.review !== item.review ||
  !state.appointmentDateTime?.isSame(
    dayjs(item.followup_appointment_date_time)
  );

  // ---------------------------------------------
  // SHARED BUSINESS LOGIC (ONE SOURCE OF TRUTH)
  // ---------------------------------------------
  const steps =
    item.procedure_plan
      ?.split(",")
      .map((s: string) => s.trim())
      .filter(Boolean) || [];

  // Single procedure => treatment completed
  const isCompleted = steps.length <= 1;
  const progressWidth = isCompleted ? "100%" : "50%";

  const startLabel = steps[0] || "Procedure Completed";
  const endLabel =
    steps.length > 1 ? steps[steps.length - 1] : "Completed";

  return (
    <Paper
      key={item.id}
      sx={{
        p: 3,
        mb: 2.5,
        borderRadius: 3,
        boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
        backgroundColor: "#fff",
      }}
    >
      {/* TOP SECTION */}
      <Box display="flex" gap={2}>
        {/* LEFT – DOCTOR */}
        <Box width="35%">
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              src={item.doctor_photo}
              sx={{ width: 56, height: 56 }}
            >
              D
            </Avatar>

            <Box>
              <Typography fontWeight={700}>
                {item.doctor_name ?? "Doctor"}
              </Typography>

              {/* Appointment / Review switch */}
              <Typography variant="caption" color="text.secondary">
                {isCompleted ? "Review:" : "Appointment:"}
              </Typography>

              <Typography variant="body2">
                {format(
                  new Date(item.followup_appointment_date_time),
                  "dd-MMM-yyyy hh:mm a"
                )}
              </Typography>
            </Box>
          </Stack>

          <Box mt={2}>
            <Typography fontWeight={600} mb={0.5}>
              Review
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {state.review || "—"}
            </Typography>
          </Box>
        </Box>

        {/* DIVIDER */}
        <Divider orientation="vertical" flexItem />

        {/* RIGHT – PATIENT */}
        <Box flex={1}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
          >
            <Typography fontWeight={700}>
              Patient: {item.patient_name}
            </Typography>

           
            <Stack direction="row" spacing={1} alignItems="center">
  {/* STATUS CHIP */}
  <Chip
    label={isCompleted ? "Finished" : "Pending"}
    size="small"
    color={isCompleted ? "success" : "warning"}
    sx={{ fontWeight: 600 }}
  />

  {/* CALL ICON */}
  <IconButton
    sx={{
      border: "1px solid #4caf50",
      color: "#4caf50",
    }}
  >
    <PhoneIcon fontSize="small" />
  </IconButton>
</Stack>

          </Stack>

          {/* FOLLOW-UP TIMELINE */}
          <Box mt={2} mb={2}>
            {/* LINE */}
            <Box
              sx={{
                position: "relative",
                height: 4,
                borderRadius: 2,
                backgroundColor: "#e0e0e0",
              }}
            >
              {/* PROGRESS */}
              <Box
                sx={{
                  position: "absolute",
                  left: 0,
                  width: progressWidth,
                  height: "100%",
                  backgroundColor: "#4caf50",
                  borderRadius: 2,
                }}
              />

              {/* START DOT */}
              <Box
                sx={{
                  position: "absolute",
                  left: "0%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  bgcolor: "success.main",
                }}
              />

              {/* MIDDLE DOT – ONLY IF NOT COMPLETED */}
              {!isCompleted && (
                <Box
  sx={{
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    width: 12,
    height: 12,
    borderRadius: "50%",
    bgcolor: "warning.main",
    zIndex: 2,

    "::after": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "50%",
      bgcolor: "warning.main",
      animation: "pulse 1.6s ease-out infinite",
      opacity: 0.6,
    },

    "@keyframes pulse": {
      "0%": { transform: "scale(1)", opacity: 0.6 },
      "70%": { transform: "scale(2.2)", opacity: 0 },
      "100%": { transform: "scale(2.2)", opacity: 0 },
    },
  }}
/>

              )}

              {/* END DOT */}
             <Box
  sx={{
    position: "absolute",
    left: "100%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    width: 12,
    height: 12,
    borderRadius: "50%",
    bgcolor: isCompleted ? "success.main" : "warning.main",
  }}
/>

            </Box>

            {/* LABELS */}
            <Stack direction="row" justifyContent="space-between" mt={1}>
              <Typography variant="body2" fontWeight={600}>
                {startLabel}
              </Typography>

              <Typography variant="body2" fontWeight={600}>
                {endLabel}
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        mt={3}
        p={2}
        borderRadius={2}
        sx={{ backgroundColor: "#eaf6f1" }}
      >
        <Stack direction="row" spacing={2} alignItems="center">
          {/* MESSAGE */}
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flex={1}
          >
            <Avatar sx={{ bgcolor: "#1e88e5", width: 36, height: 36 }}>
              SD
            </Avatar>

            <TextField
              fullWidth
              size="small"
              label="Message to Dr"
              value={state.review}
              onChange={(e) =>
                setFormState((p) => ({
                  ...p,
                  [item.id]: {
                    ...p[item.id],
                    review: e.target.value,
                  },
                }))
              }
            />
          </Stack>

          {/* DATE */}
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              value={state.appointmentDateTime}
              onChange={(v) =>
                setFormState((p) => ({
                  ...p,
                  [item.id]: {
                    ...p[item.id],
                    appointmentDateTime: v,
                  },
                }))
              }
              slotProps={{
                textField: {
                  size: "small",
                  sx: { width: 150 },
                },
              }}
            />
          </LocalizationProvider>

          {/* UPDATE ICON */}
          <Tooltip title="Update Follow Up">
            <IconButton disabled={!isDirty} 
              onClick={() => handleUpdate(item.id)}
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background:
                  "linear-gradient(90deg,#1e88e5,#26c6da)",
                color: "#fff",
                boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
                "&:hover": {
                  background:
                    "linear-gradient(90deg,#1976d2,#26c6da)",
                },
              }}
            >
              <CheckCircleIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Paper>
  );
})}

        </Box>
      ))}
    </Box>
  ) : (
    <Paper sx={{ p: 4, textAlign: "center", opacity: 0.7 }}>
  <Typography>No follow-ups scheduled for this day</Typography>
</Paper>

  );
}
