import { useState } from "react";
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
    CssBaseline,
} from "@mui/material";

import PeopleOutlineIcon from "@mui/icons-material/PeopleOutline";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import StarOutlineIcon from "@mui/icons-material/StarOutline";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
 const APPBAR = 50;
/* ================================================= */
/* STATS CARD */
/* ================================================= */

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 3,
        p: 2,
        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
      }}
    >
      <CardContent sx={{ display: "flex", justifyContent: "space-between" }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          <Typography variant="h5" fontWeight={700}>
            {value}
          </Typography>
        </Box>
        <Box sx={{ color }}>{icon}</Box>
      </CardContent>
    </Card>
  );
}

/* ================================================= */
/* EMPTY STATE */
/* ================================================= */

function EmptyPatientsState({ onAdd }: { onAdd: () => void }) {
  return (
    <Card
      elevation={0}
      sx={{
        mt: 4,
        p: 6,
        borderRadius: 3,
        textAlign: "center",
        border: "1px dashed #d0d7e2",
        backgroundColor: "#fff",
      }}
    >
      <PeopleOutlineIcon sx={{ fontSize: 48, color: "#9ca3af", mb: 2 }} />
      <Typography variant="h6" fontWeight={600}>
        No Patients Found
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Start by adding your first patient to the clinic.
      </Typography>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={onAdd}
      >
        Add First Patient
      </Button>
    </Card>
  );
}

/* ================================================= */
/* MAIN PAGE */
/* ================================================= */

export default function PatientsProfile() {
  const [openCreate, setOpenCreate] = useState(false);

  // demo empty list
  const patients: any[] = [];

  return (
     <>
        <CssBaseline />
       <Box sx={{ pt: `${APPBAR}px`,minHeight: "100vh",    backgroundImage: "url('/background.svg')",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "center top",
    backgroundSize: "cover",}}>
       <Container maxWidth={false} sx={{ mt: 4 }}>

        {/* ========================================= */}
        {/* HEADER */}
        {/* ========================================= */}

        <Box
          sx={{
            mb: 4,
            borderRadius: 3,
            p: 3,
            color: "#fff",
            background:
              "linear-gradient(135deg, #2563eb, #7c3aed, #4f46e5)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -40,
              right: -40,
              width: 160,
              height: 160,
              bgcolor: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              filter: "blur(24px)",
            }}
          />
          <Typography variant="h4" fontWeight={700}>
            Patient Management
          </Typography>
          <Typography sx={{ opacity: 0.9, mt: 1 }}>
            Manage your patients, assign doctors, and track their progress
          </Typography>
        </Box>

        {/* ========================================= */}
        {/* STATS */}
        {/* ========================================= */}

        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Total Patients"
              value={0}
              icon={<PeopleOutlineIcon fontSize="large" />}
              color="#2563eb"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Active Patients"
              value={0}
              icon={<PersonOutlineIcon fontSize="large" />}
              color="#16a34a"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Completed"
              value={0}
              icon={<StarOutlineIcon fontSize="large" />}
              color="#9333ea"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="Connected Doctors"
              value={0}
              icon={<GroupAddOutlinedIcon fontSize="large" />}
              color="#4f46e5"
            />
          </Grid>
        </Grid>

        {/* ========================================= */}
        {/* SEARCH & FILTER */}
        {/* ========================================= */}

        <Card sx={{ borderRadius: 3, mb: 4 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search patients..."
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} md={6} textAlign="right">
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setOpenCreate(true)}
                >
                  Add Patient
                </Button>
              </Grid>
            </Grid>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 2 }}
            >
              Showing {patients.length} of {patients.length} patients
            </Typography>
          </CardContent>
        </Card>

        {/* ========================================= */}
        {/* EMPTY / LIST */}
        {/* ========================================= */}

        {patients.length === 0 ? (
          <EmptyPatientsState onAdd={() => setOpenCreate(true)} />
        ) : (
          <Box>Patient cards go here</Box>
        )}

        {/* ========================================= */}
        {/* ADD PATIENT MODAL */}
        {/* ========================================= */}

        <Dialog
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Add New Patient</DialogTitle>

          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Full Name *" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Phone Number *" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Gender *" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Date of Birth *" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Address *" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Medical Procedure" />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions>
            <Button onClick={() => setOpenCreate(false)}>Cancel</Button>
            <Button variant="contained">Create Patient</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
    </>
  );
}
