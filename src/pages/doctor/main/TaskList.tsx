import React, { useState, useEffect, useMemo } from "react";
import {
  Typography,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
  Divider,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { format } from "date-fns";
import { generateClient } from "aws-amplify/api";
import {
  acceptedByDoctor,
  newRequestByRequestNo,
  clinicById,
} from "../../../graphql/queries.js";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";
import TaskCard from "./TaskCard";

interface TaskListProps {
  selectedDate: string;
}

const TaskList: React.FC<TaskListProps> = ({ selectedDate }) => {
  const [listData, setListData] = useState<any[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const client = generateClient();
  useEffect(() => {
    const doctor_no = localStorage.getItem("authUserId");
    if (!doctor_no) return;

    const fetchTasks = async () => {
      setListLoading(true);

      try {
        const res: any = await client.graphql({
          query: acceptedByDoctor,
          variables: { doctor_no },
          authMode: "userPool",
        });

        const acceptedItems = res.data?.acceptedByDoctor?.items || [];

        const taskPromises = acceptedItems.map(async (accepted: any) => {
          try {
            const decryptedAccepted = await decryptPayload(accepted);

            const reqRes: any = await client.graphql({
              query: newRequestByRequestNo,
              variables: { request_no: decryptedAccepted.request_no },
              authMode: "userPool",
            });

            const newRequest = reqRes.data?.newRequestByRequestNo?.items?.[0];
            if (!newRequest) return null;

            const decryptedRequest = await decryptPayload(newRequest);

            let clinicName = "Unknown Clinic";
            let clinicPhone = "";

            try {
              const clinicRes: any = await client.graphql({
                query: clinicById,
                variables: { clinic_id: decryptedAccepted.clinic_no },
                authMode: "userPool",
              });

              const clinicItem = clinicRes.data?.clinicById?.items?.[0];
              if (clinicItem) {
                const decryptedClinic = await decryptPayload(clinicItem);
                clinicName = decryptedClinic.clinic_name;
                clinicPhone = decryptedClinic.phone_number;
              }
            } catch {}

            let gpsLocation = null;
            try {
              gpsLocation =
                typeof decryptedRequest.gps_location === "string"
                  ? JSON.parse(decryptedRequest.gps_location)
                  : decryptedRequest.gps_location;
            } catch {}

            return {
              id: decryptedAccepted.id,
              clinic_name: clinicName,
              phone_number: clinicPhone,
              patient_name: decryptedRequest.patient_name,
              specialist_in: decryptedRequest.specialist_in,
              procedure_plan: decryptedRequest.procedure_plan,
              additional_procedure: decryptedRequest.additional_procedure,
              equipment: decryptedRequest.equipment,
              medical_history: decryptedRequest.medical_history,
              appointment_date_time: decryptedRequest.appointment_date_time,
              gps_location: gpsLocation,
            };
          } catch {
            return null;
          }
        });

        const tasks = (await Promise.all(taskPromises)).filter(Boolean);
        setListData(tasks);
      } finally {
        setListLoading(false);
      }
    };

    fetchTasks();
  }, [selectedDate]);

  const groupedTasks = useMemo(() => {
    return listData.reduce<Record<string, any[]>>((acc, task) => {
      const date = format(new Date(task.appointment_date_time), "dd-MMM-yyyy");
      acc[date] = acc[date] || [];
      acc[date].push(task);
      return acc;
    }, {});
  }, [listData]);

  const openMaps = (task: any) => {
    const { latitude, longitude, lat, lng } = task.gps_location || {};
    const la = latitude || lat;
    const lo = longitude || lng;
    if (la && lo) {
      window.open(`https://www.google.com/maps?q=${la},${lo}`, "_blank");
    }
  };

  return (
    <>
      
       

        {listLoading ? (
          <Box display="flex" justifyContent="center" height={200}>
            <CircularProgress />
          </Box>
        ) : Object.keys(groupedTasks).length ? (
          <Box sx={{ maxHeight: 300, overflowY: "auto", pr: 1 }}>
            {Object.entries(groupedTasks).map(([date, tasks]) => (
              <Box key={date} mb={2}>
                <Typography fontWeight={700} color="primary" mb={0.5}>
                  {date}
                </Typography>
                <Divider sx={{ mb: 1 }} />

                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onOpen={() => setSelectedTask(task)}
                    onDirections={() => openMaps(task)}
                  />
                ))}
              </Box>
            ))}
          </Box>
        ) : (
          <Typography textAlign="center" color="text.secondary" mt={3}>
            No tasks available.
          </Typography>
        )}
      

      {/* DETAILS DIALOG */}
      <Dialog
        open={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{ display: "flex", justifyContent: "space-between" }}
        >
          Task Details
          <IconButton onClick={() => setSelectedTask(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {selectedTask && (
            <Box display="flex" flexDirection="column" gap={1}>
              <Typography><strong>Clinic:</strong> {selectedTask.clinic_name}</Typography>
              <Typography><strong>Patient:</strong> {selectedTask.patient_name}</Typography>
              <Typography><strong>Specialist:</strong> {selectedTask.specialist_in}</Typography>
              <Typography><strong>Procedure:</strong> {selectedTask.procedure_plan}</Typography>
              {selectedTask.additional_procedure && (
                <Typography><strong>Additional:</strong> {selectedTask.additional_procedure}</Typography>
              )}
              {selectedTask.equipment && (
                <Typography><strong>Equipment:</strong> {selectedTask.equipment}</Typography>
              )}
              {selectedTask.medical_history && (
                <Typography><strong>History:</strong> {selectedTask.medical_history}</Typography>
              )}
              <Typography>
                <strong>Appointment:</strong>{" "}
                {format(new Date(selectedTask.appointment_date_time), "dd-MMM-yyyy hh:mm a")}
              </Typography>
              {selectedTask.phone_number && (
                <Typography><strong>Phone:</strong> {selectedTask.phone_number}</Typography>
              )}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TaskList;
