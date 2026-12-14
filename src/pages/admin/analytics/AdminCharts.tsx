import { useEffect, useMemo, useState } from "react";
import { Alert, Box, Container, Divider, Grid, Paper, Skeleton, Typography } from "@mui/material";
import BarChartIcon from "@mui/icons-material/BarChart";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from "recharts";
import { generateClient } from "aws-amplify/api";
import { listClinics, listDoctors } from "../../../graphql/queries.js";

const client = generateClient({ authMode: "userPool" });
type RecordItem = { id: string; created_at?: string | null; verification_status?: string | null };
type MonthlyItem = { month: string; clinics: number; doctors: number; users: number };

const SummaryCard = ({ title, count, subtitle, icon, color, background }: any) => (
  <Paper elevation={0} sx={{ p: "20px", borderRadius: "12px", border: "1px solid #e5e7eb", bgcolor: "#fff", boxShadow: "0 1px 3px rgba(15,23,42,.03)", height: "100%" }}>
    <Box display="flex" alignItems="center" justifyContent="space-between">
      <Box minWidth={0}>
        <Typography sx={{ fontSize: 12, color: "#64748b", fontWeight: 600 }}>{title}</Typography>
        <Typography sx={{ mt: 1, fontSize: 27, fontWeight: 750, color: "#1e293b", lineHeight: 1.2 }}>{count.toLocaleString("en-IN")}</Typography>
        <Typography sx={{ mt: .75, fontSize: 11, color: "#94a3b8" }}>{subtitle}</Typography>
      </Box>
      <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: background, color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icon}</Box>
    </Box>
  </Paper>
);

const ChartCard = ({ title, subtitle, icon, loading, children }: any) => (
  <Paper elevation={0} sx={{ p: 2.5, borderRadius: 1.5, border: "1px solid #e5e7eb", bgcolor: "#fff", boxShadow: "none", height: "100%" }}>
    <Box display="flex" alignItems="center" gap={1} mb={.5}>
      <Box sx={{ color: "#2563eb", display: "flex" }}>{icon}</Box>
      <Typography sx={{ fontSize: 14, fontWeight: 700, color: "#334155" }}>{title}</Typography>
    </Box>
    <Typography sx={{ fontSize: 11.5, color: "#94a3b8", mb: 2 }}>{subtitle}</Typography>
    <Divider sx={{ mb: 2, borderColor: "#edf0f4" }} />
    {loading ? <Skeleton variant="rounded" height={280} /> : children}
  </Paper>
);

async function fetchAllPages(query: any, field: "listClinics" | "listDoctors"): Promise<RecordItem[]> {
  let nextToken: string | null = null;
  const records: RecordItem[] = [];
  do {
    const response: any = await client.graphql({ query, variables: { limit: 1000, nextToken }, authMode: "userPool" });
    const result = response?.data?.[field];
    records.push(...(result?.items?.filter(Boolean) ?? []));
    nextToken = result?.nextToken ?? null;
  } while (nextToken);
  return records;
}

function makeMonthlyData(clinics: RecordItem[], doctors: RecordItem[]): MonthlyItem[] {
  const now = new Date();
  const data: MonthlyItem[] = [];
  const indexByKey = new Map<string, number>();
  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    indexByKey.set(key, data.length);
    data.push({ month: date.toLocaleDateString("en-IN", { month: "short" }), clinics: 0, doctors: 0, users: 0 });
  }
  const add = (items: RecordItem[], type: "clinics" | "doctors") => items.forEach((item) => {
    if (!item.created_at) return;
    const date = new Date(item.created_at);
    if (Number.isNaN(date.getTime())) return;
    const index = indexByKey.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (index === undefined) return;
    data[index][type] += 1;
    data[index].users += 1;
  });
  add(clinics, "clinics");
  add(doctors, "doctors");
  return data;
}

export default function AdminCharts() {
  const [clinics, setClinics] = useState<RecordItem[]>([]);
  const [doctors, setDoctors] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [clinicRecords, doctorRecords] = await Promise.all([
          fetchAllPages(listClinics, "listClinics"),
          fetchAllPages(listDoctors, "listDoctors"),
        ]);
        if (active) { setClinics(clinicRecords); setDoctors(doctorRecords); }
      } catch (err) {
        console.error("Admin analytics fetch failed:", err);
        if (active) setError("Unable to load analytics. Check Admin read permissions for Clinics and Doctors.");
      } finally { if (active) setLoading(false); }
    };
    load();
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => ({
    users: clinics.length + doctors.length,
    clinics: clinics.length,
    doctors: doctors.length,
    verifiedDoctors: doctors.filter((d) => d.verification_status === "APPROVED").length,
  }), [clinics, doctors]);
  const monthlyData = useMemo(() => makeMonthlyData(clinics, doctors), [clinics, doctors]);
  const distributionData = useMemo(() => [
    { name: "Clinics", total: clinics.length },
    { name: "Doctors", total: doctors.length },
  ], [clinics.length, doctors.length]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f8fafc", pt: "28px", pb: "40px" }}>
      <Container maxWidth={false} sx={{ px: { xs: 2, md: 4 } }}>
        <Box display="flex" alignItems={{ xs: "flex-start", sm: "center" }} justifyContent="space-between" flexWrap="wrap" gap={2} mb={3}>
          <Box>
            <Typography sx={{ fontSize: 22, fontWeight: 750, color: "#1e293b" }}>Platform Analytics</Typography>
            <Typography sx={{ mt: .5, fontSize: 13, color: "#64748b" }}>Insights into clinic and doctor registrations</Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.5, py: .75, borderRadius: 2, color: "#1e3a8a", bgcolor: "#eff6ff", border: "1px solid #dbeafe", fontSize: 12, fontWeight: 650 }}>
            <TrendingUpIcon sx={{ fontSize: 17 }} /> Live platform data
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}

        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} lg={4}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> :
              <SummaryCard title="Total Users" count={stats.users} subtitle="Registered clinics and doctors" icon={<PeopleAltIcon />} color="#2563eb" background="#eff6ff" />}
          </Grid>
          <Grid item xs={12} sm={6} lg={4}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> :
              <SummaryCard title="Clinics" count={stats.clinics} subtitle="Registered clinics" icon={<LocalHospitalIcon />} color="#15803d" background="#f0fdf4" />}
          </Grid>
          <Grid item xs={12} sm={6} lg={4}>
            {loading ? <Paper sx={{ p: 2.5, border: "1px solid #e5e7eb", borderRadius: 1.5 }}><Skeleton height={72} /></Paper> :
              <SummaryCard title="Doctors" count={stats.doctors} subtitle={`${stats.verifiedDoctors.toLocaleString("en-IN")} verified doctors`} icon={<MedicalServicesIcon />} color="#7c3aed" background="#f5f3ff" />}
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={12} lg={8}>
            <ChartCard title="Registration Growth" subtitle="Monthly clinic and doctor registrations over the last six months" icon={<BarChartIcon />} loading={loading}>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="clinics" name="Clinics" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="doctors" name="Doctors" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
              {!monthlyData.some((item) => item.users > 0) && <Typography sx={{ mt: 1, textAlign: "center", fontSize: 11, color: "#94a3b8" }}>No registration dates found for the last six months.</Typography>}
            </ChartCard>
          </Grid>
          <Grid item xs={12} lg={4}>
            <ChartCard title="User Distribution" subtitle="Registered clinics compared with doctors" icon={<PeopleAltIcon />} loading={loading}>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={distributionData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total" name="Registered" fill="#2563eb" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
