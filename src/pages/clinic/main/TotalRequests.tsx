import { useEffect, useState } from "react";
import {
  TableRow,
  TableCell,
  IconButton,
  TextField,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Typography,
  CircularProgress,
} from "@mui/material";

import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";

import { generateClient } from "@aws-amplify/api";
import { listNewRequests } from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

import GlassCard from "../../../components/ui/GlassCard";
import GlassTable from "../../../components/ui/GlassTable";

const TotalRequests = () => {
  const client = generateClient();

  const [requests, setRequests] = useState<any[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);

  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [openDetailDialog, setOpenDetailDialog] = useState(false);
  const [openActionDialog, setOpenActionDialog] = useState(false);
  const [actionType, setActionType] =
    useState<"approve" | "reject" | null>(null);

  /* ================= FETCH ================= */
  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res: any = await client.graphql({
        query: listNewRequests,
        authMode: "userPool",
      });

      const items = res?.data?.listNewRequests?.items || [];

      const decrypted = await Promise.all(
        items.map(async (item: any) => {
          const req = await decryptPayload(item).catch(() => item);
          return {
            id: req.id,
            requestNo: req.request_no || "",
            clinicNo: req.clinic_no || "",
            doctorId: req.doctor_id || "",
            patientName: req.patient_name || "Unknown",
            specialization: req.specialist_in || "",
            procedurePlan: req.procedure_plan || "",
            additionalProcedure: req.additional_procedure || "",
            equipment: req.equipment || "",
            medicalHistory: req.medical_history || "",
            status: req.request_status || "pending",
            requestDate: req.request_date_time || req.createdAt,
            appointmentDateTime: req.appointment_date_time || "",
            gpsLocation: req.gps_location || "",
            privateRequest: req.private_request || false,
            doctorName: req.doctor_name || "Unknown",
          };
        })
      );

      setRequests(decrypted);
      setFilteredRequests(decrypted);
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
    setLoading(false);
  };

  /* ================= SEARCH ================= */
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    setFilteredRequests(
      requests.filter(
        (r) =>
          r.patientName.toLowerCase().includes(term) ||
          r.doctorName.toLowerCase().includes(term) ||
          r.specialization.toLowerCase().includes(term) ||
          r.requestNo.toLowerCase().includes(term)
      )
    );
  };

  /* ================= ACTIONS ================= */
  const handleConfirmAction = () => {
    const newStatus = actionType === "approve" ? "approved" : "rejected";

    setRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id ? { ...r, status: newStatus } : r
      )
    );
    setFilteredRequests((prev) =>
      prev.map((r) =>
        r.id === selectedRequest.id ? { ...r, status: newStatus } : r
      )
    );

    setOpenActionDialog(false);
    setSelectedRequest(null);
    setActionType(null);
  };

  /* ================= HELPERS ================= */
  const getStatusChip = (status: string) => {
    const map: any = {
      pending: { label: "Pending", color: "warning" },
      approved: { label: "Approved", color: "success" },
      rejected: { label: "Rejected", color: "error" },
    };
    return map[status] || { label: status, color: "default" };
  };

  const formatDate = (date: string) =>
    date ? new Date(date).toLocaleDateString("en-IN") : "N/A";

  /* ================= UI ================= */
  return (
    <>
      <GlassCard>
        {/* SEARCH */}
        <Box sx={{ display: "flex", gap: 2, mb: 2 }}>
          <SearchIcon />
          <TextField
            placeholder="Search requests..."
            value={searchTerm}
            onChange={handleSearch}
            size="small"
            fullWidth
          />
        </Box>

        {/* TABLE */}
        <GlassTable
          headers={[
            "Request No",
            "Patient",
            "Doctor",
            "Specialization",
            "Status",
            "Request Date",
            "Actions",
          ]}
        >
          {loading ? (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                <CircularProgress />
              </TableCell>
            </TableRow>
          ) : filteredRequests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                No requests found
              </TableCell>
            </TableRow>
          ) : (
            filteredRequests.map((req) => (
              <TableRow
                key={req.id}
                sx={{
                  "&:hover": {
                    backgroundColor: "rgba(59,130,246,0.06)",
                  },
                }}
              >
                <TableCell>{req.requestNo}</TableCell>
                <TableCell>{req.patientName}</TableCell>
                <TableCell>{req.doctorName}</TableCell>
                <TableCell>{req.specialization}</TableCell>
                <TableCell>
                  <Chip
                    label={getStatusChip(req.status).label}
                    color={getStatusChip(req.status).color}
                    size="small"
                  />
                </TableCell>
                <TableCell>{formatDate(req.requestDate)}</TableCell>
                <TableCell>
                  <IconButton
                    onClick={() => {
                      setSelectedRequest(req);
                      setOpenDetailDialog(true);
                    }}
                  >
                    <VisibilityIcon />
                  </IconButton>

                  {req.status === "pending" && (
                    <>
                      <IconButton
                        onClick={() => {
                          setSelectedRequest(req);
                          setActionType("approve");
                          setOpenActionDialog(true);
                        }}
                        sx={{ color: "#22c55e" }}
                      >
                        <CheckIcon />
                      </IconButton>

                      <IconButton
                        onClick={() => {
                          setSelectedRequest(req);
                          setActionType("reject");
                          setOpenActionDialog(true);
                        }}
                        sx={{ color: "#ef4444" }}
                      >
                        <CloseIcon />
                      </IconButton>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </GlassTable>
      </GlassCard>

      {/* ===== DETAILS GLASS DIALOG ===== */}
     <Dialog
  open={openDetailDialog}
  onClose={() => setOpenDetailDialog(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    sx: {
      borderRadius: "16px",
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      backgroundColor: "rgba(255,255,255,0.92)",
      border: "1px solid rgba(0,0,0,0.08)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
      overflow: "hidden",
    },
  }}
>
  {/* ===== GLASS HEADER ===== */}
  <DialogTitle
    sx={{
      px: 3,
      py: 2,
      fontWeight: 700,
      fontSize: "1rem",
      color: "#1e293b",
      borderBottom: "1px solid rgba(0,0,0,0.06)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: "rgba(255,255,255,0.75)",
      backdropFilter: "blur(12px)",
    }}
  >
    Request Details

    <IconButton
      onClick={() => setOpenDetailDialog(false)}
      sx={{
        width: 36,
        height: 36,
        borderRadius: "10px",
        backgroundColor: "rgba(59,130,246,0.08)",
        border: "1px solid rgba(59,130,246,0.15)",
        color: "#1e3a8a",
        "&:hover": {
          backgroundColor: "rgba(59,130,246,0.15)",
        },
      }}
    >
      <CloseIcon />
    </IconButton>
  </DialogTitle>

  {/* ===== GLASS CONTENT ===== */}
  <DialogContent
    sx={{
      p: 3,
      backgroundColor: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(10px)",
    }}
  >
    {selectedRequest && (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Typography><b>Patient:</b> {selectedRequest.patientName}</Typography>
        <Typography><b>Doctor:</b> {selectedRequest.doctorName}</Typography>
        <Typography><b>Specialization:</b> {selectedRequest.specialization}</Typography>
        <Typography><b>Procedure:</b> {selectedRequest.procedurePlan}</Typography>
        <Typography><b>Equipment:</b> {selectedRequest.equipment}</Typography>
        <Typography><b>Medical History:</b> {selectedRequest.medicalHistory}</Typography>
        <Typography><b>Request Date:</b> {formatDate(selectedRequest.requestDate)}</Typography>
        <Typography><b>Appointment:</b> {formatDate(selectedRequest.appointmentDateTime)}</Typography>
        <Typography>
          <b>Status:</b>{" "}
          <Chip
            label={getStatusChip(selectedRequest.status).label}
            color={getStatusChip(selectedRequest.status).color}
            size="small"
          />
        </Typography>
      </Box>
    )}
  </DialogContent>
</Dialog>


      {/* ===== ACTION GLASS DIALOG ===== */}
     <Dialog
  open={openActionDialog}
  onClose={() => setOpenActionDialog(false)}
  PaperProps={{
    sx: {
      borderRadius: "16px",
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      backgroundColor: "rgba(255,255,255,0.92)",
      border: "1px solid rgba(0,0,0,0.08)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.18)",
      overflow: "hidden",
    },
  }}
>
  {/* ===== HEADER ===== */}
  <DialogTitle
    sx={{
      px: 3,
      py: 2,
      fontWeight: 700,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottom: "1px solid rgba(0,0,0,0.06)",
      backgroundColor: "rgba(255,255,255,0.75)",
      backdropFilter: "blur(12px)",
    }}
  >
    {actionType === "approve" ? "Approve Request" : "Reject Request"}

    <IconButton
      onClick={() => setOpenActionDialog(false)}
      sx={{
        width: 36,
        height: 36,
        borderRadius: "10px",
        backgroundColor: "rgba(59,130,246,0.08)",
        border: "1px solid rgba(59,130,246,0.15)",
        color: "#1e3a8a",
        "&:hover": {
          backgroundColor: "rgba(59,130,246,0.15)",
        },
      }}
    >
      <CloseIcon />
    </IconButton>
  </DialogTitle>

  {/* ===== CONTENT ===== */}
  <DialogContent
    sx={{
      px: 3,
      py: 2,
      backgroundColor: "rgba(255,255,255,0.65)",
      backdropFilter: "blur(10px)",
    }}
  >
    Are you sure you want to{" "}
    <b>{actionType === "approve" ? "approve" : "reject"}</b> the request for{" "}
    <b>{selectedRequest?.patientName}</b>?
  </DialogContent>

  {/* ===== ACTIONS ===== */}
  <DialogActions sx={{ px: 3, pb: 2 }}>
    <Button onClick={() => setOpenActionDialog(false)}>Cancel</Button>
    <Button
      onClick={handleConfirmAction}
      variant="contained"
      color={actionType === "approve" ? "success" : "error"}
    >
      {actionType === "approve" ? "Approve" : "Reject"}
    </Button>
  </DialogActions>
</Dialog>

    </>
  );
};

export default TotalRequests;
