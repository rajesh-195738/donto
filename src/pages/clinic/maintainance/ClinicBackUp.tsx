import { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Select,
  MenuItem,
  Grid,
  Button,
  Tooltip,
  ToggleButtonGroup,
  ToggleButton,
  Card,
  CardContent,
  CardHeader,
  Stack,
  Box,
  useMediaQuery,
  useTheme,
  CssBaseline,
  IconButton,
} from "@mui/material";
import { CloudDownload, Print, ViewModule, ViewList } from "@mui/icons-material";
import DataTable from "../../../components/dataTable/DataTable";
import { generateClient } from "@aws-amplify/api";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import DownloadIcon from '@mui/icons-material/Download';
import { doctorByDoctorId } from "../../../graphql/customQueries.js";
import { requestsByClinic, declinedByClinic, finishedByClinic, acceptedByClinic, newRequestByRequestNo } from "../../../graphql/queries.js";

const SIDEBAR_WIDTH = 72;
const APPBAR = 28;
const clinic_no = localStorage.getItem("clinicId");
const today = new Date().toISOString().split("T")[0];
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const tomorrowDate = tomorrow.toISOString().split("T")[0];

type Column = {
  field: string;
  headerName: string;
  minWidth: number;
  flex: number;
};

type Columns = {
  new: Column[];
  decline: Column[];
  finished: Column[];
  accepted: Column[];
};

// Helper function to format specialties
const formatSpecialties = (text: string) => {
  return text?.toString().replace(/[{}\"]/g, "").replace(/,/g, ", ");
};

const ClinicBackUp = () => {
  const client = generateClient();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [table, setTable] = useState<"new" | "declined" | "finished" | "accepted">("new");
  const [backupData, setBackupData] = useState<any[]>([]);
  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(tomorrowDate);
  const [viewMode, setViewMode] = useState<"table" | "list">("list");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isMobile) {
      setViewMode("list");
    }
  }, [isMobile]);

  const fetchBackupData = async () => {
    if (!clinic_no) return;
    setLoading(true); 
    let query: any;
    switch (table) {
      case "declined": query = declinedByClinic; break;
      case "finished": query = finishedByClinic; break;
      case "accepted": query = acceptedByClinic; break;
      default: query = requestsByClinic;
    }

    try {
      const response = await client.graphql({ query, variables: { clinic_no },authMode: "userPool", });

      let items: any[] = [];
      if ("data" in response && response.data) {
        switch (table) {
          case "declined": items = response.data.declinedByClinic?.items || []; break;
          case "finished": items = response.data.finishedByClinic?.items || []; break;
          case "accepted": items = response.data.acceptedByClinic?.items || []; break;
          default: items = response.data.requestsByClinic?.items || [];
        }
      }

      const doctorCache = new Map<string, any>();
      const fetchDoctor = async (doctorId?: string) => {
        if (!doctorId) return null;
        if (doctorCache.has(doctorId)) return doctorCache.get(doctorId);

        let doctorData = null;
        try {
          const res: any = await client.graphql({
            query: doctorByDoctorId,
            variables: { doctor_id: doctorId },authMode: "userPool",
          });
          const doctor = res?.data?.doctorById?.items?.[0];
          doctorData = doctor ? await decryptPayload(doctor).catch(() => doctor) : null;
        } catch {}
        doctorCache.set(doctorId, doctorData);
        return doctorData;
      };

      // Process each item: decrypt + fetch full NewRequest + merge doctor info
      const mergedItems = await Promise.all(
        items.map(async (row) => {
          // 1. Decrypt the table row
          let decryptedRow = await decryptPayload(row).catch(() => row);
          
          // 2. For non-new tables, fetch full NewRequest using request_no
          let fullRequest: any = {};
          if (table !== "new") {
            try {
              const reqRes: any = await client.graphql({
                query: newRequestByRequestNo,
                variables: { request_no: decryptedRow.request_no },authMode: "userPool",
              });
              const list = reqRes?.data?.newRequestByRequestNo?.items || [];
              if (list[0]) {
                fullRequest = await decryptPayload(list[0]).catch(() => list[0]);
              }
            } catch (e) {
              console.error("Failed to load full NewRequest:", e);
            }
          } else {
            fullRequest = decryptedRow; // New requests already have full data
          }

          // 3. Get doctor info
          let doctorId = null;
          if (decryptedRow?.doctor_id) {
            doctorId = decryptedRow.doctor_id;
          } else if (decryptedRow?.doctor_no) {
            doctorId = decryptedRow.doctor_no.toString();
          } else if (fullRequest?.doctor_no) {
            doctorId = fullRequest.doctor_no.toString();
          }
          
          const doctorObj = await fetchDoctor(doctorId);
          const doctorName = doctorObj?.dr_name || "N/A";

          // 4. Merge everything
          return {
            // Table-specific fields
            id: decryptedRow.id,
            ...(table === "declined" && {
              declined_no: decryptedRow.declined_no,
              declined_date_time: decryptedRow.declined_date_time,
              declined_status: decryptedRow.declined_status || "Declined",
            }),
            ...(table === "finished" && {
              finished_no: decryptedRow.finished_no,
              accepted_no: decryptedRow.accepted_no,
              finished_date_time: decryptedRow.finished_date_time,
              finished_by: decryptedRow.finished_by,
              finished_status: decryptedRow.finished_status || "Finished",
            }),
            ...(table === "accepted" && {
              accepted_no: decryptedRow.accepted_no,
              accepted_date_time: decryptedRow.accepted_date_time,
              accepted_status: decryptedRow.accepted_status || "Accepted",
            }),
            ...(table === "new" && {
              request_no: decryptedRow.request_no,
              request_status: decryptedRow.request_status || "Pending",
            }),
            
            // Full request fields (from NewRequest)
            request_no: fullRequest.request_no || decryptedRow.request_no,
            patient_name: fullRequest.patient_name || "N/A",
            specialist_in: fullRequest.specialist_in || "N/A",
            procedure_plan: fullRequest.procedure_plan || "N/A",
            additional_procedure: fullRequest.additional_procedure || "N/A",
            medical_history: fullRequest.medical_history || "N/A",
            
            // Doctor info
            dr_name: doctorName,
          };
        })
      );

      setBackupData(mergedItems);

    } catch (error) {
      console.error("Error fetching backup data:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBackupData();
  }, [table, startDate, endDate]);

  const columns: Columns = {
    new: [
      { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
      { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
      { field: "patient_name", headerName: "Patient Name", minWidth: 150, flex: 2 },
      { field: "specialist_in", headerName: "Specialist", minWidth: 150, flex: 2 },
      { field: "dr_name", headerName: "Doctor", minWidth: 150, flex: 2 },
      { field: "request_status", headerName: "Status", minWidth: 150, flex: 2 },
    ],
    decline: [
      { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
      { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
      { field: "declined_no", headerName: "Declined No", minWidth: 150, flex: 2 },
      { field: "patient_name", headerName: "Patient Name", minWidth: 150, flex: 2 },
      { field: "dr_name", headerName: "Doctor", minWidth: 150, flex: 2 },
      { field: "declined_status", headerName: "Status", minWidth: 150, flex: 2 },
    ],
    finished: [
      { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
      { field: "finished_no", headerName: "Finished No", minWidth: 150, flex: 2 },
      { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
      { field: "patient_name", headerName: "Patient Name", minWidth: 150, flex: 2 },
      { field: "dr_name", headerName: "Doctor", minWidth: 150, flex: 2 },
      { field: "finished_status", headerName: "Status", minWidth: 150, flex: 2 },
    ],
    accepted: [
      { field: "id", headerName: "ID", minWidth: 50, flex: 1 },
      { field: "request_no", headerName: "Request No", minWidth: 150, flex: 2 },
      { field: "accepted_no", headerName: "Accepted No", minWidth: 150, flex: 2 },
      { field: "patient_name", headerName: "Patient Name", minWidth: 150, flex: 2 },
      { field: "dr_name", headerName: "Doctor", minWidth: 150, flex: 2 },
      { field: "accepted_status", headerName: "Status", minWidth: 150, flex: 2 },
    ],
  };

  const exportToCSV = () => {
    const csvData = backupData.map((row) =>
      Object.values(row).map((value) => `"${value}"`).join(",")
    );
    const csvHeader = Object.keys(backupData[0] || {}).map((key) => `"${key}"`).join(",");
    const csvContent = [csvHeader, ...csvData].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${table}_backup.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => window.print();

  // Get color based on table type
  const getTableColor = () => {
    switch (table) {
      case "declined": return "#f44336"; // Red
      case "finished": return "#4caf50"; // Green
      case "accepted": return "#ff9800"; // Orange
      default: return "#1976d2"; // Blue (new)
    }
  };

  // Get status label based on table type
  const getStatusLabel = (row: any) => {
    if (table === "new") return row?.request_status || "Pending";
    if (table === "declined") return row?.declined_status || "Declined";
    if (table === "finished") return row?.finished_status || "Finished";
    if (table === "accepted") return row?.accepted_status || "Accepted";
    return "N/A";
  };

  // Backup Card Component
  const BackupCard = ({ row }: { row: any }) => {
    const clamp = {
      display: "-webkit-box",
      WebkitLineClamp: 3,
      WebkitBoxOrient: "vertical",
      overflow: "hidden",
    } as const;

    const statusLabel = getStatusLabel(row);
    const tableColor = getTableColor();

    // Format appointment/date time for display
    const formatDateTime = (dateTimeString: string) => {
      if (!dateTimeString || dateTimeString === "N/A") return { date: "N/A", time: "" };
      try {
        const date = new Date(dateTimeString);
        const day = date.getDate();
        const month = date.toLocaleDateString("en-US", { month: "short" });
        const time = date.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        });
        return { date: `${day}-${month}`, time };
      } catch {
        return { date: dateTimeString, time: "" };
      }
    };

    // Determine which date field to display based on table type
    let dateTimeValue = "";
    let dateLabel = "";
    
    if (table === "declined" && row.declined_date_time) {
      dateTimeValue = row.declined_date_time;
      dateLabel = "DECLINED ON";
    } else if (table === "finished" && row.finished_date_time) {
      dateTimeValue = row.finished_date_time;
      dateLabel = "FINISHED ON";
    } else if (table === "accepted" && row.accepted_date_time) {
      dateTimeValue = row.accepted_date_time;
      dateLabel = "ACCEPTED ON";
    }

    const { date, time } = formatDateTime(dateTimeValue);

    return (
      <Card
        style={{ borderRadius: "8px", height: "100%", backgroundColor: "#f5f5f5" }}
        variant="outlined"
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          mb: 2,
          borderRadius: 2,
          border: "1px solid #e0e0e0",
          backgroundColor: "#fff",
          "&:hover": {
            boxShadow: 4,
            transform: "translateY(-4px)",
            border: `1px solid ${tableColor}`,
          },
          transition: "all 0.3s ease",
        }}
      >
        <CardHeader
          title={
            <Typography variant="h6" sx={{ fontWeight: 700, color: tableColor }}>
              {row.patient_name || row.request_no || "Unknown"}
            </Typography>
          }
          subheader={
            <Stack direction="column" spacing={0.25} sx={{ mt: 0 }}>
              <Typography variant="caption" sx={{ color: "#777" }}>
                Status: {statusLabel} • Doctor: {row.dr_name || "N/A"}
              </Typography>
            </Stack>
          }
          sx={{ pb: 0.1 }}
        />
        <CardContent sx={{ py: 0.5, flexGrow: 1, minHeight: 220 }}>
          <Box sx={{ display: "flex", gap: 2, alignItems: "stretch", height: "100%" }}>
            {/* LEFT COLUMN - Details */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Stack spacing={0.5}>
                {row.specialist_in && row.specialist_in !== "N/A" && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                      SPECIALIST IN
                    </Typography>
                    <Typography variant="body2" sx={clamp}>
                      {formatSpecialties(row.specialist_in)}
                    </Typography>
                  </Box>
                )}
                {row.procedure_plan && row.procedure_plan !== "N/A" && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                      PROCEDURE PLAN
                    </Typography>
                    <Typography variant="body2" sx={clamp}>
                      {formatSpecialties(row.procedure_plan)}
                    </Typography>
                  </Box>
                )}
                {row.additional_procedure && row.additional_procedure !== "N/A" && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                      ADDITIONAL PROCEDURE
                    </Typography>
                    <Typography variant="body2" sx={clamp}>
                      {row.additional_procedure}
                    </Typography>
                  </Box>
                )}
                {row.medical_history && row.medical_history !== "N/A" && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                      MEDICAL HISTORY
                    </Typography>
                    <Typography variant="body2" sx={clamp}>
                      {row.medical_history}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </Box>

            {/* RIGHT COLUMN - Date/Time Info */}
            {dateTimeValue && dateTimeValue !== "N/A" && (
              <Box
                sx={{
                  width: 150,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                }}
              >
                <Box
                  sx={{
                    p: 1,
                    textAlign: "center",
                    backgroundColor: `${tableColor}15`,
                    borderRadius: 1,
                    border: `1px solid ${tableColor}30`,
                    flexShrink: 0,
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#777" }}>
                    {dateLabel}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem", color: "#333", mt: 0.5 }}>
                    {date}
                  </Typography>
                  {time && (
                    <Typography variant="body2" sx={{ fontWeight: 600, fontSize: "0.85rem", color: "#333" }}>
                      {time}
                    </Typography>
                  )}
                </Box>
              </Box>
            )}
          </Box>

          {/* Action button */}
          <Box sx={{ width: "100%", display: "flex", justifyContent: "center", mt: -3 }}>
            <Button
              size="small"
              variant="contained"
              sx={{
                textTransform: "none",
                fontWeight: 600,
                backgroundColor: tableColor,
                "&:hover": { backgroundColor: tableColor },
              }}
              onClick={() => console.log("View details:")}
            >
              Details
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  };
if (loading) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        ml: `${SIDEBAR_WIDTH}px`,
        width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
        backgroundColor: "#f5f7fa",
      }}
    >
      <Box sx={{ position: "relative", mb: 3 }}>
        <Box
          sx={{
            fontSize: "80px",
            animation: "bounce 1s ease-in-out infinite",
            "@keyframes bounce": {
              "0%, 100%": { transform: "translateY(0)" },
              "50%": { transform: "translateY(-20px)" },
            },
          }}
        >
          🦷
        </Box>
      </Box>
      <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: 600 }}>
        Donto.in
      </Typography>
      <Typography variant="body2" sx={{ color: "#777", mt: 1 }}>
        Connecting Dentists...
      </Typography>
    </Box>
  );
}

  return (
    <>
      <CssBaseline />
      <Box
        sx={{
          ml: `${SIDEBAR_WIDTH}px`,
          width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
          pt: `${APPBAR}px`,
        }}
      >
        <Container maxWidth={false} style={{ marginTop: "30px", padding: "10px", borderRadius: "12px" }}>
          <Typography variant="h4" align="left" gutterBottom style={{ marginBottom: "20px", fontWeight: 700 }}>
            Backup
          </Typography>

          {/* Filters Section */}
          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6} md={2}>
              <Select
                value={table}
                onChange={(e) => setTable(e.target.value as any)}
                fullWidth
                style={{ backgroundColor: "#fafafa", borderRadius: "8px", height: "40px" }}
              >
                <MenuItem value="new">New</MenuItem>
                <MenuItem value="declined">Decline</MenuItem>
                <MenuItem value="accepted">Accepted</MenuItem>
                <MenuItem value="finished">Finished</MenuItem>
              </Select>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  fontSize: "14px",
                  height: "40px",
                  boxSizing: "border-box",
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  fontSize: "14px",
                  height: "40px",
                  boxSizing: "border-box",
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Box
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                gap={1}
              >
                <Tooltip title="Fetch Data">
                  <IconButton
                    onClick={fetchBackupData}
                    sx={{
                      backgroundColor: "#073159",
                      color: "#fff",
                      height: "40px",
                      width: "40px",
                      "&:hover": {
                        backgroundColor: "#0a447d",
                      },
                    }}
                  >
                    <DownloadIcon />
                  </IconButton>
                </Tooltip>

                <ToggleButtonGroup
                  exclusive
                  size="small"
                  color="primary"
                  value={viewMode}
                  onChange={(_, next) => {
                    if (next) setViewMode(next);
                  }}
                  aria-label="View mode"
                  sx={{
                    border: "1px solid #e0e0e0",
                    borderRadius: 1,
                    "& .MuiToggleButton-root": {
                      border: "none",
                      borderRight: "1px solid #e0e0e0",
                      color: "#444",
                      "& svg": { color: "#444" },
                      "&:last-child": { borderRight: "none" },
                    },
                    "& .Mui-selected": {
                      backgroundColor: "#073159 !important",
                      color: "#fff !important",
                      "& svg": { color: "#fff !important" },
                    },
                    "& .Mui-selected:hover": {
                      backgroundColor: "#0a447d !important",
                    },
                  }}
                >
                  <ToggleButton value="table" aria-label="Table view">
                    <ViewModule fontSize="small" />
                  </ToggleButton>
                  <ToggleButton value="list" aria-label="List view">
                    <ViewList fontSize="small" />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Grid>

            <Grid item xs={12} md={2} style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <Tooltip title="Export to CSV">
                <Button
                  variant="contained"
                  onClick={exportToCSV}
                  style={{ backgroundColor: "#073159" }}
                  size="small"
                  startIcon={<CloudDownload />}
                >
                  Export
                </Button>
              </Tooltip>
              <Tooltip title="Print">
                <Button
                  variant="contained"
                  onClick={handlePrint}
                  style={{ backgroundColor: "#073159" }}
                  size="small"
                  startIcon={<Print />}
                >
                  Print
                </Button>
              </Tooltip>
            </Grid>
          </Grid>

          {/* Table Type Label */}
          {table && (
            <Typography variant="h6" align="left" gutterBottom style={{ marginTop: "20px", fontWeight: 700 }}>
              {`${table.charAt(0).toUpperCase() + table.slice(1)} Records (${backupData.length})`}
            </Typography>
          )}

          {/* TABLE VIEW */}
          {viewMode === "table" && (
            <div style={{ marginBottom: "10px" }}>
              <DataTable
                rows={backupData}
                columns={columns[table as keyof Columns] || columns.new}
                requestType={table}
              />
            </div>
          )}

          {/* LIST VIEW - Cards */}
          {viewMode === "list" && (
            <Box sx={{ mt: 2 }}>
              {backupData.length > 0 ? (
                <Grid container spacing={2}>
                  {backupData.map((row, index) => (
                    <Grid item xs={12} sm={6} md={4} key={row.id || index}>
                      <BackupCard row={row} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Card
                  sx={{
                    p: 4,
                    textAlign: "center",
                    backgroundColor: "#f5f5f5",
                  }}
                >
                  <Typography color="textSecondary">
                    No backup data found for the selected filters
                  </Typography>
                </Card>
              )}
            </Box>
          )}
        </Container>
      </Box>
    </>
  );
};

export default ClinicBackUp;
