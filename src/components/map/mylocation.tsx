import { useEffect, useMemo, useState } from "react";
import {
  CircularProgress,
  Box,
  Snackbar,
  Alert,
  Paper,
  Grid,
  Typography
} from "@mui/material";
import { generateClient } from "aws-amplify/api";
import { GoogleMap, Marker, useJsApiLoader } from "@react-google-maps/api";
import RequestDetails from "../requests/RequestDetails";
import { Fab } from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Modal, Fade, Backdrop } from "@mui/material";
import { decryptPayload, decryptText } from "../../components/decrypt/cryptoDecrypt.js";
import { useRef } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import DirectionsIcon from "@mui/icons-material/Directions";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import { DirectionsRenderer } from "@react-google-maps/api";
import { termsByTargetRole } from "../../graphql/queries.js";
import { useTheme, useMediaQuery } from "@mui/material";

const PAGE_HEIGHT = "calc(100vh - 280px)"; 
// adjust 160px = header + tabs + pdding

// GraphQL documents (ensure names match your generated files)
import {
  newRequestByStatus,
  acceptedByDoctor,
  declinedByDoctor,
  clinicById
} from "../../graphql/queries.js";
import {
  createAcceptedRequest,
  createDeclinedRequest,
  updateNewRequest,
} from "../../graphql/mutations.js";
import * as subscriptions from "../../graphql/subscriptions.js";
import { getTTL } from "../../utils/ttl.js";


const containerStyle = { width: "100%", height: "100%" };
type Props = {
  acceptedCount: number;
  setAcceptedCount: React.Dispatch<React.SetStateAction<number>>;
  MAX_ACCEPT_LIMIT: number;
};
type RequestRow = any;

export default function MyLocation({
  acceptedCount,
  setAcceptedCount,
  MAX_ACCEPT_LIMIT,
}: Props) {
  const client = generateClient();
  const doctor_no = useMemo(() => localStorage.getItem("authUserId") || "", []);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number } | null>(null);
const [notifyOpen, setNotifyOpen] = useState(false);
const [notifyText, setNotifyText] = useState("");
const theme = useTheme();
const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [selected, setSelected] = useState<RequestRow | null>(null);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string>("");
  const [clinicName,] = useState<string | null>(null);
  const [acceptedKeys, setAcceptedKeys] = useState<Set<string>>(new Set());
  const [declinedKeys, setDeclinedKeys] = useState<Set<string>>(new Set());
  const [selectedMarker, setSelectedMarker] = useState<RequestRow | null>(null);
  const [pulseMarker, setPulseMarker] = useState<RequestRow | null>(null);
const [doctorTermsContent, setDoctorTermsContent] = useState("");
const [doctorTermsVersion, setDoctorTermsVersion] = useState("");
const [doctorTermsLoading, setDoctorTermsLoading] = useState(false);

const [directions, setDirections] =
  useState<google.maps.DirectionsResult | null>(null);
const [openAcceptTerms, setOpenAcceptTerms] = useState(false);
const [pendingAcceptReq, setPendingAcceptReq] =
  useState<RequestRow | null>(null);

const [etaMap, setEtaMap] = useState<Record<string, string>>({});
const normalIcon = {
  url: "http://maps.google.com/mapfiles/ms/icons/green-dot.png",
};

const activeIcon = {
  url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
};
const mapRef = useRef<google.maps.Map | null>(null);

const acceptedRef = useRef<Set<string>>(new Set());
const declinedRef = useRef<Set<string>>(new Set());
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });
const buildDirections = (destLat: number, destLng: number) => {
  if (!userLocation) return;

  const service = new google.maps.DirectionsService();

  service.route(
    {
      origin: userLocation,
      destination: { lat: destLat, lng: destLng },
      travelMode: google.maps.TravelMode.DRIVING,
    },
    (result, status) => {
      if (status === "OK" && result) {
  setDirections(result);

  // 🔥 Smooth focus to destination instead of fitBounds
  mapRef.current?.panTo({ lat: destLat, lng: destLng });
  mapRef.current?.setZoom(16);
} else {
        console.error("Directions failed:", status);
      }
    }
  );
};



  // Use one consistent key for linking
  const keyOf = (r: RequestRow) => r.request_no;
const fetchETA = (
  requestNo: string,
  destLat: number,
  destLng: number
) => {
  if (!userLocation) return;

  const service = new google.maps.DistanceMatrixService();

  service.getDistanceMatrix(
    {
      origins: [userLocation],
      destinations: [{ lat: destLat, lng: destLng }],
      travelMode: google.maps.TravelMode.DRIVING,
    },
    (response, status) => {
      if (status !== "OK") return;

      const element = response?.rows?.[0]?.elements?.[0];
      if (!element || element.status !== "OK") return;

      setEtaMap((prev) => ({
        ...prev,
        [requestNo]: element.duration.text, // e.g. "18 mins"
      }));
    }
  );
};
const fetchDoctorTerms = async () => {
  try {
    setDoctorTermsLoading(true);

    const res: any = await client.graphql({
      query: termsByTargetRole,
      authMode: "userPool",
      variables: {
        target_role: "DOCTOR",
        limit: 20,
      },
    });

    const items = res?.data?.termsByTargetRole?.items ?? [];

    const activeTerms = items.find(
      (t: any) => t.status === "ACTIVE"
    );

    if (activeTerms) {
      setDoctorTermsContent(activeTerms.content);
      setDoctorTermsVersion(activeTerms.version);
    } else {
      setDoctorTermsContent(
        "No terms and conditions configured by admin."
      );
      setDoctorTermsVersion("");
    }
  } catch (err) {
    console.error("Failed to fetch doctor terms:", err);
    setDoctorTermsContent("Unable to load terms and conditions.");
  } finally {
    setDoctorTermsLoading(false);
  }
};

  const parseGps = (r: any) => {
    const raw = typeof r.gps_location === "string" ? safeParse(r.gps_location) : r.gps_location;
    const lat = raw?.lat ?? raw?.y;
    const lng = raw?.lng ?? raw?.x;
    return { lat, lng };
  };

  function safeParse(s: string) {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }
  const fetchMyLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
       const location = {
  lat: pos.coords.latitude,
  lng: pos.coords.longitude,
};

setUserLocation(location);
setMapCenter(location); // 👈 SET INITIAL MAP CENTER
      },
      (err) => console.error("GPS ERROR:", err)
    );
  };
const fetchClinicName = async (clinic_no?: string) => {
  if (!clinic_no) return null;
  const res: any = await client.graphql({
    query: clinicById,
    variables: { clinic_id: clinic_no, limit: 1 },
    authMode: "userPool",
  });
  const item = res?.data?.clinicById?.items?.[0];
  if (!item?.clinic_name) return null;

  // decrypt clinic name
  const decryptedClinic = await decryptPayload({ clinic_name: item.clinic_name });
  return decryptedClinic?.clinic_name ?? null;
};
const preloadDoctorDecisions = async () => {
  try {
    const [acceptedRes, declinedRes]: any = await Promise.all([
      client.graphql({
        query: acceptedByDoctor,
        variables: { doctor_no },
        authMode: "userPool",
      }),
      client.graphql({
        query: declinedByDoctor,
        variables: { doctor_no },
        authMode: "userPool",
      }),
    ]);

    const acceptedItems =
      acceptedRes?.data?.acceptedByDoctor?.items ?? [];

    const declinedItems =
      declinedRes?.data?.declinedByDoctor?.items ?? [];

    const normalize = (x: any) =>
      x.request_no ?? x.requestNo ?? x.request_id ?? x.requestId;

    const now = new Date();
const currentMonth = now.getMonth();
const currentYear = now.getFullYear();

const acceptedThisMonth = acceptedItems.filter((item: any) => {
  const dt = new Date(item.accepted_date_time);
  return (
    dt.getMonth() === currentMonth &&
    dt.getFullYear() === currentYear
  );
});

const acceptedSet = new Set<string>(
  acceptedThisMonth.map(normalize).filter(Boolean)
);


    const declinedSet = new Set<string>(
      declinedItems.map(normalize).filter(Boolean)
    );

    setAcceptedKeys(acceptedSet);
    setDeclinedKeys(declinedSet);

    // 🔥 CREDIT COUNT
    setAcceptedCount(acceptedSet.size);

  } catch (err) {
    console.error("preloadDoctorDecisions failed:", err);
  }
};



const openDetails = async (req: RequestRow) => {
  try {
    const decrypted = await decryptPayload(req);
    const clinicName = await fetchClinicName(decrypted?.clinic_no ?? decrypted?.clinic_id);
    setSelected({ ...decrypted, clinicName });
  } catch (e) {
    console.error("Decryption failed:", e);
    setMsg("Decryption failed");
  }
};

const fetchOpenRequests = async () => {
  if (!userLocation) return;

  setLoading(true);

  try {
    const res: any = await client.graphql({
      query: newRequestByStatus,
      variables: {
        request_status_str: "true",
        limit: 500,
      },
      authMode: "userPool",
    });

    const items = res?.data?.newRequestByStatus?.items ?? [];
    const MAX_RADIUS_KM = 10;

    // 🔥 Cache clinic locations (avoid multiple calls)
    const clinicLocationCache: Record<
      string,
      { lat: number; lng: number }
    > = {};

    const decryptedItems = await Promise.all(
      items.map(async (r: any) => {
        try {
          // 🔓 Decrypt request first
          const decrypted = await decryptPayload(r);

          const clinicId =
            decrypted.clinic_no ?? decrypted.clinic_id;

          if (!clinicId) return null;

          // 🔥 Fetch clinic location only once per clinic
          if (!clinicLocationCache[clinicId]) {
            const clinicRes: any = await client.graphql({
              query: clinicById,
              variables: {
                clinic_id: clinicId,
                limit: 1,
              },
              authMode: "userPool",
            });

            const clinicItem =
              clinicRes?.data?.clinicById?.items?.[0];

            if (!clinicItem?.geo_location) {
              return null;
            }

           let decryptedClinicLocation: any;

try {
  const encryptedLocationString =
    typeof clinicItem.geo_location === "string"
      ? clinicItem.geo_location
      : JSON.stringify(clinicItem.geo_location);

  // 🔓 decrypt entire JSON string
  const decryptedString = await decryptText(encryptedLocationString);

  // 🔥 IMPORTANT: parse decrypted JSON
  decryptedClinicLocation = JSON.parse(decryptedString);
} catch (e) {
  console.error("Failed to decrypt/parse clinic location for clinic");
  return null;
}



            // 🔥 Support multiple location formats
            const lat =
              decryptedClinicLocation?.lat ??
              decryptedClinicLocation?.latitude ??
              decryptedClinicLocation?.y;

            const lng =
              decryptedClinicLocation?.lng ??
              decryptedClinicLocation?.longitude ??
              decryptedClinicLocation?.x;

            if (lat == null || lng == null) {
              console.error(
                "Invalid lat/lng format:"
              );
              return null;
            }

            clinicLocationCache[clinicId] = {
              lat: Number(lat),
              lng: Number(lng),
            };
          }

          const { lat, lng } =
            clinicLocationCache[clinicId];

          const clinicName = await fetchClinicName(
            clinicId
          );

          const distanceKm = getDistanceInKm(
            userLocation.lat,
            userLocation.lng,
            lat,
            lng
          );

          return {
            ...decrypted,
            clinicName,
            lat,
            lng,
            distanceKm: Number(distanceKm.toFixed(2)),
          };
        } catch (e) {
          console.error(
            "Failed processing request:",
            r?.request_no,
            e
          );
          return null;
        }
      })
    );

    const normalizeKey = (r: any) =>
      r.request_no ??
      r.requestNo ??
      r.request_id ??
      r.requestId;

    const filtered = decryptedItems.filter((r: any) => {
      if (!r) return false;

      const key = normalizeKey(r);
      if (!key) return false;

      if (
        acceptedRef.current.has(key) ||
        declinedRef.current.has(key)
      ) {
        return false;
      }

      return r.distanceKm <= MAX_RADIUS_KM;
    });

    const unique = Array.from(
      new Map(
        filtered.map((r: any) => [
          normalizeKey(r),
          r,
        ])
      ).values()
    );

    unique.sort(
      (a: any, b: any) =>
        a.distanceKm - b.distanceKm
    );

    setRequests(unique);
  } catch (err) {
    console.error("fetchOpenRequests failed:", err);
  } finally {
    setLoading(false);
  }
};

const startLiveSubscription = () => {
  if (!subscriptions.onCreateNewRequest || !userLocation) return;

  const observable: any = client.graphql({
    query: subscriptions.onCreateNewRequest,
    authMode: "userPool",
  });

  const subscription = observable.subscribe({
    next: async (event: any) => {
      const r = event?.data?.onCreateNewRequest;
      if (!r) return;

      const requestNo = r.request_no;
      if (!requestNo) return;

      // 🚫 ignore if already accepted/declined
      if (
        acceptedRef.current.has(requestNo) ||
        declinedRef.current.has(requestNo)
      ) {
        return;
      }

      // 🔓 decrypt new request
      const decrypted = await decryptPayload(r);

      const { lat, lng } = parseGps(decrypted);
      if (!lat || !lng) return;

      // 📍 distance check
      const distanceKm = getDistanceInKm(
        userLocation.lat,
        userLocation.lng,
        lat,
        lng
      );

      if (distanceKm > 10) return;

      // 🚫 prevent duplicate entries
      setRequests((prev) => {
        if (prev.some((x) => x.request_no === requestNo)) return prev;
        return [
          { ...decrypted, lat, lng, distanceKm },
          ...prev,
        ];
      });

      // 🔔 SHOW NOTIFICATION
      setNotifyText(
        `New request from clinic within ${distanceKm.toFixed(1)} km`
      );
      setNotifyOpen(true);
    },
    error: (err: any) => {
      console.error("Live subscription error:", err);
    },
  });

  return () => {
    subscription.unsubscribe();
  };
};


const toRad = (value: number) => (value * Math.PI) / 180;

const getDistanceInKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth radius in KM

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // distance in KM
};
useEffect(() => {
  if (openAcceptTerms && acceptedCount >= MAX_ACCEPT_LIMIT) {
    setOpenAcceptTerms(false);
    setPendingAcceptReq(null);
  }
}, [acceptedCount, openAcceptTerms]);

useEffect(() => {
  acceptedRef.current = acceptedKeys;
}, [acceptedKeys]);

useEffect(() => {
  declinedRef.current = declinedKeys;
}, [declinedKeys]);

  useEffect(fetchMyLocation, []);
  useEffect(() => {
  if (!userLocation || !doctor_no) return;

  let unsubscribe: any;

  const init = async () => {
    // 1️⃣ Load doctor decisions FIRST
    await preloadDoctorDecisions();

    // 2️⃣ Then fetch visible requests
    await fetchOpenRequests();

    // 3️⃣ Then start live updates
    unsubscribe = startLiveSubscription();
  };

  init();

  return () => {
    if (unsubscribe) unsubscribe();
  };
}, [userLocation, doctor_no]);


  const handleNavigate = (lat: number, lng: number) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(url, "_blank");
  };

const handleAccept = async (req: RequestRow) => {
  setPendingAcceptReq(req);
  await fetchDoctorTerms();   // 🔥 fetch from DB
  setOpenAcceptTerms(true);
};

const acceptAfterTerms = async (req: RequestRow) => {
  if (acceptedCount >= MAX_ACCEPT_LIMIT) {
    setMsg("You have reached the maximum of 20 active requests");
    return;
  }

  try {
    setBusyId(req.request_no);

    await client.graphql({
      query: createAcceptedRequest,
      variables: {
        input: {
          request_no: req.request_no,
          accepted_no: crypto.randomUUID(),
          doctor_no,
          accepted_date_time: new Date().toISOString(),
          accepted_status: true,
          clinic_no: req.clinic_no,
          AcceptedRequestTTL: getTTL(90), // 90 days TTL
        },
      },
      authMode: "userPool",
    });

    await client.graphql({
      query: updateNewRequest,
      variables: {
        input: {
          id: req.id,
          doctor_id: doctor_no,
          request_status: false,
          request_status_str: "ACCEPTED",
        },
      },
      authMode: "userPool",
    });

    const k = keyOf(req);
    setAcceptedKeys((prev) => new Set(prev).add(k));
    setAcceptedCount((c) => c + 1); // 🔥 increment

    setRequests((prev) => prev.filter((r) => keyOf(r) !== k));
    setSelected(null);

    setMsg("Request accepted");
  } catch (e: any) {
    console.error("Accept failed:", e);
    setMsg(e?.errors?.[0]?.message ?? "Failed to accept request");
  } finally {
    setBusyId(null);
  }
};


useEffect(() => {
  if (!directions) return;

  const t = setTimeout(() => {
    const z = mapRef.current?.getZoom();
    if (z && z > 17) mapRef.current?.setZoom(17);
  }, 300);

  return () => clearTimeout(t);
}, [directions]);

const formatAppointment = (dateStr?: string) => {
  if (!dateStr) return { date: "-", time: "-" };

  const d = new Date(dateStr);

  return {
    date: d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    }),
    time: d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
};

const handleDecline = async (req: RequestRow) => {
  try {
    setBusyId(req.request_no);

    // Store personal decline entry
    const createDeclinedInput = {
      request_no: req.request_no,
      declined_no: crypto.randomUUID(),
      doctor_no: doctor_no,
      declined_date_time: new Date().toISOString(),
      declined_status: true,
      clinic_no: req.clinic_no,
      ttl: getTTL(90), // 90 days TTL
    };

    await client.graphql({
      query: createDeclinedRequest,
      variables: { input: createDeclinedInput },
      authMode: "userPool",
    });

    // ❗️IMPORTANT: DO NOT UPDATE the request table
    // ❗️REMOVE this:
    // const updateRequestInput = {...}
    // await client.graphql({ query: updateNewRequest, ... });

    // hide from this doctor only
    const k = keyOf(req);
    setDeclinedKeys((prev) => new Set(prev).add(k));
    setRequests((prev) => prev.filter((r) => keyOf(r) !== k));
    setSelected(null);

    setMsg("Request declined");
  } catch (e: any) {
    console.error("Decline failed:", e);
    setMsg(e?.errors?.[0]?.message ?? "Failed to decline request");
  } finally {
    setBusyId(null);
  }
};
useEffect(() => {
  if (!pulseMarker || !mapRef.current) return;

  let radius = 40;
  let growing = true;

  const interval = setInterval(() => {
    radius = growing ? radius + 5 : radius - 5;
    if (radius >= 120) growing = false;
    if (radius <= 40) growing = true;
  }, 60);

  return () => clearInterval(interval);
}, [pulseMarker]);
setTimeout(() => {
  const z = mapRef.current?.getZoom();
  if (z && z > 17) mapRef.current?.setZoom(17);
}, 300);

  return (
    <Box marginBottom={'40px'}>
       <Grid
  container
  spacing={2}
  sx={{ height: PAGE_HEIGHT }}
>

            {/* LEFT PANEL */}
           {!isMobile && (
  <Grid item xs={12} md={4} sx={{ height: PAGE_HEIGHT }}>


  <Paper
  elevation={0}
  sx={{
   height: PAGE_HEIGHT,
    overflowY: "auto",
    p: 2,
    borderRadius: 3,
    border: "1px solid",
    borderColor: "divider",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.08)", // ✅ border shadow
    backgroundColor: "background.paper",
  }}
>

   {loading && (
  <Box
    sx={{
      height: "100%",
      minHeight: 200,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <CircularProgress />
  </Box>
)}


    {!loading && requests.length === 0 && (
      <Box sx={{ p: 2, textAlign: "center", color: "text.secondary" }}>
        No nearby requests
      </Box>
    )}

 {requests.map((req) => {
  const isActive = selectedMarker?.request_no === req.request_no;

  const etaText = etaMap[req.request_no];
  const etaMinutes = etaText
    ? parseInt(etaText.replace(/\D/g, ""))
    : null;

  const isUrgent = etaMinutes !== null && etaMinutes <= 10;

  // 🎨 Distance color
  const distanceColor =
    req.distanceKm <= 2
      ? "success.main"
      : req.distanceKm <= 5
      ? "warning.main"
      : "error.main";

  return (
    
    <Paper
      key={req.request_no}
      elevation={0}
      sx={{
        mb: 2,                 // ✅ better spacing between cards
        p: 2,                  // ✅ more inner padding
        borderRadius: 3,
        border: "1px solid",
        borderColor: isActive ? "primary.main" : "divider",
        background: isActive
          ? "linear-gradient(135deg, #eef4ff, #f9fbff)"
          : "rgba(255,255,255,0.95)",
        cursor: "pointer",
        transition: "all 0.2s ease",
        "&:hover": {
          boxShadow: 4,
          transform: "translateY(-2px)",
        },
      }}
      onClick={() => {
        setSelectedMarker(req);
        setPulseMarker(req);
       
       
        if (!etaMap[req.request_no]) {
          fetchETA(req.request_no, req.lat, req.lng);
        }
        buildDirections(req.lat, req.lng);
      }}
    >
      
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 1,
        }}
      >
        <Box sx={{ fontWeight: 700, fontSize: 15 }}>
          {req.clinicName}
        </Box>

        {isUrgent && (
          <Box
            sx={{
              px: 1,
              py: 0.25,
              fontSize: 11,
              fontWeight: 700,
              borderRadius: 1.5,
              bgcolor: "error.main",
              color: "white",
            }}
          >
            URGENT
          </Box>
        )}
        
      </Box>

      {/* BODY */}
<Box
  sx={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 2,
    mb: 1.5,
  }}
>
  {/* LEFT: DETAILS */}
  <Box sx={{ flex: 1 }}>
    {/* PATIENT */}
    <Box sx={{ fontSize: 13, mb: 0.5 }}>
      Patient: <b>{req.patient_name}</b>
    </Box>

    {/* PROCEDURE */}
    <Box
      sx={{
        fontSize: 13,
        color: "text.secondary",
        lineHeight: 1.5,
        mb: 1,
      }}
    >
      Procedure: {req.procedure_plan}
    </Box>

    {/* DISTANCE + ETA */}
    <Stack direction="row" spacing={1}>
      <Box
        sx={{
          px: 1,
          py: 0.4,
          fontSize: 12,
          borderRadius: 2,
          bgcolor: distanceColor,
          color: "white",
          fontWeight: 600,
        }}
      >
        {req.distanceKm.toFixed(2)} km
      </Box>

      <Box
        sx={{
          px: 1,
          py: 0.4,
          fontSize: 12,
          borderRadius: 2,
          bgcolor: "grey.100",
          fontWeight: 600,
        }}
      >
        ETA: {etaText ?? "Calculating…"}
      </Box>
    </Stack>
  </Box>

  {/* RIGHT: APPOINTMENT BOX */}
  <Box
    sx={{
      border: "2px solid #1e4ed8",
      borderRadius: 2,
      px: 1.5,
      py: 0.75,
      minWidth: 110,
      textAlign: "center",
      fontSize: 12,
      fontWeight: 600,
      color: "#1e4ed8",
      lineHeight: 1.3,
      flexShrink: 0, // 🔑 keeps box fixed on right
    }}
  >
    <Box sx={{ fontSize: 11, fontWeight: 700 }}>
      Appointment
    </Box>
    <Box>{formatAppointment(req.appointment_date_time).date}</Box>
    <Box>{formatAppointment(req.appointment_date_time).time}</Box>
  </Box>
</Box>


      {/* ACTIONS */}
<Stack
  direction="row"
  spacing={1}
  sx={{
    mt: 2,
    justifyContent: "space-between",
    alignItems: "center",
  }}
>
  {/* LEFT ACTIONS */}
  <Stack direction="row" spacing={1}>
  {/* VIEW BUTTON */}
  <Button
    size="small"
    variant="outlined"
    startIcon={<VisibilityIcon />}
    sx={{
      textTransform: "none",
      fontSize: 12,
      minWidth: 70,
    }}
    onClick={(e) => {
      e.stopPropagation();
      openDetails(req);
    }}
  >
    View
  </Button>

  {/* NAVIGATE BUTTON */}
  <Button
    size="small"
    variant="contained"
    startIcon={<DirectionsIcon />}
    sx={{
      textTransform: "none",
      fontSize: 12,
      minWidth: 95,
    }}
    onClick={(e) => {
      e.stopPropagation();
      handleNavigate(req.lat, req.lng);
    }}
  >
    Navigate
  </Button>
</Stack>


  {/* RIGHT ACTIONS */}
  <Stack direction="row" spacing={1}>
    <Button
      size="small"
      variant="outlined"
      color="error"
      disabled={busyId === req.request_no}
      onClick={(e) => {
        e.stopPropagation();
        handleDecline(req);
      }}
    >
      Decline
    </Button>

    <Button
      size="small"
      variant="contained"
      color="success"
      disabled={
    busyId === req.request_no ||
    acceptedCount >= MAX_ACCEPT_LIMIT
  }
      onClick={(e) => {
        e.stopPropagation();
        handleAccept(req);
      }}
    >
      Accept
    </Button>
  </Stack>
</Stack>

    </Paper>
  );
})}


  </Paper>
            </Grid>
)}
            {/* RIGHT PANEL */}
           <Grid item xs={12} md={isMobile ? 12 : 8}>
            
      <Paper sx={{height: PAGE_HEIGHT, position: "relative",borderRadius: 3, overflow: "hidden" }}>
      {!isLoaded && (
  <Box
    sx={{
      position: "absolute",
      inset: 0,                 // 🔥 top:0 right:0 bottom:0 left:0
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 10,
      backgroundColor: "rgba(255,255,255,0.6)", // optional blur overlay
    }}
  >
    <CircularProgress />
  </Box>
)}

      {isLoaded && userLocation && (
        <GoogleMap mapContainerStyle={containerStyle} center={mapCenter ?? userLocation} zoom={15}
        onLoad={(map) => {
  mapRef.current = map;
}}
          options={{
          disableDefaultUI: true,   // removes zoom, street view, fullscreen etc.
          zoomControl: false,       // extra safety
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
          draggable: true,          // set false if you want FIXED camera
          }}>
          {/* Floating Refresh Button */}
  
          <Fab
            aria-label="refresh"
            onClick={async () => {
              setDirections(null);
  fetchMyLocation();
  await preloadDoctorDecisions();
  await fetchOpenRequests();
}}
            sx={{ position: 'absolute', bottom: 20, right: 20, zIndex: 99,backgroundColor: "#073159",color: "white", // icon color
    "&:hover": {
      backgroundColor: "#074975ff", // optional hover color
    }, }}
          >
            <RefreshIcon />
          </Fab>
  
          {/* My Location */}
          <Marker
            position={userLocation}
            icon="http://maps.google.com/mapfiles/ms/icons/blue-dot.png"
          />
          {/* Requests */}
        {requests.map((req) => {
  const isActive = selectedMarker?.request_no === req.request_no;

  return (
    <Marker
      key={req.request_no}
      position={{ lat: req.lat, lng: req.lng }}
      icon={isActive ? activeIcon : normalIcon}
      animation={
        isActive ? google.maps.Animation.BOUNCE : undefined
      }
      onClick={() => {
        setSelectedMarker(req);
        setPulseMarker(req);

        if (!etaMap[req.request_no]) {
          fetchETA(req.request_no, req.lat, req.lng);
        }
        buildDirections(req.lat, req.lng);
        setMapCenter({ lat: req.lat, lng: req.lng }); // 🔥 MOVE MAP
         // 🔥 OPEN MODAL ON MOBILE
  if (isMobile) {
    openDetails(req);
  }
      }}
    />
  );
})}
{directions && (
  <DirectionsRenderer
    directions={directions}
    options={{
      suppressMarkers: true, // 🔥 keep your custom markers
      polylineOptions: {
        strokeColor: "#1e40af",
        strokeOpacity: 0.9,
        strokeWeight: 5,
      },
    }}
  />
)}

        </GoogleMap>
      )}
      </Paper>
      </Grid>
        </Grid>
      <Modal
  open={!!selected}
  onClose={() => setSelected(null)}
  closeAfterTransition
  slots={{ backdrop: Backdrop }}
  slotProps={{
    backdrop: {
    sx: { backdropFilter: "blur(4px)" },
    timeout: 300,
  },
  }}
>
  <Fade in={!!selected}>
    <Box
      sx={{
        position: "absolute",

        left: "50%",
     
       top: isMobile ? "auto" : "10%",
bottom: isMobile ? 0 : "auto",
transform: isMobile ? "translateX(-50%)" : "translateX(-50%)",
width: isMobile ? "100%" : 420,
borderRadius: isMobile ? "20px 20px 0 0" : 3,

        bgcolor: "background.paper",
        boxShadow: 24,
        p: 2,
        maxHeight: "80vh",
        overflowY: "auto",
      }}
    >
      {selected && (
        <RequestDetails
          req={selected}
          clinicName={clinicName ?? undefined}
          onNavigate={handleNavigate}
          onAccept={handleAccept}
          onDecline={handleDecline}
          busy={busyId === selected.request_no}
        />
      )}
    </Box>
  </Fade>
</Modal>
<Modal
  open={openAcceptTerms}
  onClose={() => setOpenAcceptTerms(false)}
  closeAfterTransition
  slots={{ backdrop: Backdrop }}
  slotProps={{ backdrop: { timeout: 300 } }}
>
  <Fade in={openAcceptTerms}>
    <Box
      sx={{
        position: "absolute",
        top: "25%",
        left: "50%",
        transform: "translateX(-50%)",
        width: { xs: "90%", sm: 420 },
        bgcolor: "background.paper",
        borderRadius: 3,
        p: 3,
        boxShadow: 24,
      }}
    >
      <Typography variant="h6" fontWeight="bold" gutterBottom>
        Accept Request – Terms & Conditions
      </Typography>

      {doctorTermsVersion && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mb: 1 }}
        >
          Version: {doctorTermsVersion}
        </Typography>
      )}

      {doctorTermsLoading ? (
        <Typography variant="body2" color="text.secondary">
          Loading terms & conditions...
        </Typography>
      ) : (
        <Typography
          variant="body2"
          sx={{
            color: "text.secondary",
            mb: 3,
            lineHeight: 1.7,
            whiteSpace: "pre-line",
          }}
        >
          {doctorTermsContent}
        </Typography>
      )}

      {acceptedCount >= MAX_ACCEPT_LIMIT && (
        <Typography
          variant="caption"
          color="error"
          sx={{ display: "block", mb: 2 }}
        >
          You have reached your monthly limit of 20 request acceptances.
          Credits will reset next month.
        </Typography>
      )}

      <Grid container spacing={2}>
        <Grid item xs={6}>
          <Button
            fullWidth
            variant="outlined"
            color="error"
            onClick={() => {
              setOpenAcceptTerms(false);
              setPendingAcceptReq(null);
            }}
          >
            Cancel
          </Button>
        </Grid>

        <Grid item xs={6}>
          <Button
            fullWidth
            variant="contained"
            color="success"
            disabled={acceptedCount >= MAX_ACCEPT_LIMIT}
            onClick={() => {
              if (pendingAcceptReq) {
                acceptAfterTerms(pendingAcceptReq);
              }
              setOpenAcceptTerms(false);
              setPendingAcceptReq(null);
            }}
          >
            Continue
          </Button>
        </Grid>
      </Grid>
    </Box>
  </Fade>
</Modal>



      <Snackbar
        open={!!msg}
        autoHideDuration={2500}
        onClose={() => setMsg("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={msg.includes("Failed") ? "error" : "success"}>{msg}</Alert>
      </Snackbar>
      <Snackbar
  open={notifyOpen}
  autoHideDuration={4000}
  onClose={() => setNotifyOpen(false)}
  anchorOrigin={{ vertical: "top", horizontal: "right" }}
>
  <Alert
    severity="info"
    onClose={() => setNotifyOpen(false)}
    sx={{ width: "100%" }}
  >
    {notifyText}
  </Alert>
</Snackbar>

    </Box>
  );
}
