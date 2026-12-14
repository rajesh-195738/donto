import { createContext, useContext, useEffect, useState } from "react";
import { Snackbar, Alert } from "@mui/material";
import { generateClient } from "aws-amplify/api";
import * as subscriptions from "../graphql/subscriptions.js";
import { newRequestByStatus } from "../graphql/queries.js";
import { decryptPayload } from "../components/decrypt/cryptoDecrypt.js";

type ClinicContextType = {
  newCount: number;
  ongoingCount: number;
};

const ClinicRequestContext = createContext<ClinicContextType>({
  newCount: 0,
  ongoingCount: 0,
});

export const useClinicRequest = () =>
  useContext(ClinicRequestContext);

export default function ClinicRequestSubscriptionProvider({ children }: any) {
  const client = generateClient();
  const clinicId = localStorage.getItem("authUserId");

  const [newCount, setNewCount] = useState(0);
  const [ongoingCount, setOngoingCount] = useState(0);

  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyText, setNotifyText] = useState("");

  const fetchCounts = async () => {
  if (!clinicId) return;

  try {
    const newRes: any = await client.graphql({
      query: newRequestByStatus,
      variables: {
        request_status_str: "true",
        limit: 1000,
      },
      authMode: "userPool",
    });

    const ongoingRes: any = await client.graphql({
      query: newRequestByStatus,
      variables: {
        request_status_str: "ACCEPTED",
        limit: 1000,
      },
      authMode: "userPool",
    });

    // 🔥 FILTER BY CLINIC PROPERLY
    const newItems =
      newRes?.data?.newRequestByStatus?.items?.filter(
        (item: any) => item.clinic_no === clinicId
      ) ?? [];

    const ongoingItems =
      ongoingRes?.data?.newRequestByStatus?.items?.filter(
        (item: any) => item.clinic_no === clinicId
      ) ?? [];

    setNewCount(newItems.length);
    setOngoingCount(ongoingItems.length);

  } catch (err) {
    console.error("Count fetch failed:", err);
  }
};


  useEffect(() => {
    if (!clinicId) return;

    fetchCounts(); // initial load

    const observable: any = client.graphql({
      query: subscriptions.onUpdateNewRequest,
      authMode: "userPool",
    });

    const sub = observable.subscribe({
      next: async (event: any) => {
        const data = event?.data?.onUpdateNewRequest;
        if (!data) return;

        if (data.clinic_no !== clinicId) return;

        // 🔄 Recalculate counts in realtime
        fetchCounts();

        // 🔔 Show accepted notification
        if (data.request_status_str === "ACCEPTED") {
          try {
            const decrypted = await decryptPayload({
              patient_name: data.patient_name,
              doctor_name: data.doctor_name,
            });

            const patientName = decrypted?.patient_name ?? "Patient";
            const doctorName = decrypted?.doctor_name ?? "Doctor";

            setNotifyText(
              `👨‍⚕️ Dr. ${doctorName} accepted appointment for ${patientName}`
            );
            setNotifyOpen(true);
          } catch {
            setNotifyText("A doctor accepted a request");
            setNotifyOpen(true);
          }
        }
      },
    });

    return () => sub.unsubscribe();
  }, [clinicId]);

  return (
    <ClinicRequestContext.Provider
      value={{ newCount, ongoingCount }}
    >
      {children}

      <Snackbar
        open={notifyOpen}
        autoHideDuration={4000}
        onClose={() => setNotifyOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity="success">{notifyText}</Alert>
      </Snackbar>
    </ClinicRequestContext.Provider>
  );
}
