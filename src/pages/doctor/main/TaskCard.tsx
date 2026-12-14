import {
  Paper,
  Typography,
  Box,
  IconButton,
  Chip,
} from "@mui/material";
import DirectionsIcon from "@mui/icons-material/Directions";
import { format } from "date-fns";

interface TaskCardProps {
  task: any;
  onOpen: () => void;
  onDirections: () => void;
}

export default function TaskCard({
  task,
  onOpen,
  onDirections,
}: TaskCardProps) {
  return (
    <Paper
      elevation={0}
      onClick={onOpen}
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 2,
        cursor: "pointer",
        backdropFilter: "blur(10px)",
        background: "rgba(255,255,255,0.85)",
        border: "1px solid rgba(0,0,0,0.08)",
        transition: "all 0.25s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.12)",
        },
      }}
    >
      <Box display="flex" justifyContent="space-between" gap={2}>
        {/* LEFT */}
        <Box flex={1}>
          <Box display="flex" alignItems="center" gap={1} mb={0.5}>
            <Typography fontWeight={600}>
              {task.clinic_name}
            </Typography>

            <Chip
              size="small"
              label="Upcoming"
              color="primary"
              variant="outlined"
            />
          </Box>

          <Typography variant="body2" color="text.secondary">
            Patient: {task.patient_name}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Procedure: {task.procedure_plan}
          </Typography>
        </Box>

        {/* RIGHT */}
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          gap={0.5}
        >
          <IconButton
            color="warning"
            onClick={(e) => {
              e.stopPropagation();
              onDirections();
            }}
          >
            <DirectionsIcon />
          </IconButton>

          <Typography variant="caption">
            {format(new Date(task.appointment_date_time), "hh:mm a")}
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
}
