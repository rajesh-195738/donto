import { useEffect, useState } from "react";
import {
  Box,
  TextField,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Typography,
  Chip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

import { generateClient } from "aws-amplify/api";
import type { GraphQLResult } from "aws-amplify/api";
import { listDoctors, listClinics } from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";



type SearchResult = {
  id: string;
  type: "Doctor" | "Clinic";
  title: string;
  subtitle: string;
  doctor_id?: string;
  clinic_id?: string;
};

export default function Search() {
  const navigate = useNavigate();
  const client = generateClient({ authMode: "userPool" });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const debounce = setTimeout(() => {
      globalSearch(query.trim().toLowerCase());
    }, 400);

    return () => clearTimeout(debounce);
  }, [query]);

  const globalSearch = async (text: string) => {
    setLoading(true);

    try {
      const [doctorRes, clinicRes] = (await Promise.all([
        client.graphql({
          query: listDoctors,
          variables: { limit: 50 },
          authMode: "userPool",
        }),
        client.graphql({
          query: listClinics,
          variables: { limit: 50 },
          authMode: "userPool",
        }),
      ])) as [GraphQLResult<any>, GraphQLResult<any>];

      /* ================= DOCTORS ================= */
      const doctorsRaw = doctorRes.data?.listDoctors?.items || [];
      const doctors: SearchResult[] = [];

      for (const d of doctorsRaw) {
        const decrypted = await decryptPayload({
          dr_name: d.dr_name,
        });

        if (
          decrypted.dr_name &&
          decrypted.dr_name.toLowerCase().includes(text)
        ) {
          doctors.push({
            id: d.id,
            doctor_id: d.doctor_id,
            type: "Doctor",
            title: decrypted.dr_name,
            subtitle: "Doctor",
          });
        }
      }

      /* ================= CLINICS ================= */
      const clinicsRaw = clinicRes.data?.listClinics?.items || [];
      const clinics: SearchResult[] = [];

      for (const c of clinicsRaw) {
        const decrypted = await decryptPayload({
          clinic_name: c.clinic_name,
        });

        if (
          decrypted.clinic_name &&
          decrypted.clinic_name.toLowerCase().includes(text)
        ) {
          clinics.push({
            id: c.id,
            clinic_id: c.clinic_id,
            type: "Clinic",
            title: decrypted.clinic_name,
            subtitle: "Clinic",
          });
        }
      }

      setResults([...doctors, ...clinics]);
    } catch (error) {
      console.error("Encrypted global search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 600, mx: "auto" }}>
      <TextField
        fullWidth
        autoFocus
        placeholder="Search doctor or clinic name…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {loading && (
        <Box sx={{ textAlign: "center", mt: 2 }}>
          <CircularProgress size={24} />
        </Box>
      )}

      {!loading && query && results.length === 0 && (
        <Typography sx={{ mt: 2 }} color="text.secondary">
          No results found
        </Typography>
      )}

      <List>
        {results.map((item) => (
          <ListItem
            key={item.id}
            divider
            sx={{
              cursor: "pointer",
              "&:hover": {
                backgroundColor: "#f1f5f9",
              },
            }}
            onClick={() => {
              if (item.type === "Doctor" && item.doctor_id) {
                // 🔑 DoctorProfile reads doctor_id from localStorage
                localStorage.setItem("profileDoctorId", item.doctor_id);
                navigate("/doctorProfile");
              }

              if (item.type === "Clinic" && item.clinic_id) {
                // 🔜 future
                // localStorage.setItem("clinicId", item.clinic_id);
                // navigate("/clinicProfile");
              }
            }}
          >
            <ListItemText
              primary={item.title}
              secondary={item.subtitle}
            />
            <Chip
              label={item.type}
              size="small"
              color={item.type === "Doctor" ? "primary" : "secondary"}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
}
