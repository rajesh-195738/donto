import { useEffect, useState, useMemo } from "react";
import { Typography, Box} from "@mui/material";
import { format } from "date-fns";
import dayjs, { Dayjs } from "dayjs";
import { generateClient } from "@aws-amplify/api";
import { listFollowups } from "../../../graphql/queries.js";
import { updateFollowup } from "../../../graphql/mutations.js";
import FollowUpCard from "./FollowUpCard";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt.js";
import { newRequestByRequestNo } from "../../../graphql/queries.js";
import { clinicById } from "../../../graphql/queries.js";


interface FollowUpsProps {
  selectedDate: string;
}

interface FormState {
  review: string;
  appointmentDateTime: Dayjs | null;
}

export default function FollowUps({ selectedDate }: FollowUpsProps) {
  const client = generateClient();
  const [data, setData] = useState<any[]>([]);
  const [formState, setFormState] = useState<Record<string, FormState>>({});

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const fetchData = async () => {
  const doctor_no = localStorage.getItem("authUserId");
  if (!doctor_no) return;

  const isoDate = selectedDate.split("T")[0];

  try {
    // ============================
    // 1️⃣ Fetch Followups
    // ============================
    const res: any = await client.graphql({
      query: listFollowups,
      variables: {
        filter: {
          doctor_no: { eq: doctor_no },
          followup_appointment_date_time: { beginsWith: isoDate },
        },
      },
      authMode: "userPool",
    });

    const followups = res?.data?.listFollowups?.items ?? [];

    // ============================
    // 2️⃣ Enrich Followups
    // ============================
    const enriched = await Promise.all(
      followups.map(async (f: any) => {
        try {
          // 🔓 Decrypt followup
          const decryptedFollowup = await decryptPayload(f);

          // 🔑 Preserve appointment dates (CRITICAL)
          const followupAppointmentDateTime =
            decryptedFollowup.followup_appointment_date_time ??
            f.followup_appointment_date_time;

          const followupDateTime =
            decryptedFollowup.followup_date_time ??
            f.followup_date_time;

          // ============================
          // 3️⃣ Fetch Request
          // ============================
          const reqRes: any = await client.graphql({
            query: newRequestByRequestNo,
            variables: { request_no: decryptedFollowup.request_no },
            authMode: "userPool",
          });

          const requestItem =
            reqRes.data?.newRequestByRequestNo?.items?.[0];
          if (!requestItem) return null;

          const decryptedRequest = await decryptPayload(requestItem);

          // ============================
          // 4️⃣ Fetch Clinic
          // ============================
          let clinicName = "Unknown Clinic";
          let clinicPhone = "";

          const clinicRes: any = await client.graphql({
            query: clinicById,
            variables: { clinic_id: decryptedFollowup.clinic_no },
            authMode: "userPool",
          });

          const clinicItem =
            clinicRes.data?.clinicById?.items?.[0];

          if (clinicItem) {
            const decryptedClinic = await decryptPayload(clinicItem);
            clinicName = decryptedClinic.clinic_name;
            clinicPhone = decryptedClinic.phone_number;
          }

          // ============================
          // 5️⃣ Final merged object
          // ============================
          return {
            ...decryptedFollowup,

            // required date fields
            followup_appointment_date_time: followupAppointmentDateTime,
            followup_date_time: followupDateTime,

            // joined display fields
            patient_name: decryptedRequest.patient_name,
            specialist_in: decryptedRequest.specialist_in,
            procedure_plan: decryptedRequest.procedure_plan,
            additional_procedure: decryptedRequest.additional_procedure,
            clinic_name: clinicName,
            phone_number: clinicPhone,
          };
        } catch (err) {
          console.error("Followup enrichment failed", err);
          return null;
        }
      })
    );

    // ============================
    // 6️⃣ Clean + Set State
    // ============================
    const cleanData = enriched.filter(Boolean);

    setData(cleanData);

    // 🔑 Initialize formState SAFELY
    const init: Record<string, FormState> = {};
    cleanData.forEach((i: any) => {
      init[i.id] = {
        review: i.review ?? "",
        appointmentDateTime: i.followup_appointment_date_time
          ? dayjs(i.followup_appointment_date_time)
          : null,
      };
    });

    setFormState(init);
  } catch (err) {
    console.error("Fetch followups failed", err);
  }
};


  const handleUpdate = async (id: string) => {
    const state = formState[id];
    if (!state) return;

    await client.graphql({
      query: updateFollowup,
      variables: {
        input: {
          id,
          review: state.review,
          followup_appointment_date_time: state.appointmentDateTime?.toISOString(),
          followup_status: true,
        },
      },
      authMode: "userPool",
    });

    fetchData();
  };

  const groupedData = useMemo(() => {
    return data.reduce((acc: any, item: any) => {
      const date = format(
        new Date(item.followup_appointment_date_time),
        "dd-MMM-yyyy"
      );
      acc[date] = acc[date] || [];
      acc[date].push(item);
      return acc;
    }, {});
  }, [data]);

  return Object.keys(groupedData).length ? (
    <Box sx={{ maxHeight: 350, overflowY: "auto", pr: 1 }}>
      {Object.entries(groupedData).map(([date, items]: any) => (
        <Box key={date} mb={3}>
          {items.map((item: any) => (
            <FollowUpCard
              key={item.id}
              item={item}
              state={formState[item.id]}
              onChange={(field, value) =>
                setFormState((p) => ({
                  ...p,
                  [item.id]: { ...p[item.id], [field]: value },
                }))
              }
              onUpdate={() => handleUpdate(item.id)}
            />
          ))}
        </Box>
      ))}
    </Box>
  ) : (
    <Typography textAlign="center" color="text.secondary" mt={3}>
      No Follow-Ups Available.
    </Typography>
  );
}
