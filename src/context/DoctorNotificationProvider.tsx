import { createContext, useContext, useEffect, useState } from "react";
import { Snackbar, Alert } from "@mui/material";
import { generateClient } from "aws-amplify/api";
import * as subscriptions from "../graphql/subscriptions.js";
import { newRequestByStatus } from "../graphql/queries.js";
import { acceptedByDoctor, declinedByDoctor } from "../graphql/queries.js";

type DoctorContextType = {
  newCount: number;
  ongoingCount: number;
};

const DoctorContext = createContext<DoctorContextType>({
  newCount: 0,
  ongoingCount: 0,
});

export const useDoctorRequest = () =>
  useContext(DoctorContext);

export const DoctorNotificationProvider = ({ children }: any) => {
  const client = generateClient();
  const doctorId = localStorage.getItem("authUserId");

  const [newCount, setNewCount] = useState(0);
  const [ongoingCount, setOngoingCount] = useState(0);

  const [notifyOpen, setNotifyOpen] = useState(false);
  const [notifyText, setNotifyText] = useState("");

 const fetchCounts = async () => {
  if (!doctorId) return;

  try {
    const [newRes, acceptedRes, declinedRes, ongoingRes]: any =
      await Promise.all([
        client.graphql({
          query: newRequestByStatus,
          variables: {
            request_status_str: "true",
            limit: 1000,
          },
          authMode: "userPool",
        }),
        client.graphql({
          query: acceptedByDoctor,
          variables: { doctor_no: doctorId },
          authMode: "userPool",
        }),
        client.graphql({
          query: declinedByDoctor,
          variables: { doctor_no: doctorId },
          authMode: "userPool",
        }),
        client.graphql({
          query: newRequestByStatus,
          variables: {
            request_status_str: "ACCEPTED",
            limit: 1000,
          },
          authMode: "userPool",
        }),
      ]);

    const allNew =
      newRes?.data?.newRequestByStatus?.items ?? [];

    const acceptedItems =
      acceptedRes?.data?.acceptedByDoctor?.items ?? [];

    const declinedItems =
      declinedRes?.data?.declinedByDoctor?.items ?? [];

    const acceptedSet = new Set(
      acceptedItems.map((x: any) => x.request_no)
    );

    const declinedSet = new Set(
      declinedItems.map((x: any) => x.request_no)
    );

    // 🔥 NEW COUNT = visible requests only
    const visibleNew = allNew.filter(
      (r: any) =>
        !acceptedSet.has(r.request_no) &&
        !declinedSet.has(r.request_no)
    );

    // 🔥 ONGOING COUNT = only accepted by this doctor
    const ongoingItems =
      ongoingRes?.data?.newRequestByStatus?.items?.filter(
        (r: any) => r.doctor_id === doctorId
      ) ?? [];

    setNewCount(visibleNew.length);
    setOngoingCount(ongoingItems.length);

  } catch (err) {
    console.error("Doctor count fetch failed:", err);
  }
};


  useEffect(() => {
    if (!doctorId) return;

    fetchCounts();

    const observable: any = client.graphql({
      query: subscriptions.onCreateNewRequest,
      authMode: "userPool",
    });

    const sub = observable.subscribe({
      next: (event: any) => {
        const newReq = event?.data?.onCreateNewRequest;
        if (!newReq) return;

        setNotifyText("New request received!");
        setNotifyOpen(true);

        // 🔄 Recalculate counts
        fetchCounts();
      },
      error: (err: any) => {
        console.error("Subscription error:", err);
      },
    });

    return () => sub.unsubscribe();
  }, [doctorId]);

  return (
    <DoctorContext.Provider
      value={{ newCount, ongoingCount }}
    >
      {children}

      <Snackbar
        open={notifyOpen}
        autoHideDuration={4000}
        onClose={() => setNotifyOpen(false)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert severity="info">{notifyText}</Alert>
      </Snackbar>
    </DoctorContext.Provider>
  );
};
