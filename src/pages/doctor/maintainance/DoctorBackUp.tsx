import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Select,
  MenuItem,
  Grid,
  Button,
  Skeleton,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Card,
  CardHeader,
  CardContent,
  Chip,
  Stack,
  useTheme,
  useMediaQuery,
  CssBaseline,
  TextField,
  Paper,
} from "@mui/material";

import { CloudDownload, Print } from "@mui/icons-material";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ViewListIcon from "@mui/icons-material/ViewList";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";

import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "aws-amplify/api";

import {
  acceptedByDoctor,
  declinedByDoctor,
  finishedByDoctor,
} from "../../../graphql/queries.js";


const APPBAR = 50;
const doctor_no = localStorage.getItem("authUserId");

const today = new Date().toISOString().split("T")[0];
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowDate = tomorrow.toISOString().split("T")[0];

/* -------------------- TABLE COLUMNS -------------------- */

const columns = {
  declined: [
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
    { field: "declined_no", headerName: "Declined No", minWidth: 150, flex: 2 },
    { field: "clinic_no", headerName: "Clinic No", minWidth: 150, flex: 2 },
    { field: "declined_date_time", headerName: "Date & Time", minWidth: 180, flex: 2 },
    { field: "declined_status", headerName: "Status", minWidth: 150, flex: 2 },
  ],
  finished: [
    { field: "id", headerName: "ID", minWidth: 80, flex: 1 },
    { field: "finished_no", headerName: "Finish No", minWidth: 150, flex: 2 },
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
    { field: "accepted_no", headerName: "Accepted No", minWidth: 150, flex: 2 },
    { field: "finished_date_time", headerName: "Date & Time", minWidth: 180, flex: 2 },
    { field: "doctor_no", headerName: "Finished By", minWidth: 150, flex: 2 },
    { field: "finished_status", headerName: "Status", minWidth: 150, flex: 2 },
  ],
  accepted: [
    { field: "id", headerName: "ID", minWidth: 80, flex: 1 },
    { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
    { field: "accepted_no", headerName: "Accepted No", minWidth: 150, flex: 2 },
    { field: "accepted_date_time", headerName: "Date & Time", minWidth: 180, flex: 2 },
    { field: "accepted_status", headerName: "Status", minWidth: 150, flex: 2 },
  ],
};

/* -------------------- EMPTY STATE -------------------- */

const EmptyState = ({ label }: { label: string }) => (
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
      <HourglassEmptyIcon sx={{ fontSize: 36, color: "#6366f1" }} />
    </Box>

    <Typography variant="h5" fontWeight={700} gutterBottom>
      No {label} Records
    </Typography>

    <Typography variant="body2" color="text.secondary">
      Try adjusting date range or category.
    </Typography>
  </Paper>
);
/* -------------------- SKELETONS -------------------- */

const ListSkeleton = () => (
  <Grid container spacing={2}>
    {Array.from({ length: 6 }).map((_, i) => (
      <Grid item xs={12} sm={6} md={4} key={i}>
        <Skeleton
          variant="rectangular"
          height={220}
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

/* -------------------- MAIN COMPONENT -------------------- */

const DoctorBackUp = () => {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [table, setTable] = useState<"accepted" | "declined" | "finished">("accepted");
  const [backupData, setBackupData] = useState<any[]>([]);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrowDate);
  const [viewMode, setViewMode] = useState<"list" | "table">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isMobile) setViewMode("list");
  }, [isMobile]);

  /* -------------------- FETCH -------------------- */

  const fetchBackupData = async () => {
    try {
      setLoading(true);

      const query =
        table === "accepted"
          ? acceptedByDoctor
          : table === "declined"
          ? declinedByDoctor
          : finishedByDoctor;

      const res: any = await client.graphql({
        query,
        variables: { doctor_no },
        authMode: "userPool",
      });

      let items =
        res?.data?.acceptedByDoctor?.items ||
        res?.data?.declinedByDoctor?.items ||
        res?.data?.finishedByDoctor?.items ||
        [];

      items = items.filter((item: any) => {
        const dateField =
          table === "accepted"
            ? item.accepted_date_time
            : table === "declined"
            ? item.declined_date_time
            : item.finished_date_time;

        if (!dateField) return false;
        const d = new Date(dateField).toISOString().split("T")[0];
        return d >= startDate && d <= endDate;
      });

      setBackupData(items);
    } catch (err) {
      console.error("Backup fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackupData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table]);

  /* -------------------- EXPORT -------------------- */

  const exportToCSV = () => {
    if (!backupData.length) return;
    const header = Object.keys(backupData[0]).join(",");
    const rows = backupData.map((r) =>
      Object.values(r).map((v) => `"${v}"`).join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${table}_backup.csv`;
    link.click();
  };

  /* -------------------- CARD -------------------- */

  const tableColor =
    table === "declined" ? "#ef4444" : table === "finished" ? "#16a34a" : "#f59e0b";

  const BackupCard = ({ row }: { row: any }) => (
    <Card
      variant="outlined"
      sx={{
        height: "100%",
        borderRadius: 2,
        transition: "all .3s",
        "&:hover": {
          boxShadow: 4,
          transform: "translateY(-4px)",
          borderColor: tableColor,
        },
      }}
    >
      <CardHeader
        title={
          <Typography fontWeight={700} sx={{ color: tableColor }}>
            Request #{row.request_no ?? row.id}
          </Typography>
        }
        subheader={
          <Chip
            size="small"
            label={table.toUpperCase()}
            color={
              table === "declined"
                ? "error"
                : table === "finished"
                ? "success"
                : "warning"
            }
            sx={{ mt: 1 }}
          />
        }
      />
      <CardContent>
        <Stack spacing={1}>
          {Object.entries(row).map(([k, v]) => {
            if (["id", "__typename"].includes(k)) return null;
            return (
              <Box key={k}>
                <Typography variant="caption" color="text.secondary">
                  {k.replace(/_/g, " ").toUpperCase()}
                </Typography>
                <Typography variant="body2">{String(v ?? "N/A")}</Typography>
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );

  /* -------------------- UI -------------------- */

  return (
    <>
      <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px` }}>
        <Container maxWidth={false} sx={{ mt: 4 }}>
          {/* HEADER */}
          <Box
            sx={{
              mb: 4,
              p: 3,
              borderRadius: 3,
              background:
                "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
              color: "#fff",
            }}
          >
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={3}>
              <Box>
                <Typography variant="h4" fontWeight={700}>
                  Backup Records
                </Typography>
                <Typography sx={{ opacity: 0.9, mt: 1 }}>
                  Review and export accepted, declined, and finished requests.
                </Typography>
              </Box>

              <Stack direction="row" spacing={2} alignItems="center">
                <ToggleButtonGroup
                  exclusive
                  size="small"
                  value={viewMode}
                  onChange={(_, v) => v && setViewMode(v)}
                  sx={{
                    height: 40,
                    backgroundColor: "rgba(255,255,255,0.15)",
                    borderRadius: 2,
                  }}
                >
                  <ToggleButton value="list">
                    <ViewListIcon fontSize="small" />
                  </ToggleButton>
                  <ToggleButton value="table">
                    <ViewModuleIcon fontSize="small" />
                  </ToggleButton>
                </ToggleButtonGroup>

                <Button
                  variant="contained"
                  onClick={fetchBackupData}
                  sx={{ backgroundColor: "#fff", color: "#4f46e5" }}
                >
                  Fetch
                </Button>
              </Stack>
            </Stack>
          </Box>

          {/* FILTERS */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={3}>
              <Select fullWidth value={table} onChange={(e) => setTable(e.target.value as any)}>
                <MenuItem value="accepted">Accepted</MenuItem>
                <MenuItem value="declined">Declined</MenuItem>
                <MenuItem value="finished">Finished</MenuItem>
              </Select>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField type="date" fullWidth value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField type="date" fullWidth value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </Grid>
            <Grid item xs={12} sm={3} display="flex" gap={1}>
              <Button fullWidth variant="outlined" startIcon={<Print />} onClick={() => window.print()}>
                Print
              </Button>
              <Button fullWidth variant="outlined" startIcon={<CloudDownload />} onClick={exportToCSV}>
                Export
              </Button>
            </Grid>
          </Grid>

        {/* CONTENT */}
{viewMode === "table" ? (
  loading ? (
    <TableSkeleton />
  ) : backupData.length ? (
    <Paper sx={{ p: 2, borderRadius: 3 }}>
      <DataTable
        rows={backupData}
        columns={columns[table]}
        requestType={table}
      />
    </Paper>
  ) : (
    <EmptyState label={table} />
  )
) : loading ? (
  <ListSkeleton />
) : backupData.length ? (
  <Grid container spacing={2}>
    {backupData.map((row, i) => (
      <Grid item xs={12} sm={6} md={4} key={row.id ?? i}>
        <BackupCard row={row} />
      </Grid>
    ))}
  </Grid>
) : (
  <EmptyState label={table} />
)}

        </Container>
      </Box>
    </>
  );
};

export default DoctorBackUp;
