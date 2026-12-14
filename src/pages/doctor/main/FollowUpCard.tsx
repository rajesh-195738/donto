import {
  Paper,
  Typography,
  TextField,
  Box,
  Divider,
  IconButton,
  Chip,
  Stack,
  Avatar,
  Tooltip,
} from "@mui/material";
import PhoneIcon from "@mui/icons-material/Phone";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { LocalizationProvider, DateTimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { format } from "date-fns";
import dayjs, { Dayjs } from "dayjs";

interface FollowUpCardProps {
  item: any;
  state: {
    review: string;
    appointmentDateTime: Dayjs | null;
  };
  onChange: (field: "review" | "appointmentDateTime", value: any) => void;
  onUpdate: () => void;
}

export default function FollowUpCard({
  item,
  state,
  onChange,
  onUpdate,
}: FollowUpCardProps) {
  const steps =
    item.procedure_plan
      ?.split(",")
      .map((s: string) => s.trim())
      .filter(Boolean) || [];

  const isCompleted = steps.length <= 1;
  const progressWidth = isCompleted ? "100%" : "50%";

  const isDirty =
    state.review !== (item.review ?? "") ||
    !state.appointmentDateTime?.isSame(
      dayjs(item.followup_appointment_date_time)
    );

  return (
    <Paper
      sx={{
        p: 3,
        mb: 2.5,
        borderRadius: 3,
        boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
        backgroundColor: "#fff",
      }}
    >
      {/* TOP */}
      <Box display="flex" gap={2}>
        {/* LEFT – CLINIC */}
        <Box width="35%">
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ width: 56, height: 56 }}>
              {item.clinic_name?.[0] ?? "C"}
            </Avatar>

            <Box>
              <Typography fontWeight={700}>
                {item.clinic_name}
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Appointment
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
              Message from Clinic
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {item.review || "—"}
            </Typography>
          </Box>
        </Box>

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
              <Chip
                label={isCompleted ? "Finished" : "Pending"}
                size="small"
                color={isCompleted ? "success" : "warning"}
                sx={{ fontWeight: 600 }}
              />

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

          {/* TIMELINE */}
          <Box mt={2} mb={2}>
            <Box
              sx={{
                position: "relative",
                height: 4,
                borderRadius: 2,
                backgroundColor: "#e0e0e0",
              }}
            >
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

              <Box
                sx={{
                  position: "absolute",
                  left: "100%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  bgcolor: isCompleted
                    ? "success.main"
                    : "warning.main",
                }}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box mt={3} p={2} borderRadius={2} sx={{ backgroundColor: "#eaf6f1" }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Stack direction="row" spacing={1} alignItems="center" flex={1}>
            <Avatar sx={{ bgcolor: "#1e88e5", width: 36, height: 36 }}>
              DR
            </Avatar>

            <TextField
              fullWidth
              size="small"
              label="Message to Clinic"
              value={state.review}
              onChange={(e) =>
                onChange("review", e.target.value)
              }
            />
          </Stack>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DateTimePicker
              value={state.appointmentDateTime}
              onChange={(v) =>
                onChange("appointmentDateTime", v)
              }
              slotProps={{
                textField: { size: "small", sx: { width: 150 } },
              }}
            />
          </LocalizationProvider>

          <Tooltip title="Update Follow Up">
            <IconButton
              disabled={!isDirty}
              onClick={onUpdate}
              sx={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background:
                  "linear-gradient(90deg,#1e88e5,#26c6da)",
                color: "#fff",
                boxShadow: "0 6px 18px rgba(0,0,0,0.2)",
              }}
            >
              <CheckCircleIcon />
            </IconButton>
          </Tooltip>
        </Stack>
      </Box>
    </Paper>
  );
}
