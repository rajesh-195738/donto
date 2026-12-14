import {
  Box,
  Stack,
  Typography,
  Divider,
  Button,
  CircularProgress,
} from "@mui/material";
import DirectionsIcon from "@mui/icons-material/Directions";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";

type Request = {
  id: string;
  request_no?: string;
  clinic_no?: string;
  patient_name?: string;
  specialist_in?: string | string[];
  procedure_plan?: string | string[];
  additional_procedure?: string;
  equipment?: string;
  medical_history?: string;
  appointment_date_time?: string;
  gps_location?: any;
  address?: string;
  lat?: number;
  lng?: number;
  clinicName?: string;
  distanceKm?: number;
};

function normalizeList(input?: string | string[]) {
  if (!input) return "";
  if (Array.isArray(input)) return input.join(", ");
  return input.replace(/{|}/g, "").replace(/"/g, "").split(",").join(", ");
}

export default function RequestDetails({
  req,
  onNavigate,
  onAccept,
  onDecline,
  busy,
}: {
  req: Request;
  clinicName?: string;
  onNavigate: (lat: number, lng: number) => void;
  onAccept: (req: Request) => void;
  onDecline: (req: Request) => void;
  busy?: boolean;
}) {
  const specialist = normalizeList(req.specialist_in);
  const plan = normalizeList(req.procedure_plan);

  const lat = req.lat ?? req.gps_location?.lat ?? req.gps_location?.y;
  const lng = req.lng ?? req.gps_location?.lng ?? req.gps_location?.x;
  const formatDateTime = (dateTimeString?: string) => {
  if (!dateTimeString) return { date: "", time: "" };
  try {
    const d = new Date(dateTimeString);
    const day = d.getDate();
    const month = d.toLocaleDateString("en-US", { month: "short" });
    const time = d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return { date: `${day}-${month}`, time };
  } catch {
    return { date: dateTimeString, time: "" };
  }
};

  return (
    <Box sx={{ p: 2 }}>
     
      <Box
  sx={{
    mt: 0,
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 2,
  }}>
  {/* Left block: Clinic + Req.No */}
  <Box sx={{ minWidth: 0 }}>
    <Typography variant="h5" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
      {req.clinicName ?? req.clinic_no}
    </Typography>
  </Box>

  {/* Right block: Appointment mini card */}
  {req.appointment_date_time && (() => {
    const { date, time } = formatDateTime(req.appointment_date_time);
    return (
      <Box
        sx={{
          border: '2px solid #073159',
          borderRadius: 1.5,
          p: '10px 14px',
          textAlign: 'center',
          minWidth: 140,
          flexShrink: 0,
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontWeight: 700, color: '#777', display: 'block', mb: 0.5 }}
        >
          Appointment
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', lineHeight: 1.2 }}>
          {date}
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', lineHeight: 1.2 }}>
          {time}
        </Typography>
      </Box>
    );
  })()}
</Box>
    

      <Divider sx={{ my: 2 }} />

      <Stack spacing={1.2}>
        {req.patient_name && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              PATIENT
            </Typography>
            <Typography variant="body2">{req.patient_name}</Typography>
          </Box>
        )}

        {specialist && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              SPECIALIST IN
            </Typography>
            <Typography variant="body2">{specialist}</Typography>
          </Box>
        )}

        {plan && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              PROCEDURE PLAN
            </Typography>
            <Typography variant="body2">{plan}</Typography>
          </Box>
        )}

        {req.additional_procedure && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              ADDITIONAL PROCEDURE
            </Typography>
            <Typography variant="body2">{req.additional_procedure}</Typography>
          </Box>
        )}

        {req.equipment && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              EQUIPMENT
            </Typography>
            <Typography variant="body2">{req.equipment}</Typography>
          </Box>
        )}

        {req.medical_history && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: "#666" }}>
              MEDICAL HISTORY
            </Typography>
            <Typography variant="body2">{req.medical_history}</Typography>
          </Box>
        )}
      </Stack>

      <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
        <Button
          variant="outlined"
          startIcon={<DirectionsIcon />}
          onClick={() => lat && lng && onNavigate(lat, lng)}
          disabled={!lat || !lng}
        >
          Navigate
        </Button>
        <Button
          variant="contained"
          color="success"
          startIcon={busy ? <CircularProgress size={18} /> : <CheckCircleIcon />}
          onClick={() => onAccept(req)}
          disabled={busy}
        >
          Accept
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={busy ? <CircularProgress size={18} /> : <CancelIcon />}
          onClick={() => onDecline(req)}
          disabled={busy}
        >
          Decline
        </Button>
      </Stack>
    </Box>
  );
}
