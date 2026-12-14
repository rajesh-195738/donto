import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  CircularProgress,
  Divider,
  CssBaseline
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import { generateClient } from "aws-amplify/api";
import {
  clinicById,
  acceptedByClinic,
  finishedByClinic,
  declinedByClinic,
} from "../../../graphql/queries.js";

import DataTable from "../../../components/dataTable/DataTable";
const APPBAR = 80;
/* ================= AMPLIFY CLIENT ================= */



/* ================= SAFE RENDER HELPER ================= */
/* prevents Promise / object rendering during design */

const safeText = (value: any) => {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string" || typeof value === "number") return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return "—";
  }
};

/* ================= NORMALIZE TABLE ROWS ================= */

const normalizeRows = (rows: any[]) =>
  rows.map((r) => ({
    ...r,
    request_no: safeText(r.request_no),
    doctor_no: safeText(r.doctor_no),
    accepted_date_time: safeText(r.accepted_date_time),
    finished_date_time: safeText(r.finished_date_time),
    declined_date_time: safeText(r.declined_date_time),
  }));

/* ================= COMPONENT ================= */

export default function ClinicDetails() {
  const { id } = useParams<{ id: string }>();
const client = generateClient({ authMode: "userPool" });
  const [clinic, setClinic] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [accepted, setAccepted] = useState<any[]>([]);
  const [finished, setFinished] = useState<any[]>([]);
  const [declined, setDeclined] = useState<any[]>([]);
  const [tab, setTab] = useState(0);

  /* ================= FETCH ================= */

  useEffect(() => {
    if (!id) return;

   const load = async () => {
  try {
    setLoading(true);

    /* ---- CLINIC ---- */
    const clinicRes: any = await client.graphql({
      query: clinicById,
      variables: { clinic_id: id },
    });

    const rawClinic = clinicRes?.data?.clinicById?.items?.[0] || null;

    const decryptedClinic = rawClinic
      ? await decryptPayload(rawClinic)
      : null;

    setClinic(decryptedClinic);

    /* ---- REQUESTS ---- */
    const [a, f, d] = (await Promise.all([
      client.graphql({
        query: acceptedByClinic,
        variables: { clinic_no: id },
      }),
      client.graphql({
        query: finishedByClinic,
        variables: { clinic_no: id },
      }),
      client.graphql({
        query: declinedByClinic,
        variables: { clinic_no: id },
      }),
    ])) as any[];

    const acceptedRaw = a?.data?.acceptedByClinic?.items || [];
    const finishedRaw = f?.data?.finishedByClinic?.items || [];
    const declinedRaw = d?.data?.declinedByClinic?.items || [];

    const acceptedDecrypted = await Promise.all(
      acceptedRaw.map((x: any) => decryptPayload(x))
    );

    const finishedDecrypted = await Promise.all(
      finishedRaw.map((x: any) => decryptPayload(x))
    );

    const declinedDecrypted = await Promise.all(
      declinedRaw.map((x: any) => decryptPayload(x))
    );

    setAccepted(normalizeRows(acceptedDecrypted));
    setFinished(normalizeRows(finishedDecrypted));
    setDeclined(normalizeRows(declinedDecrypted));
  } finally {
    setLoading(false);
  }
};


    load();
  }, [id]);

  /* ================= LOADING / EMPTY ================= */

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={6}>
        <CircularProgress />
      </Box>
    );
  }

  if (!clinic) {
    return <Typography>Clinic not found</Typography>;
  }

  /* ================= GEO LOCATION ================= */

  let locationText = "—";
  try {
    const geo =
      typeof clinic.geo_location === "string"
        ? JSON.parse(clinic.geo_location)
        : clinic.geo_location;

    if (geo) {
      locationText = `Lon: ${geo.x ?? geo.lng ?? "—"}, Lat: ${
        geo.y ?? geo.lat ?? "—"
      }`;
    }
  } catch {
    locationText = "—";
  }

  /* ================= CHART ================= */

  const chartData = [
    { name: "Accepted", value: accepted.length },
    { name: "Finished", value: finished.length },
    { name: "Declined", value: declined.length },
  ];

  /* ================= TABLE COLUMNS ================= */

  const acceptedColumns = [
    { field: "request_no", headerName: "Request No", flex: 1 },
    { field: "doctor_no", headerName: "Doctor No", flex: 1 },
    { field: "accepted_date_time", headerName: "Accepted Date", flex: 1 },
  ];

  const finishedColumns = [
    { field: "finished_no", headerName: "Finished No", flex: 1 },
    { field: "request_no", headerName: "Request No", flex: 1 },
    { field: "finished_date_time", headerName: "Finished Date", flex: 1 },
  ];

  const declinedColumns = [
    { field: "declined_no", headerName: "Declined No", flex: 1 },
    { field: "doctor_no", headerName: "Doctor No", flex: 1 },
    { field: "declined_date_time", headerName: "Declined Date", flex: 1 },
  ];

  /* ================= UI ================= */

  return (
    <>
    <CssBaseline />
      <Box sx={{ pt: `${APPBAR}px` }}>
       
       <Grid container spacing={2}>
  {/* LEFT – PROFILE */}
  <Grid item xs={12} md={4}>
    <Card variant="outlined">
      <CardContent>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ bgcolor: "primary.main", width: 40, height: 40 }}>
            {safeText(clinic.clinic_name)?.[0]}
          </Avatar>
          <Box>
            <Typography fontWeight={600}>
              {safeText(clinic.clinic_name)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Admin
            </Typography>
          </Box>
        </Box>

        <List dense sx={{ mt: 2 }}>
          <ListItem>
            <ListItemIcon><EmailIcon /></ListItemIcon>
            <ListItemText
              primary={safeText(clinic.email)}
              secondary="Email"
            />
          </ListItem>

          <ListItem>
            <ListItemIcon><PhoneIcon /></ListItemIcon>
            <ListItemText
              primary={safeText(clinic.phone_number)}
              secondary="Phone"
            />
          </ListItem>

          <ListItem>
            <ListItemIcon><LocationOnIcon /></ListItemIcon>
            <ListItemText
              primary={locationText}
              secondary="Location"
            />
          </ListItem>
        </List>
      </CardContent>
    </Card>
  </Grid>

  {/* RIGHT – CHART */}
  <Grid item xs={12} md={8}>
    <Card variant="outlined">
      <CardContent>
        <Typography fontWeight={600} mb={2}>
          Request Overview
        </Typography>

        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="value" fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  </Grid>
</Grid>

       
      {/* TABS + TABLE */}
      <Box mt={3}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label={`ACCEPTED (${accepted.length})`} />
          <Tab label={`FINISHED (${finished.length})`} />
          <Tab label={`DECLINED (${declined.length})`} />
        </Tabs>

        <Divider sx={{ mb: 2 }} />

        {tab === 0 && (
          <DataTable
            rows={accepted}
            columns={acceptedColumns}
            requestType="accepted"
          />
        )}

        {tab === 1 && (
          <DataTable
            rows={finished}
            columns={finishedColumns}
            requestType="finished"
          />
        )}

        {tab === 2 && (
          <DataTable
            rows={declined}
            columns={declinedColumns}
            requestType="declined"
          />
        )}
      </Box>
      
    </Box>
    </>
  );
}
