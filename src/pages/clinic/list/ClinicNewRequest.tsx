import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import DataTable from "../../../components/dataTable/DataTable";
import "./ClinicNewRequest.scss";
import { useState, useEffect } from "react";
import Slide from "@mui/material/Slide";
import Fade from "@mui/material/Fade";
import { TransitionProps } from "@mui/material/transitions";
import React from "react";
import Add from "../../../components/add/Add";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import {
  Container,
  Typography,
  Button,
  Dialog,
  DialogContent,
  Paper,
  Box,
  Snackbar,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Stack,
  IconButton,
  useMediaQuery,
  useTheme,
  CssBaseline,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Chip from "@mui/material/Chip";
import TextField from "@mui/material/TextField";
import Skeleton from "@mui/material/Skeleton";
import Fab from "@mui/material/Fab";
import AddIcon from "@mui/icons-material/Add";


// Amplify v6
import { generateClient } from "@aws-amplify/api";

import { requestsByClinic,finishedByRequest,followupByRequest,acceptedByRequest } from "../../../graphql/queries.js";
import { deleteNewRequest } from "../../../graphql/mutations.js";


const APPBAR = 50;
const MAX_CLINIC_REQUEST_LIMIT = 10;

// helpers
const formatSpecialties = (text: string) => {
  return text.replace(/[{}"]/g, "").replace(/,/g, ", ");
};

// Add component fields
const columns1: GridColDef[] = [
  { field: "PatientName", type: "string", headerName: "Patient Name" },
  { field: "SpecialistIn", type: "string", headerName: "Specialist In" },
  { field: "ProcedurePlan", type: "string", headerName: "Procedure Plan" },
  { field: "AdditionalProcedure", type: "string", headerName: "Additional Procedure" },
  { field: "Equipment", headerName: "Equipment", type: "string" },
  { field: "MedicalHistory", headerName: "Medical History", type: "string" },
];
const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton
          variant="rectangular"
          height={260}
          sx={{ borderRadius: 2 }}
        />
      </Grid>
    ))}
  </Grid>
);

const TableSkeleton = () => (
  <Box sx={{ p: 2 }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Skeleton
        key={i}
        variant="rectangular"
        height={52}
        sx={{ mb: 1, borderRadius: 1 }}
      />
    ))}
  </Box>
);
const EmptyRequestsState = ({ onAdd }: { onAdd: () => void }) => {
  return (
    <Paper
      elevation={0}
      sx={{
        mt: 6,
        p: 6,
        borderRadius: 3,
        textAlign: "center",
        backgroundColor: "#fff",
        border: "1px dashed #d0d7e2",
      }}
    >
      {/* Icon */}
      <Box
        sx={{
          width: 72,
          height: 72,
          mx: "auto",
          mb: 2,
          borderRadius: "50%",
          backgroundColor: "#eef2ff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ErrorOutlineIcon sx={{ fontSize: 36, color: "#4f46e5" }} />
      </Box>

      {/* Title */}
      <Typography variant="h5" fontWeight={700} gutterBottom>
        No Requests Yet
      </Typography>

      {/* Subtitle */}
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Start by creating your first patient request to connect with doctors.
      </Typography>

      {/* CTA */}
      <Button
        variant="contained"
        size="large"
        onClick={onAdd}
        sx={{
          borderRadius: 2,
          px: 4,
          background: "linear-gradient(135deg, #2563eb, #7c3aed)",
          fontWeight: 600,
          textTransform: "none",
        }}
      >
        + Add Your First Request
      </Button>
    </Paper>
  );
};

// Amplify GraphQL client

const DialogTransition = React.forwardRef(function DialogTransition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>
) {
  return (
    <Slide direction="up" ref={ref} {...props}>
      <Fade in timeout={300}>
        {props.children}
      </Fade>
    </Slide>
  );
});

const ClinicNewRequest = () => {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [search, setSearch] = useState("");
  const [requests, setRequests] = useState<any[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [message, setMessage] = useState<string>("");
  const [fetchError, setFetchError] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
const activeRequestCount = requests.length;
  const clinicId = localStorage.getItem("clinicId");
  // Auto-switch to list on mobile
  useEffect(() => {
    if (isMobile) {
      setViewMode("list");
    }
  }, [isMobile]);

  const fetchRequests = async () => {
  try {
    setLoading(true);
    setFetchError(false);

    const res = await client.graphql({
      query: requestsByClinic,
      variables: { clinic_no: clinicId, limit: 20 },
      authMode: "userPool",
    });

    const items = (res as any).data?.requestsByClinic?.items || [];

    const decryptedItems = await Promise.all(
      items.slice(0, 20).map((item: any) => decryptPayload(item))
    );
const finalList = await Promise.all(
  decryptedItems.map(async (req) => {
    const reqNo = req.request_no;

    const [accepted, finished, followup] = await Promise.all([
      client.graphql({
        query: acceptedByRequest,
        variables: { request_no: reqNo },
        authMode: "userPool",
      }),
      client.graphql({
        query: finishedByRequest,
        variables: { request_no: reqNo },
        authMode: "userPool",
      }),
      client.graphql({
        query: followupByRequest,
        variables: { request_no: reqNo },
        authMode: "userPool",
      }),
    ]) as any[];

    if (accepted.data?.acceptedByRequest?.items?.length) return null;

    if (
      finished.data?.finishedByRequest?.items?.some(
        (x: any) => x.finished_status
      )
    ) return null;

    if (followup.data?.followupByRequest?.items?.length) return null;

    return req;
  })
);

setRequests(finalList.filter(Boolean));

  } catch (err) {
    console.error("Fetch failed:", err);
    setFetchError(true);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  if (clinicId) fetchRequests();
}, [clinicId]);




  // Edit
  const handleEdit = (id: number) => {
    const idStr = String(id);
    const requestToEdit = requests.find((request) => request.id === idStr);
    if (requestToEdit) {
      setSelectedRequest(requestToEdit);
      setOpenDialog(true);
    }
  };

  // Delete using GraphQL mutation
  const handleDelete = async (id: number) => {
    const idStr = String(id);
    try {
      await client.graphql({
        query: deleteNewRequest,
        variables: { input: { id: idStr } },authMode: "userPool",
      });

      setRequests(requests.filter((r) => r.id !== idStr));
      setMessage("Request deleted successfully.");
    } catch (error) {
      console.error("Failed to delete:", error);
      setMessage("Failed to delete request.");
    }
  };

  // Close Dialog
  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedRequest(null);
    // force focus reset
  setTimeout(() => {
    document.body.style.pointerEvents = "auto";
  }, 0);
  };

  // DataGrid Columns for table view
  const columns = [
    { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
    { field: "clinic_no", headerName: "Clinic No", minWidth: 100, flex: 1 },
    { field: "request_no", headerName: "Request No", minWidth: 100, flex: 1 },
    { field: "patient_name", headerName: "Patient Name", minWidth: 150, flex: 2 },
    {
      field: "specialist_in",
      headerName: "Specialist In",
      minWidth: 200,
      flex: 2,
      renderCell: (params: GridRenderCellParams) => (
        <span>{formatSpecialties(params.value as string)}</span>
      ),
    },
    {
      field: "procedure_plan",
      headerName: "Procedure Plan",
      minWidth: 200,
      flex: 2,
      renderCell: (params: GridRenderCellParams) => (
        <span>{formatSpecialties(params.value as string)}</span>
      ),
    },
    { field: "additional_procedure", headerName: "Additional Procedure", minWidth: 200, flex: 2 },
    { field: "equipment", headerName: "Equipment", minWidth: 200, flex: 2 },
    { field: "medical_history", headerName: "Medical History", minWidth: 200, flex: 2 },
    { field: "created_by", headerName: "Created By", minWidth: 150, flex: 2 },
    { field: "request_date_time", headerName: "Request Date Time", minWidth: 200, flex: 2 },
    { field: "request_status", headerName: "Request Status", minWidth: 150, flex: 2 },
    { field: "gps_location", headerName: "GPS Location", minWidth: 200, flex: 2 },
  ];
const getStatusBadge = (r: any) => {
  if (!r.appointment_date_time) {
    return <Chip label="NEW" size="small" color="primary" />;
  }

  const diff =
    new Date(r.appointment_date_time).getTime() - Date.now();

  if (diff < 24 * 60 * 60 * 1000) {
    return <Chip label="URGENT" size="small" color="error" />;
  }

  return <Chip label="SCHEDULED" size="small" color="success" />;
};


  // Request Card Component
 const RequestCard = ({ request }: { request: any }) => {
  const r = request;
  const formatDateTime = (dateTimeString: string) => {
    if (!dateTimeString) return { date: '', time: '' };
    try {
      const date = new Date(dateTimeString);
      const day = date.getDate();
      const month = date.toLocaleDateString('en-US', { month: 'short' });
      const time = date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      return { date: `${day}-${month}`, time };
    } catch {
      return { date: dateTimeString, time: '' };
    }
  };

  const { date, time } = formatDateTime(r.appointment_date_time);


  // helper to clamp body text lines
  const clamp = {
    display: '-webkit-box',
    WebkitLineClamp: 3,           // adjust to 2/3/4 lines as you prefer
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  } as const;

  return (
    <Card
    style={{ borderRadius: '8px', height: '100%', backgroundColor: '#f5f5f5' }}
      variant="outlined"
      sx={{
  mb: 2,
  borderRadius: 2,
  border: "1px solid #e0e0e0",
  backgroundColor: "#fff",
  animation: `fadeUp 0.4s ease ${Math.random() * 150}ms both`,
  "@keyframes fadeUp": {
    from: { opacity: 0, transform: "translateY(12px)" },
    to: { opacity: 1, transform: "translateY(0)" },
  },
  "&:hover": {
    boxShadow: 4,
    transform: "translateY(-4px)",
    border: "1px solid #073159",
  },
}}

    >
      {/* ---- MAIN TITLE ---- */}
     <CardHeader
  title={
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant="h6" sx={{ fontWeight: 700, color: "#073159" }}>
        {r.patient_name || "Unknown Patient"}
      </Typography>
      {getStatusBadge(r)}
    </Stack>
  }
  sx={{ pb: 1 }}
/>

      <CardContent sx={{ py: 1, flexGrow: 1, minHeight: 220 }}>
  <Box sx={{ display: 'flex', gap: 2, alignItems: 'stretch', height: '100%' }}>
    {/* LEFT COLUMN - Details */}
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Stack spacing={0.5}>
        {r.specialist_in && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#777' }}>
              SPECIALIST IN
            </Typography>
            <Typography variant="body2" sx={clamp}>
              {formatSpecialties(r.specialist_in)}
            </Typography>
          </Box>
        )}

        {r.procedure_plan && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#777' }}>
              PROCEDURE PLAN
            </Typography>
            <Typography variant="body2" sx={clamp}>
              {formatSpecialties(r.procedure_plan)}
            </Typography>
          </Box>
        )}

        {r.additional_procedure && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#777' }}>
              ADDITIONAL PROCEDURE
            </Typography>
            <Typography variant="body2" sx={clamp}>
              {r.additional_procedure}
            </Typography>
          </Box>
        )}

        {r.medical_history && (
          <Box>
            <Typography variant="caption" sx={{ fontWeight: 700, color: '#777' }}>
              MEDICAL HISTORY
            </Typography>
            <Typography variant="body2" sx={clamp}>
              {r.medical_history}
            </Typography>
          </Box>
        )}
      </Stack>
    </Box>

    {/* RIGHT COLUMN - Top: Appointment, Bottom: Actions */}
    <Box
      sx={{
        width: 150,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Appointment (top-right) */}
      {r.request_date_time && (
        <Box
          sx={{
            border: '2px solid #073159',
            borderRadius: 1.5,
            p: '12px 16px',
            textAlign: 'center',
            flexShrink: 0,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontWeight: 700, color: '#777', display: 'block', mb: 0.5 }}
          >
            Appointment
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>
            {date}
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#333', fontSize: '0.95rem' }}>
            {time}
          </Typography>
        </Box>
      )}

      {/* Spacer pushes actions to bottom */}
      <Box sx={{ flex: 1 }} />

      {/* Actions (bottom-right) */}
      <Box
        sx={{
          p: 1,
          display: 'flex',
          justifyContent: 'center',
          gap: 0.5,
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <IconButton
          size="small"
          onClick={() => setSelectedRequest(r)}
          aria-label="View"
          sx={{ color: '#073159', '&:hover': { backgroundColor: '#e1f5fe' } }}
        >
          <VisibilityIcon fontSize="small" />
        </IconButton>

        <IconButton
          size="small"
          onClick={() => handleEdit(r.id)}
          aria-label="Edit"
          sx={{ color: '#073159', '&:hover': { backgroundColor: '#e3f2fd' } }}
        >
          <EditIcon fontSize="small" />
        </IconButton>

        <IconButton
          size="small"
          color="error"
          onClick={() => handleDelete(r.id)}
          aria-label="Delete"
          sx={{ '&:hover': { backgroundColor: '#ffebee' } }}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  </Box>
</CardContent>

    </Card>
  );
};

  // Error UI
  if (fetchError) {
    return (
      <Container maxWidth="sm" style={{ marginTop: "50px" }}>
        <Paper
          elevation={3}
          style={{
            padding: "20px",
            textAlign: "center",
            backgroundColor: "#ffeaea",
            borderRadius: "10px",
          }}
        >
          <ErrorOutlineIcon style={{ fontSize: "50px", color: "#f44336" }} />
          <Typography
            variant="h6"
            style={{ marginTop: "10px", color: "#d32f2f", fontWeight: "bold" }}
          >
            Unable to Load Requests
          </Typography>
          <Typography variant="body2" style={{ marginTop: "10px" }}>
            Please check your network connection or try again later.
          </Typography>
        </Paper>
      </Container>
    );
  }

  // MAIN UI
  return (
    <>
          <CssBaseline /> {/* optional but helps normalize spacing */}
          <Box sx={{ pt: `${APPBAR}px`,minHeight: "100vh",    backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",}}>
    <Container maxWidth={false} sx={{ mt: 4 }}>
      {/* Header with Toggle and Add Button */}
<Box
  sx={{
    mb: 4,
    borderRadius: 3,
    p: 3,
    background: "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
    color: "#fff",
    position: "relative",
    overflow: "hidden",
  }}
>
  {/* Decorative blur circles */}
  <Box
    sx={{
      position: "absolute",
      top: -40,
      right: -40,
      width: 160,
      height: 160,
      bgcolor: "rgba(255,255,255,0.15)",
      borderRadius: "50%",
      filter: "blur(24px)",
    }}
  />
  <Box
    sx={{
      position: "absolute",
      bottom: -40,
      left: -40,
      width: 120,
      height: 120,
      bgcolor: "rgba(255,255,255,0.12)",
      borderRadius: "50%",
      filter: "blur(20px)",
    }}
  />

 
 <Stack
  direction={{ xs: "column", sm: "row" }}
  alignItems={{ xs: "stretch", sm: "flex-start" }}
  justifyContent="space-between"
  spacing={3}
>
  {/* LEFT: Title + Subtitle */}
  <Box sx={{ zIndex: 1 }}>
    <Typography
      variant="h4"
      fontWeight={700}
      sx={{ lineHeight: 1.2 }}
    >
      New Requests
    </Typography>

    <Typography
      sx={{
        opacity: 0.9,
        mt: 1,
        maxWidth: 520,
      }}
    >
      Start by creating your first patient request to connect with doctors.
    </Typography>
  </Box>

  {/* RIGHT: Search + Toggle + Button */}
 <Stack
  direction={{ xs: "column", sm: "row" }}
  spacing={2}
  alignItems={{ xs: "stretch", sm: "center" }}
  sx={{
    width: { xs: "100%", sm: "auto" },
    mt: { xs: 2, sm: 0 },
  }}
>
    {/* 🔍 Search */}
    <TextField
      size="small"
      placeholder="Search patient name..."
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      sx={{
        minWidth: 220,
        "& .MuiOutlinedInput-root": {
          color: "#fff",
          backgroundColor: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(6px)",
          borderRadius: 2,
          height: 40,
        },
        "& input::placeholder": {
          color: "rgba(255,255,255,0.7)",
        },
      }}
    />
{/* 🧮 Request Count */}
<Box
  sx={{
    px: 1.5,
    py: 0.75,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(6px)",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    height: 40,
    whiteSpace: "nowrap",

    display: "flex",              // 🔥 enable flex
    alignItems: "center",         // 🔥 vertical center
    justifyContent: "center",     // 🔥 horizontal center
  }}
>
  Active Requests: {activeRequestCount} / {MAX_CLINIC_REQUEST_LIMIT}
</Box>


    {/* Add Button */}
{!isMobile && (
  <Button
    variant="contained"
    disabled={loading || activeRequestCount >= MAX_CLINIC_REQUEST_LIMIT}
    onClick={() => {
      setSelectedRequest(null);
      setOpenDialog(true);
    }}
    sx={{
      height: 40,
      borderRadius: 2,
      backgroundColor: "#22c55e",
      fontWeight: 600,
    }}
  >
    {activeRequestCount >= MAX_CLINIC_REQUEST_LIMIT
      ? "Limit Reached"
      : loading
      ? "Please wait..."
      : "+ Add Request"}
  </Button>
)}


  </Stack>
</Stack>

</Box>
     

     {/* TABLE VIEW */}
{viewMode === "table" && (
  loading ? (
    <TableSkeleton />
  ) : requests.length > 0 ? (
    <div className="dataTableContainer">
      <DataTable
        rows={requests}
        columns={columns}
        onEdit={handleEdit}
        onDelete={handleDelete}
        requestType="new"
      />
    </div>
  ) : (
    <EmptyRequestsState
      onAdd={() => {
        setSelectedRequest(null);
        setOpenDialog(true);
      }}
    />
  )
)}

{/* LIST VIEW */}
{viewMode === "list" && (
  loading ? (
    <ListSkeleton />
  ) : requests.length > 0 ? (
    <Grid container spacing={2} alignItems="stretch">
      {requests
        .filter((r) =>
          r.patient_name?.toLowerCase().includes(search.toLowerCase())
        )
        .map((request) => (
          <Grid item xs={12} sm={6} md={4} key={request.id}>
            <RequestCard request={request} />
          </Grid>
        ))}
    </Grid>
  ) : (
    <EmptyRequestsState
      onAdd={() => {
        setSelectedRequest(null);
        setOpenDialog(true);
      }}
    />
  )
)}
      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} maxWidth="sm" fullWidth onClose={handleCloseDialog} TransitionComponent={DialogTransition}>
        <DialogContent
        sx={{
    backdropFilter: "blur(12px)",
    background: "rgba(255,255,255,0.85)",
  }}>
          <Add
            slug="clinicNewRequest"
            columns={columns1}
            setOpenDialog={handleCloseDialog}
            editData={selectedRequest}
           onSuccess={async () => {
            handleCloseDialog();
  await fetchRequests();   // reuse SAME logic
  setMessage(
    selectedRequest
      ? "Request updated successfully."
      : "Request added successfully."
  );
}}

          />
        </DialogContent>
      </Dialog>

      {/* Snackbar for messages */}
      {message && (
        <Snackbar
          open={!!message}
          autoHideDuration={3000}
          onClose={() => setMessage("")}
          message={message}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        />
      )}
    </Container>
    {isMobile && (
  <Fab
    color="primary"
    aria-label="add"
    disabled={loading || activeRequestCount >= MAX_CLINIC_REQUEST_LIMIT}
    onClick={() => {
      setSelectedRequest(null);
      setOpenDialog(true);
    }}
    sx={{
      position: "fixed",
      bottom: 74,
      right: 24,
      zIndex: 2000,
      background: "linear-gradient(135deg, #2563eb, #7c3aed)",
      boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
      "&:hover": {
        background: "linear-gradient(135deg, #1d4ed8, #6d28d9)",
      },
    }}
  >
    <AddIcon />
  </Fab>
)}

    </Box>
    </>
  );
};

export default ClinicNewRequest;
