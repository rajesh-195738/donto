
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Link,
  Paper,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import MedicalServicesIcon from "@mui/icons-material/MedicalServices";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PersonIcon from "@mui/icons-material/Person";
import BusinessIcon from "@mui/icons-material/Business";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import VisibilityIcon from "@mui/icons-material/Visibility";

import Swal from "sweetalert2";

import { generateClient } from "aws-amplify/api";
import { getUrl } from "aws-amplify/storage";

import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

import { listClinicDocuments } from "../../../graphql/queries.js";
import * as queries from "../../../graphql/queries.js";

import {
  updateDoctor,
  updateClinic,
} from "../../../graphql/mutations.js";

import { sendEmail } from "../../../utils/sendEmail";
import { approvalTemplate } from "../../../utils/templates/approvalTemplate";
import { rejectionTemplate } from "../../../utils/templates/rejectionTemplate";

/* =====================================================
   TYPES
===================================================== */

interface ClinicRecord {
  id: string;
  clinic_id?: string;
  clinic_name?: string;
  admin_name?: string;
  email?: string;
  phone_number?: string;
  verification_status?: string;
  created_at?: string;
  verified_at?: string;
  website_url?: string;
  social_link?: string;
}

interface DoctorRecord {
  id: string;
  doctor_id?: string;
  dr_name?: string;
  email?: string;
  whatsapp_phone?: string;
  verification_status?: string;
  created_at?: string;
  verified_at?: string;
  identity_id?: string;
  documents?: string;
  specialty?: string;
  experience?: number;
}

interface DocumentRecord {
  type?: string;
  document_type?: string;
  s3Key?: string;
  file_url?: string;
  url?: string;
}

interface DashboardStats {
  totalUsers: number;
  totalClinics: number;
  totalDoctors: number;
  pendingClinics: number;
  pendingDoctors: number;
  approvedClinics: number;
  approvedDoctors: number;
  rejectedClinics: number;
  rejectedDoctors: number;
}

/* =====================================================
   CONSTANTS
===================================================== */

const PRIMARY = "#1e3a8a";
const ACTIVE_BLUE = "#2563eb";
const TEXT_COLOR = "#475569";
const MUTED = "#64748b";
const BORDER = "#e2e8f0";

const client = generateClient({ authMode: "userPool" });

const INITIAL_STATS: DashboardStats = {
  totalUsers: 0,
  totalClinics: 0,
  totalDoctors: 0,
  pendingClinics: 0,
  pendingDoctors: 0,
  approvedClinics: 0,
  approvedDoctors: 0,
  rejectedClinics: 0,
  rejectedDoctors: 0,
};

/* =====================================================
   DATE HELPERS
===================================================== */

const formatRegistrationDate = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateOnly = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getRecentRegistrations = <T extends { created_at?: string }>(
  items: T[]
): T[] => {
  return [...items]
    .filter((item) => {
      if (!item.created_at) return false;

      return !Number.isNaN(new Date(item.created_at).getTime());
    })
    .sort(
      (a, b) =>
        new Date(b.created_at!).getTime() -
        new Date(a.created_at!).getTime()
    );
};

const getStatusColor = (
  status?: string
): "success" | "warning" | "error" | "default" => {
  switch (status?.toUpperCase()) {
    case "APPROVED":
      return "success";

    case "PENDING":
      return "warning";

    case "REJECTED":
      return "error";

    default:
      return "default";
  }
};

/* =====================================================
   METRIC CARD
===================================================== */

interface MetricCardProps {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  color: string;
  background: string;
  loading: boolean;
}

const MetricCard = ({
  title,
  value,
  subtitle,
  icon,
  color,
  background,
  loading,
}: MetricCardProps) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5,
      height: "100%",
      border: `1px solid ${BORDER}`,
      borderRadius: 2,
      background: "#ffffff",
      transition: "all 0.2s ease",
      "&:hover": {
        boxShadow: "0 5px 18px rgba(15,23,42,0.07)",
        transform: "translateY(-2px)",
      },
    }}
  >
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      gap={1}
    >
      <Box minWidth={0}>
        <Typography
          fontSize={12}
          fontWeight={600}
          color={MUTED}
          mb={1}
        >
          {title}
        </Typography>

        {loading ? (
          <Skeleton width={65} height={42} />
        ) : (
          <Typography
            fontSize={28}
            fontWeight={700}
            color="#1e293b"
            lineHeight={1.2}
          >
            {value.toLocaleString("en-IN")}
          </Typography>
        )}
      </Box>

      <Box
        sx={{
          width: 46,
          height: 46,
          minWidth: 46,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: background,
          color,
        }}
      >
        {icon}
      </Box>
    </Box>

    <Typography
      fontSize={11}
      color={MUTED}
      mt={1.5}
    >
      {subtitle}
    </Typography>
  </Paper>
);

/* =====================================================
   SECTION HEADER
===================================================== */

const SectionHeader = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) => (
  <Box
    display="flex"
    alignItems="center"
    justifyContent="space-between"
    gap={2}
    mb={2}
  >
    <Box>
      <Typography
        fontSize={16}
        fontWeight={700}
        color={PRIMARY}
      >
        {title}
      </Typography>

      {subtitle && (
        <Typography
          fontSize={12}
          color={MUTED}
          mt={0.4}
        >
          {subtitle}
        </Typography>
      )}
    </Box>

    {action}
  </Box>
);

/* =====================================================
   REGISTRATION TABLE
===================================================== */

interface RegistrationTableProps {
  title: string;
  subtitle: string;
  total: number;
  loading: boolean;
  rows: Array<{
    id: string;
    name: string;
    email: string;
    created_at?: string;
    verification_status?: string;
  }>;
  type: "clinic" | "doctor";
}

const RegistrationTable = ({
  title,
  subtitle,
  total,
  loading,
  rows,
  type,
}: RegistrationTableProps) => {
  const [page, setPage] = useState(1);
  const rowsPerPage = 5;
  const pageCount = Math.max(1, Math.ceil(rows.length / rowsPerPage));
  const visibleRows = rows.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  useEffect(() => {
    setPage(1);
  }, [rows.length]);

  return (
  <Paper
    elevation={0}
    sx={{
      height: "100%",
      border: `1px solid ${BORDER}`,
      borderRadius: 2,
      overflow: "hidden",
      background: "#ffffff",
    }}
  >
    <Box
      p={2}
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      gap={1}
    >
      <Box display="flex" alignItems="center" gap={1.5}>
        <Avatar
          sx={{
            width: 38,
            height: 38,
            bgcolor: type === "clinic" ? "#eff6ff" : "#f0fdf4",
            color: type === "clinic" ? ACTIVE_BLUE : "#15803d",
          }}
        >
          {type === "clinic" ? (
            <BusinessIcon fontSize="small" />
          ) : (
            <PersonIcon fontSize="small" />
          )}
        </Avatar>

        <Box>
          <Typography fontSize={14} fontWeight={700} color="#334155">
            {title}
          </Typography>

          <Typography fontSize={11} color={MUTED}>
            {subtitle}
          </Typography>
        </Box>
      </Box>

      <Chip
        size="small"
        label={`${total} Total`}
        sx={{
          bgcolor: "#eff6ff",
          color: ACTIVE_BLUE,
          fontWeight: 600,
          fontSize: 11,
        }}
      />
    </Box>

    <Divider />

    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: "#f8fafc" }}>
            <TableCell
              sx={{
                fontSize: 11,
                fontWeight: 700,
                color: MUTED,
                py: 1.5,
              }}
            >
              {type === "clinic" ? "CLINIC" : "DOCTOR"}
            </TableCell>

            <TableCell
              sx={{
                fontSize: 11,
                fontWeight: 700,
                color: MUTED,
                py: 1.5,
              }}
            >
              REGISTERED ON
            </TableCell>

            <TableCell
              sx={{
                fontSize: 11,
                fontWeight: 700,
                color: MUTED,
                py: 1.5,
              }}
            >
              STATUS
            </TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton width={120} />
                  <Skeleton width={150} />
                </TableCell>
                <TableCell>
                  <Skeleton width={100} />
                </TableCell>
                <TableCell>
                  <Skeleton width={65} />
                </TableCell>
              </TableRow>
            ))
          ) : rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3}>
                <Box py={3} textAlign="center">
                  <CalendarMonthIcon
                    sx={{ color: "#94a3b8", fontSize: 28 }}
                  />
                  <Typography fontSize={12} color={MUTED} mt={1}>
                    No registration dates available
                  </Typography>
                </Box>
              </TableCell>
            </TableRow>
          ) : (
            visibleRows.map((row) => (
              <TableRow
                key={row.id}
                hover
                sx={{
                  "&:last-child td": { borderBottom: 0 },
                }}
              >
                <TableCell sx={{ py: 1.5 }}>
                  <Typography
                    fontSize={12}
                    fontWeight={600}
                    color="#334155"
                  >
                    {row.name || "Unnamed"}
                  </Typography>

                  <Typography
                    fontSize={11}
                    color={MUTED}
                    sx={{
                      maxWidth: 175,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {row.email || "No email"}
                  </Typography>
                </TableCell>

                <TableCell sx={{ py: 1.5 }}>
                  <Box display="flex" alignItems="center" gap={0.7}>
                    <AccessTimeIcon
                      sx={{ fontSize: 14, color: MUTED }}
                    />

                    <Typography fontSize={11} color={TEXT_COLOR}>
                      {formatRegistrationDate(row.created_at)}
                    </Typography>
                  </Box>
                </TableCell>

                <TableCell sx={{ py: 1.5 }}>
                  <Chip
                    size="small"
                    variant="outlined"
                    color={getStatusColor(row.verification_status)}
                    label={row.verification_status || "UNKNOWN"}
                    sx={{
                      fontSize: 10,
                      height: 23,
                      fontWeight: 600,
                    }}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>

    {!loading && rows.length > 0 && (
      <Box
        sx={{
          px: 2,
          py: 1.5,
          borderTop: `1px solid ${BORDER}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography fontSize={11} color={MUTED}>
          Showing {Math.min((page - 1) * rowsPerPage + 1, rows.length)}–
          {Math.min(page * rowsPerPage, rows.length)} of {rows.length}
        </Typography>

        {pageCount > 1 && (
          <Pagination
            count={pageCount}
            page={page}
            onChange={(_, value) => setPage(value)}
            size="small"
            color="primary"
            shape="rounded"
            siblingCount={0}
            boundaryCount={1}
          />
        )}
      </Box>
    )}
  </Paper>
  );
};

/* =====================================================
   ADMIN DASHBOARD
===================================================== */

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState<DashboardStats>(INITIAL_STATS);

  const [registeredClinics, setRegisteredClinics] = useState<ClinicRecord[]>([]);
  const [registeredDoctors, setRegisteredDoctors] = useState<DoctorRecord[]>([]);

  const [pendingDoctors, setPendingDoctors] = useState<DoctorRecord[]>([]);
  const [pendingClinics, setPendingClinics] = useState<ClinicRecord[]>([]);
  const [pendingDoctorPage, setPendingDoctorPage] = useState(1);
  const [pendingClinicPage, setPendingClinicPage] = useState(1);
  const pendingRowsPerPage = 5;

  const [doctorDocs, setDoctorDocs] = useState<DocumentRecord[]>([]);
  const [clinicDocs, setClinicDocs] = useState<any[]>([]);

  const [selectedDoctor, setSelectedDoctor] = useState<DoctorRecord | null>(null);
  const [selectedClinic, setSelectedClinic] = useState<ClinicRecord | null>(null);

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  /* =====================================================
     FETCH ALL DASHBOARD DATA
  ===================================================== */

  const fetchAll = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [
        clinicsRes,
        doctorsRes,
        pendingDoctorsRes,
        pendingClinicsRes,
      ]: any = await Promise.all([
        client.graphql({
          query: queries.listClinics,
          authMode: "userPool",
        }),

        client.graphql({
          query: queries.listDoctors,
          authMode: "userPool",
        }),

        client.graphql({
          query: queries.listDoctors,
          variables: {
            filter: {
              verification_status: { eq: "PENDING" },
            },
          },
          authMode: "userPool",
        }),

        client.graphql({
          query: queries.listClinics,
          variables: {
            filter: {
              verification_status: { eq: "PENDING" },
            },
          },
          authMode: "userPool",
        }),
      ]);

      const rawClinics =
        clinicsRes?.data?.listClinics?.items?.filter(Boolean) ?? [];

      const rawDoctors =
        doctorsRes?.data?.listDoctors?.items?.filter(Boolean) ?? [];

      const rawPendingDoctors =
        pendingDoctorsRes?.data?.listDoctors?.items?.filter(Boolean) ?? [];

      const rawPendingClinics =
        pendingClinicsRes?.data?.listClinics?.items?.filter(Boolean) ?? [];

      // Decrypt all records using the existing application helper.
      const [
        clinics,
        doctors,
        decryptedPendingDoctors,
        decryptedPendingClinics,
      ] = await Promise.all([
        Promise.all(rawClinics.map((item: any) => decryptPayload(item))),
        Promise.all(rawDoctors.map((item: any) => decryptPayload(item))),
        Promise.all(rawPendingDoctors.map((item: any) => decryptPayload(item))),
        Promise.all(rawPendingClinics.map((item: any) => decryptPayload(item))),
      ]);

      const validClinics = clinics.filter(Boolean) as ClinicRecord[];
      const validDoctors = doctors.filter(Boolean) as DoctorRecord[];

      const validPendingClinics =
        decryptedPendingClinics.filter(Boolean) as ClinicRecord[];

      const validPendingDoctors =
        decryptedPendingDoctors.filter(Boolean) as DoctorRecord[];

      setRegisteredClinics(validClinics);
      setRegisteredDoctors(validDoctors);

      setPendingClinics(validPendingClinics);
      setPendingDoctors(validPendingDoctors);

      setStats({
        totalUsers: validClinics.length + validDoctors.length,
        totalClinics: validClinics.length,
        totalDoctors: validDoctors.length,

        pendingClinics: validClinics.filter(
          (item) => item.verification_status === "PENDING"
        ).length,

        pendingDoctors: validDoctors.filter(
          (item) => item.verification_status === "PENDING"
        ).length,

        approvedClinics: validClinics.filter(
          (item) => item.verification_status === "APPROVED"
        ).length,

        approvedDoctors: validDoctors.filter(
          (item) => item.verification_status === "APPROVED"
        ).length,

        rejectedClinics: validClinics.filter(
          (item) => item.verification_status === "REJECTED"
        ).length,

        rejectedDoctors: validDoctors.filter(
          (item) => item.verification_status === "REJECTED"
        ).length,
      });
    } catch (err: any) {
      console.error("AdminDashboard fetchAll error:", err);

      Swal.fire(
        "Error loading admin data",
        err?.errors?.[0]?.message ||
          err?.message ||
          "Unable to load dashboard information.",
        "error"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    setPendingDoctorPage(1);
  }, [pendingDoctors.length]);

  useEffect(() => {
    setPendingClinicPage(1);
  }, [pendingClinics.length]);

  /* =====================================================
     FETCH CLINIC DOCUMENTS
  ===================================================== */

  const fetchClinicDocuments = async (clinicId: string) => {
    try {
      setClinicDocs([]);

      const res: any = await client.graphql({
        query: listClinicDocuments,
        variables: {
          filter: {
            clinic_id: { eq: clinicId },
          },
        },
        authMode: "userPool",
      });

      setClinicDocs(
        res?.data?.listClinicDocuments?.items?.filter(Boolean) || []
      );
    } catch (err) {
      console.error("Failed to fetch clinic documents", err);

      Swal.fire(
        "Error",
        "Unable to load clinic documents.",
        "error"
      );
    }
  };

  /* =====================================================
     FETCH DOCTOR DOCUMENTS
  ===================================================== */

  const fetchDoctorDocuments = async (doctor: DoctorRecord) => {
    try {
      setDoctorDocs([]);

      if (!doctor?.documents) {
        return;
      }

      if (!doctor.identity_id) {
        console.error("Missing identity_id for doctor:", doctor);

        Swal.fire(
          "Error",
          "Doctor identity not found. Please check the registration record.",
          "error"
        );

        return;
      }

      let parsedDocs: DocumentRecord[] = [];

      try {
        parsedDocs = JSON.parse(doctor.documents || "[]");
      } catch (error) {
        console.error("Invalid doctor documents JSON:", error);

        Swal.fire(
          "Error",
          "Doctor document information is invalid.",
          "error"
        );

        return;
      }

      if (!Array.isArray(parsedDocs) || parsedDocs.length === 0) {
        return;
      }

      const docsWithUrls = await Promise.all(
        parsedDocs.map(async (doc) => {
          try {
            if (!doc?.s3Key) {
              return null;
            }

            const { url } = await getUrl({
              key: doc.s3Key,
              options: {
                expiresIn: 3600,
                accessLevel: "protected",
                targetIdentityId: doctor.identity_id!,
              },
            });

            return {
              ...doc,
              url: url.toString(),
            };
          } catch (error) {
            console.error("Failed to generate doctor document URL:", error);
            return null;
          }
        })
      );

      setDoctorDocs(docsWithUrls.filter(Boolean) as DocumentRecord[]);
    } catch (err) {
      console.error("Failed to load doctor documents:", err);

      Swal.fire(
        "Error",
        "Failed to load doctor documents.",
        "error"
      );
    }
  };

  /* =====================================================
     APPROVE DOCTOR
  ===================================================== */

  const approveDoctor = async (doctor: DoctorRecord) => {
    if (!doctor?.id) return;

    setActionLoading(doctor.id);

    try {
      const res: any = await client.graphql({
        query: updateDoctor,
        authMode: "userPool",
        variables: {
          input: {
            id: doctor.id,
            verification_status: "APPROVED",
            verified_at: new Date().toISOString(),
          },
        },
      });

      if (!res?.data?.updateDoctor) {
        throw new Error("Doctor update returned no data.");
      }

      if (doctor.email) {
  await sendEmail({
    to: doctor.email,
    subject: "Donto Verification Approved",
    html: approvalTemplate({
      name: doctor.dr_name || "Doctor",
      type: "doctor",
    }),
  });
}

      setSelectedDoctor(null);
      setDoctorDocs([]);

      await fetchAll(true);

      Swal.fire(
        "Approved",
        "Doctor verified successfully.",
        "success"
      );
    } catch (err: any) {
      console.error("Approve doctor failed:", err);

      Swal.fire(
        "Approval Failed",
        err?.message || "Unable to approve doctor.",
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =====================================================
     REJECT DOCTOR
  ===================================================== */

  const rejectDoctor = async (doctor: DoctorRecord) => {
    setSelectedDoctor(null);

    const { value: reason, isConfirmed } = await Swal.fire({
      title: "Reject Doctor",
      input: "textarea",
      inputLabel: "Rejection reason",
      inputPlaceholder: "Enter rejection reason...",
      showCancelButton: true,
      confirmButtonText: "Reject",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
    });

    if (!isConfirmed) {
      setSelectedDoctor(doctor);
      return;
    }

    if (!reason?.trim()) {
      await Swal.fire(
        "Required",
        "Rejection reason is required.",
        "warning"
      );

      setSelectedDoctor(doctor);
      return;
    }

    setActionLoading(doctor.id);

    try {
      await client.graphql({
        query: updateDoctor,
        authMode: "userPool",
        variables: {
          input: {
            id: doctor.id,
            verification_status: "REJECTED",
            rejection_reason: reason,
          },
        },
      });

      if (doctor.email) {
  await sendEmail({
    to: doctor.email,
    subject: "Donto Verification Rejected",
    html: rejectionTemplate({
      name: doctor.dr_name || "Doctor",
      reason,
      type: "doctor",
    }),
  });
}

      await fetchAll(true);

      Swal.fire(
        "Rejected",
        "Doctor rejected successfully.",
        "info"
      );
    } catch (err: any) {
      console.error("Reject doctor failed:", err);

      Swal.fire(
        "Rejection Failed",
        err?.message || "Unable to reject doctor.",
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =====================================================
     APPROVE CLINIC
  ===================================================== */

  const approveClinic = async (clinic: ClinicRecord) => {
    if (!clinic?.id) return;

    setActionLoading(clinic.id);

    try {
      const res: any = await client.graphql({
        query: updateClinic,
        authMode: "userPool",
        variables: {
          input: {
            id: clinic.id,
            verification_status: "APPROVED",
            verified_at: new Date().toISOString(),
          },
        },
      });

      if (!res?.data?.updateClinic) {
        throw new Error("Clinic update returned no data.");
      }

      if (clinic.email) {
  await sendEmail({
    to: clinic.email,
    subject: "Donto Clinic Verification Approved",
    html: approvalTemplate({
      name: clinic.clinic_name || "Clinic",
      type: "clinic",
    }),
  });
}

      setSelectedClinic(null);

      await fetchAll(true);

      Swal.fire(
        "Approved",
        "Clinic verified successfully.",
        "success"
      );
    } catch (err: any) {
      console.error("Approve clinic failed:", err);

      Swal.fire(
        "Approval Failed",
        err?.message || "Unable to approve clinic.",
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =====================================================
     REJECT CLINIC
  ===================================================== */

  const rejectClinic = async (clinic: ClinicRecord) => {
    setSelectedClinic(null);

    const { value: reason, isConfirmed } = await Swal.fire({
      title: "Reject Clinic",
      input: "textarea",
      inputLabel: "Rejection reason",
      inputPlaceholder: "Enter rejection reason...",
      showCancelButton: true,
      confirmButtonText: "Reject",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
    });

    if (!isConfirmed) {
      setSelectedClinic(clinic);
      return;
    }

    if (!reason?.trim()) {
      await Swal.fire(
        "Required",
        "Rejection reason is required.",
        "warning"
      );

      setSelectedClinic(clinic);
      return;
    }

    setActionLoading(clinic.id);

    try {
      await client.graphql({
        query: updateClinic,
        authMode: "userPool",
        variables: {
          input: {
            id: clinic.id,
            verification_status: "REJECTED",
            rejection_reason: reason,
          },
        },
      });

      if (clinic.email) {
  await sendEmail({
    to: clinic.email,
    subject: "Donto Clinic Verification Rejected",
    html: rejectionTemplate({
      name: clinic.clinic_name || "Clinic",
      reason,
      type: "clinic",
    }),
  });
}
      await fetchAll(true);

      Swal.fire(
        "Rejected",
        "Clinic rejected successfully.",
        "info"
      );
    } catch (err: any) {
      console.error("Reject clinic failed:", err);

      Swal.fire(
        "Rejection Failed",
        err?.message || "Unable to reject clinic.",
        "error"
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* =====================================================
     RECENT REGISTRATIONS
  ===================================================== */

  const recentClinics = getRecentRegistrations(registeredClinics);
  const recentDoctors = getRecentRegistrations(registeredDoctors);

  // Pending queues are also shown newest-first and paginated independently.
  const sortedPendingDoctors = [...pendingDoctors].sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );
  const sortedPendingClinics = [...pendingClinics].sort(
    (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
  );
  const pendingDoctorPageCount = Math.max(1, Math.ceil(sortedPendingDoctors.length / pendingRowsPerPage));
  const pendingClinicPageCount = Math.max(1, Math.ceil(sortedPendingClinics.length / pendingRowsPerPage));
  const visiblePendingDoctors = sortedPendingDoctors.slice(
    (pendingDoctorPage - 1) * pendingRowsPerPage,
    pendingDoctorPage * pendingRowsPerPage
  );
  const visiblePendingClinics = sortedPendingClinics.slice(
    (pendingClinicPage - 1) * pendingRowsPerPage,
    pendingClinicPage * pendingRowsPerPage
  );

  const totalPending = stats.pendingClinics + stats.pendingDoctors;
  const totalApproved = stats.approvedClinics + stats.approvedDoctors;
  const totalRejected = stats.rejectedClinics + stats.rejectedDoctors;

  /* =====================================================
     DASHBOARD UI
  ===================================================== */

  return (
    <Container
      maxWidth={false}
      sx={{
        py: 3,
        px: { xs: 1, sm: 2, md: 3 },
        fontFamily: "inherit",
      }}
    >
     {/* ===============================================
    WELCOME BANNER
=============================================== */}

<Paper
  elevation={0}
  sx={{
    mb: 3,
    p: { xs: 2.5, md: 3 },
    borderRadius: 2,
    color: "#ffffff",
    background: "linear-gradient(110deg, #1e3a8a 0%, #2563eb 100%)",
    position: "relative",
    overflow: "hidden",
  }}
>
  <Box
    sx={{
      position: "absolute",
      right: -25,
      top: -55,
      width: 200,
      height: 200,
      borderRadius: "50%",
      background: "rgba(255,255,255,0.07)",
    }}
  />

  <Box
    position="relative"
    zIndex={1}
    display="flex"
    justifyContent="space-between"
    alignItems={{ xs: "flex-start", sm: "center" }}
    flexDirection={{ xs: "column", sm: "row" }}
    gap={2}
  >
    <Box>
      <Typography
        fontSize={{ xs: 20, md: 25 }}
        fontWeight={700}
      >
        Donto Platform Overview
      </Typography>

      <Typography
        fontSize={13}
        sx={{ color: "#dbeafe", mt: 0.8 }}
      >
        Monitor registrations, verification activity and platform users.
      </Typography>

      <Box display="flex" alignItems="center" gap={1} mt={2}>
        <CalendarMonthIcon sx={{ fontSize: 16 }} />

        <Typography fontSize={11} color="#dbeafe">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "2-digit",
            month: "long",
            year: "numeric",
          })}
        </Typography>
      </Box>
    </Box>

    <Button
      variant="outlined"
      startIcon={<RefreshIcon />}
      onClick={() => fetchAll(true)}
      disabled={loading || refreshing}
      sx={{
        textTransform: "none",
        fontSize: 12,
        fontWeight: 700,
        color: "#ffffff",
        borderColor: "rgba(255,255,255,0.55)",
        bgcolor: "rgba(255,255,255,0.08)",
        whiteSpace: "nowrap",
        "&:hover": {
          borderColor: "#ffffff",
          bgcolor: "rgba(255,255,255,0.18)",
        },
      }}
    >
      {refreshing ? "Refreshing..." : "Refresh Dashboard"}
    </Button>
  </Box>
</Paper>

      {/* ===============================================
          MAIN METRICS
      =============================================== */}

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            title="Total Users"
            value={stats.totalUsers}
            subtitle="Total registered clinics and doctors"
            icon={<PeopleAltIcon />}
            color="#2563eb"
            background="#eff6ff"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            title="Registered Clinics"
            value={stats.totalClinics}
            subtitle="Total clinics on Donto"
            icon={<LocalHospitalIcon />}
            color="#15803d"
            background="#f0fdf4"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            title="Registered Doctors"
            value={stats.totalDoctors}
            subtitle="Total doctors on Donto"
            icon={<MedicalServicesIcon />}
            color="#6d28d9"
            background="#f5f3ff"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} lg={3}>
          <MetricCard
            title="Pending Verification"
            value={totalPending}
            subtitle="Clinics and doctors awaiting review"
            icon={<PendingActionsIcon />}
            color="#d97706"
            background="#fffbeb"
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* ===============================================
          VERIFICATION SUMMARY
      =============================================== */}

      <SectionHeader
        title="Verification Summary"
        subtitle="Current registration verification status"
      />

      <Grid container spacing={2} mb={4}>
        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              border: `1px solid ${BORDER}`,
              borderRadius: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar
                sx={{
                  bgcolor: "#f0fdf4",
                  color: "#15803d",
                  width: 40,
                  height: 40,
                }}
              >
                <CheckCircleOutlineIcon />
              </Avatar>

              <Box>
                <Typography fontSize={12} color={MUTED}>
                  Approved Registrations
                </Typography>

                {loading ? (
                  <Skeleton width={50} />
                ) : (
                  <Typography fontSize={22} fontWeight={700} color="#15803d">
                    {totalApproved}
                  </Typography>
                )}
              </Box>
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Box display="flex" justifyContent="space-between">
              <Typography fontSize={11} color={MUTED}>
                Clinics: {stats.approvedClinics}
              </Typography>

              <Typography fontSize={11} color={MUTED}>
                Doctors: {stats.approvedDoctors}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              border: `1px solid ${BORDER}`,
              borderRadius: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar
                sx={{
                  bgcolor: "#fffbeb",
                  color: "#d97706",
                  width: 40,
                  height: 40,
                }}
              >
                <PendingActionsIcon />
              </Avatar>

              <Box>
                <Typography fontSize={12} color={MUTED}>
                  Pending Registrations
                </Typography>

                {loading ? (
                  <Skeleton width={50} />
                ) : (
                  <Typography fontSize={22} fontWeight={700} color="#d97706">
                    {totalPending}
                  </Typography>
                )}
              </Box>
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Box display="flex" justifyContent="space-between">
              <Typography fontSize={11} color={MUTED}>
                Clinics: {stats.pendingClinics}
              </Typography>

              <Typography fontSize={11} color={MUTED}>
                Doctors: {stats.pendingDoctors}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              border: `1px solid ${BORDER}`,
              borderRadius: 2,
            }}
          >
            <Box display="flex" alignItems="center" gap={1.5}>
              <Avatar
                sx={{
                  bgcolor: "#fef2f2",
                  color: "#dc2626",
                  width: 40,
                  height: 40,
                }}
              >
                <CancelOutlinedIcon />
              </Avatar>

              <Box>
                <Typography fontSize={12} color={MUTED}>
                  Rejected Registrations
                </Typography>

                {loading ? (
                  <Skeleton width={50} />
                ) : (
                  <Typography fontSize={22} fontWeight={700} color="#dc2626">
                    {totalRejected}
                  </Typography>
                )}
              </Box>
            </Box>

            <Divider sx={{ my: 1.5 }} />

            <Box display="flex" justifyContent="space-between">
              <Typography fontSize={11} color={MUTED}>
                Clinics: {stats.rejectedClinics}
              </Typography>

              <Typography fontSize={11} color={MUTED}>
                Doctors: {stats.rejectedDoctors}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* ===============================================
          PENDING VERIFICATIONS
      =============================================== */}

      <SectionHeader
        title="Pending Verifications"
        subtitle="Review and verify newly registered clinics and doctors"
      />

      <Grid container spacing={2.5}mb={3}>
        {/* DOCTORS */}

        <Grid item xs={12} md={6} sx={{ display: "flex" }}>
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              height: "100%",
              minHeight: 560,
              display: "flex",
              flexDirection: "column",
              border: `1px solid ${BORDER}`,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <Box
              p={2}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <MedicalServicesIcon sx={{ color: ACTIVE_BLUE }} />

                <Typography fontSize={14} fontWeight={700} color="#334155">
                  Doctors
                </Typography>
              </Box>

              <Chip
                size="small"
                label={pendingDoctors.length}
                color="warning"
                sx={{ fontWeight: 600 }}
              />
            </Box>

            <Divider />

            <Box sx={{ flex: 1, minHeight: 390 }}>
              {loading ? (
              <Box p={2}>
                <Skeleton height={55} />
                <Skeleton height={55} />
              </Box>
            ) : pendingDoctors.length === 0 ? (
              <Box py={4} textAlign="center">
                <CheckCircleOutlineIcon
                  sx={{ color: "#16a34a", fontSize: 30 }}
                />

                <Typography
                  fontSize={13}
                  color={MUTED}
                  mt={1}
                >
                  No pending doctor verifications
                </Typography>
              </Box>
            ) : (
              visiblePendingDoctors.map((doctor) => (
                <Box key={doctor.id}>
                  <Box
                    px={2}
                    py={1.5}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    gap={1}
                  >
                    <Box minWidth={0}>
                      <Typography
                        fontSize={13}
                        fontWeight={600}
                        color="#334155"
                      >
                        {doctor.dr_name || "Unnamed Doctor"}
                      </Typography>

                      <Typography
                        fontSize={11}
                        color={MUTED}
                        sx={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {doctor.email}
                      </Typography>

                      <Typography
                        fontSize={10}
                        color={MUTED}
                        mt={0.5}
                      >
                        Registered: {formatDateOnly(doctor.created_at)}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<VisibilityIcon />}
                      disabled={actionLoading === doctor.id}
                      onClick={() => {
                        setSelectedDoctor(doctor);
                        fetchDoctorDocuments(doctor);
                      }}
                      sx={{
                        textTransform: "none",
                        fontSize: 11,
                        whiteSpace: "nowrap",
                        backgroundColor: ACTIVE_BLUE,
                      }}
                    >
                      Review
                    </Button>
                  </Box>

                  <Divider />
                </Box>
              ))
              )}
            </Box>

            {!loading && pendingDoctors.length > 0 && (
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  mt: "auto",
                  minHeight: 64,
                  borderTop: `1px solid ${BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography fontSize={11} color={MUTED}>
                  Showing {Math.min((pendingDoctorPage - 1) * pendingRowsPerPage + 1, pendingDoctors.length)}–
                  {Math.min(pendingDoctorPage * pendingRowsPerPage, pendingDoctors.length)} of {pendingDoctors.length}
                </Typography>
                {pendingDoctorPageCount > 1 && (
                  <Pagination
                    count={pendingDoctorPageCount}
                    page={pendingDoctorPage}
                    onChange={(_, value) => setPendingDoctorPage(value)}
                    size="small"
                    color="primary"
                    shape="rounded"
                    siblingCount={0}
                    boundaryCount={1}
                  />
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* CLINICS */}

        <Grid item xs={12} md={6} sx={{ display: "flex" }}>
          <Paper
            elevation={0}
            sx={{
              width: "100%",
              height: "100%",
              minHeight: 560,
              display: "flex",
              flexDirection: "column",
              border: `1px solid ${BORDER}`,
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <Box
              p={2}
              display="flex"
              justifyContent="space-between"
              alignItems="center"
            >
              <Box display="flex" alignItems="center" gap={1}>
                <LocalHospitalIcon sx={{ color: ACTIVE_BLUE }} />

                <Typography fontSize={14} fontWeight={700} color="#334155">
                  Clinics
                </Typography>
              </Box>

              <Chip
                size="small"
                label={pendingClinics.length}
                color="warning"
                sx={{ fontWeight: 600 }}
              />
            </Box>

            <Divider />

            <Box sx={{ flex: 1, minHeight: 390 }}>
              {loading ? (
              <Box p={2}>
                <Skeleton height={55} />
                <Skeleton height={55} />
              </Box>
            ) : pendingClinics.length === 0 ? (
              <Box py={4} textAlign="center">
                <CheckCircleOutlineIcon
                  sx={{ color: "#16a34a", fontSize: 30 }}
                />

                <Typography
                  fontSize={13}
                  color={MUTED}
                  mt={1}
                >
                  No pending clinic verifications
                </Typography>
              </Box>
            ) : (
              visiblePendingClinics.map((clinic) => (
                <Box key={clinic.id}>
                  <Box
                    px={2}
                    py={1.5}
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    gap={1}
                  >
                    <Box minWidth={0}>
                      <Typography
                        fontSize={13}
                        fontWeight={600}
                        color="#334155"
                      >
                        {clinic.clinic_name || "Unnamed Clinic"}
                      </Typography>

                      <Typography
                        fontSize={11}
                        color={MUTED}
                        sx={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {clinic.email}
                      </Typography>

                      <Typography
                        fontSize={10}
                        color={MUTED}
                        mt={0.5}
                      >
                        Registered: {formatDateOnly(clinic.created_at)}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<VisibilityIcon />}
                      disabled={actionLoading === clinic.id}
                      onClick={() => {
                        setSelectedClinic(clinic);
                        fetchClinicDocuments(clinic.clinic_id || "");
                      }}
                      sx={{
                        textTransform: "none",
                        fontSize: 11,
                        whiteSpace: "nowrap",
                        backgroundColor: ACTIVE_BLUE,
                      }}
                    >
                      Review
                    </Button>
                  </Box>

                  <Divider />
                </Box>
              ))
              )}
            </Box>

            {!loading && pendingClinics.length > 0 && (
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  mt: "auto",
                  minHeight: 64,
                  borderTop: `1px solid ${BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <Typography fontSize={11} color={MUTED}>
                  Showing {Math.min((pendingClinicPage - 1) * pendingRowsPerPage + 1, pendingClinics.length)}–
                  {Math.min(pendingClinicPage * pendingRowsPerPage, pendingClinics.length)} of {pendingClinics.length}
                </Typography>
                {pendingClinicPageCount > 1 && (
                  <Pagination
                    count={pendingClinicPageCount}
                    page={pendingClinicPage}
                    onChange={(_, value) => setPendingClinicPage(value)}
                    size="small"
                    color="primary"
                    shape="rounded"
                    siblingCount={0}
                    boundaryCount={1}
                  />
                )}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
       {/* ===============================================
          RECENT REGISTRATIONS
      =============================================== */}

      <SectionHeader
        title="Registration Overview"
        subtitle="Latest clinic and doctor registrations, sorted by registration date"
      />

      <Grid container spacing={2.5} mb={4}>
       

        <Grid item xs={12} xl={6}>
          <RegistrationTable
            title="Recent Doctors"
            subtitle="Latest registered doctors"
            total={registeredDoctors.length}
            loading={loading}
            type="doctor"
            rows={recentDoctors.map((doctor) => ({
              id: doctor.id,
              name: doctor.dr_name || "",
              email: doctor.email || "",
              created_at: doctor.created_at,
              verification_status: doctor.verification_status,
            }))}
          />
        </Grid>
         <Grid item xs={12} xl={6}>
          <RegistrationTable
            title="Recent Clinics"
            subtitle="Latest registered clinics"
            total={registeredClinics.length}
            loading={loading}
            type="clinic"
            rows={recentClinics.map((clinic) => ({
              id: clinic.id,
              name: clinic.clinic_name || "",
              email: clinic.email || "",
              created_at: clinic.created_at,
              verification_status: clinic.verification_status,
            }))}
          />
        </Grid>
      </Grid>
      {/* ===============================================
          DOCTOR VERIFICATION DIALOG
      =============================================== */}

      <Dialog
        open={!!selectedDoctor}
        onClose={() => {
          if (actionLoading) return;

          setSelectedDoctor(null);
          setDoctorDocs([]);
        }}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            color: PRIMARY,
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
          Doctor Verification
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          {selectedDoctor && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: "#f8fafc",
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Typography fontSize={15} fontWeight={700}>
                {selectedDoctor.dr_name}
              </Typography>

              <Typography fontSize={12} color={MUTED} mt={0.5}>
                {selectedDoctor.email}
              </Typography>

              <Typography fontSize={12} color={MUTED} mt={0.5}>
                Registration date: {formatRegistrationDate(selectedDoctor.created_at)}
              </Typography>

              {selectedDoctor.specialty && (
                <Typography fontSize={12} color={MUTED} mt={0.5}>
                  Specialty: {selectedDoctor.specialty}
                </Typography>
              )}
            </Paper>
          )}

          <Typography fontSize={14} fontWeight={700} mb={2}>
            Uploaded Documents
          </Typography>

          {doctorDocs.length === 0 ? (
            <Alert severity="info">
              No documents uploaded or no accessible documents were found.
            </Alert>
          ) : (
            doctorDocs.map((doc, index) => (
              <Box
                key={index}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                py={1.5}
                borderBottom={`1px solid ${BORDER}`}
              >
                <Box>
                  <Typography fontSize={13} fontWeight={600}>
                    {doc.type || `Document ${index + 1}`}
                  </Typography>
                </Box>

                {doc.url && (
                  <Button
                    component="a"
                    href={doc.url}
                    target="_blank"
                    rel="noreferrer"
                    size="small"
                    variant="outlined"
                    sx={{ textTransform: "none" }}
                  >
                    View Document
                  </Button>
                )}
              </Box>
            ))
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="error"
            variant="outlined"
            disabled={!!actionLoading}
            onClick={() => {
              if (selectedDoctor) {
                rejectDoctor(selectedDoctor);
              }
            }}
            sx={{ textTransform: "none" }}
          >
            Reject
          </Button>

          <Button
            variant="contained"
            disabled={!!actionLoading}
            onClick={() => {
              if (selectedDoctor) {
                approveDoctor(selectedDoctor);
              }
            }}
            sx={{ textTransform: "none" }}
          >
            {actionLoading === selectedDoctor?.id
              ? "Processing..."
              : "Approve Doctor"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ===============================================
          CLINIC VERIFICATION DIALOG
      =============================================== */}

      <Dialog
        open={!!selectedClinic}
        onClose={() => {
          if (actionLoading) return;
          setSelectedClinic(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            fontWeight: 700,
            color: PRIMARY,
            borderBottom: `1px solid ${BORDER}`,
          }}
        >
          Clinic Verification
        </DialogTitle>

        <DialogContent sx={{ pt: 3 }}>
          {selectedClinic && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                bgcolor: "#f8fafc",
                borderRadius: 2,
                mb: 3,
              }}
            >
              <Typography fontSize={15} fontWeight={700}>
                {selectedClinic.clinic_name}
              </Typography>

              <Typography fontSize={12} color={MUTED} mt={0.5}>
                {selectedClinic.email}
              </Typography>

              <Typography fontSize={12} color={MUTED} mt={0.5}>
                Registration date: {formatRegistrationDate(selectedClinic.created_at)}
              </Typography>

              {selectedClinic.admin_name && (
                <Typography fontSize={12} color={MUTED} mt={0.5}>
                  Admin: {selectedClinic.admin_name}
                </Typography>
              )}
            </Paper>
          )}

          <Typography fontSize={14} fontWeight={700} mb={2}>
            Uploaded Documents
          </Typography>

          {clinicDocs.length === 0 ? (
            <Alert severity="info">
              No clinic documents uploaded.
            </Alert>
          ) : (
            clinicDocs.map((doc, index) => (
              <Box
                key={doc.id || index}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                py={1.5}
                borderBottom={`1px solid ${BORDER}`}
              >
                <Typography fontSize={13} fontWeight={500}>
                  {doc.document_type || `Document ${index + 1}`}
                </Typography>

                {doc.file_url && (
                  <Button
                    component="a"
                    href={doc.file_url}
                    target="_blank"
                    rel="noreferrer"
                    size="small"
                    variant="outlined"
                    sx={{ textTransform: "none" }}
                  >
                    View Document
                  </Button>
                )}
              </Box>
            ))
          )}

          <Divider sx={{ my: 2 }} />

          <Typography fontSize={13} fontWeight={600} mb={1}>
            Website
          </Typography>

          {selectedClinic?.website_url ? (
            <Link
              href={selectedClinic.website_url}
              target="_blank"
              rel="noreferrer"
              fontSize={12}
            >
              Open Website
            </Link>
          ) : (
            <Typography fontSize={12} color={MUTED}>
              Not provided
            </Typography>
          )}

          <Typography fontSize={13} fontWeight={600} mt={2} mb={1}>
            Social Link
          </Typography>

          {selectedClinic?.social_link ? (
            <Link
              href={selectedClinic.social_link}
              target="_blank"
              rel="noreferrer"
              fontSize={12}
            >
              Open Social Link
            </Link>
          ) : (
            <Typography fontSize={12} color={MUTED}>
              Not provided
            </Typography>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="error"
            variant="outlined"
            disabled={!!actionLoading}
            onClick={() => {
              if (selectedClinic) {
                rejectClinic(selectedClinic);
              }
            }}
            sx={{ textTransform: "none" }}
          >
            Reject
          </Button>

          <Button
            variant="contained"
            disabled={!!actionLoading}
            onClick={() => {
              if (selectedClinic) {
                approveClinic(selectedClinic);
              }
            }}
            sx={{ textTransform: "none" }}
          >
            {actionLoading === selectedClinic?.id
              ? "Processing..."
              : "Approve Clinic"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
