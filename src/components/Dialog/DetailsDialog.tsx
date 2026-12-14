import React from "react";
import { 
  Dialog, 
  DialogActions, 
  DialogContent, 
  DialogTitle, 
  Button, 
  Typography, 
  Box, 
  Divider 
} from "@mui/material";

interface DetailsDialogProps {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
  requestDetails: {
    clinicName: string;
    patient_name: string;
    procedure_plan: string;
    additional_procedure: string;
    equipment: string;
    medical_history: string;
    appointment: string // Add more fields as needed
  } | null;
}

const DetailsDialog: React.FC<DetailsDialogProps> = ({
  open,
  onClose,
  onAccept,
  onDecline,
  requestDetails,
}) => {
  if (!requestDetails) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" sx={{ fontWeight: "bold" }}>
            Request Details
          </Typography>
        </Box>
      </DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ marginBottom: 2 }}>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Clinic Name:</strong> {requestDetails.clinicName}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Appointment Date & Time:</strong> {requestDetails.appointment}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Patient Name:</strong> {requestDetails.patient_name}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Procedure Plan:</strong> {requestDetails.procedure_plan}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Additional Info:</strong> {requestDetails.additional_procedure}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Equipment:</strong> {requestDetails.equipment}
          </Typography>
          <Typography variant="body2" sx={{ marginBottom: 1 }}>
            <strong>Medical History:</strong> {requestDetails.medical_history}
          </Typography>
          
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ padding: "16px", justifyContent: "space-between" }}>
  <Button 
    onClick={onClose} 
    variant="contained" 
    color="primary" 
    sx={{
      backgroundColor: '#6c757d',
      '&:hover': { backgroundColor: '#272729' }
    }}
  >
    Back
  </Button>
  <Box>
    <Button 
      onClick={onAccept} 
      variant="contained" 
      color="success" 
      sx={{ marginRight: 2 }}
    >
      Accept
    </Button>
    <Button 
      onClick={onDecline} 
      variant="contained" 
      color="error"
    >
      Decline
    </Button>
  </Box>
</DialogActions>

    </Dialog>
  );
};

export default DetailsDialog;
