import React, { useState, useEffect, useMemo } from "react";
import {
  Typography,
  List,
  ListItem,
  IconButton,
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
} from "@mui/material";
import { decryptPayload } from "../../../components/decrypt/cryptoDecrypt";

import CloseIcon from "@mui/icons-material/Close";
import PhoneIcon from "@mui/icons-material/Phone";
import ChatIcon from "@mui/icons-material/Chat";

import { format } from "date-fns";
import { generateClient } from "@aws-amplify/api";

import * as queries from "../../../graphql/queries.js";

interface Task {
  dr_name: string;
  whatsapp_phone: string;
  patient_name: string;
  specialist_in: string;
  procedure_plan: string;
  additional_procedure: string;
  equipment: string;
  medical_history: string;
  appointment_date_time: string;
}

interface TaskListProps {
  selectedDate: string;
}

const TaskList: React.FC<TaskListProps> = ({ selectedDate }) => {
  const client = generateClient();
  const [listData, setListData] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
const requestCache = new Map<string, any>();
const finishedCache = new Set<string>();
const followupCache = new Set<string>();

useEffect(() => {
  const clinic_no = localStorage.getItem("clinicId");
  if (!clinic_no) return;

  const fetchTasks = async () => {
    try {
      // 1️⃣ Fetch accepted requests
      const acceptedRes: any = await client.graphql({
        query: queries.acceptedByClinic,
        variables: { clinic_no },
        authMode: "userPool",
      });

      const acceptedItems =
        acceptedRes?.data?.acceptedByClinic?.items || [];

      if (!acceptedItems.length) {
        setListData([]);
        return;
      }

      // 2️⃣ Process all accepted requests in parallel
      const results = await Promise.all(
        acceptedItems.map(async (acc: any) => {
          try {
            const request_no = acc.request_no;

            // ------------------------------
            // FINISHED CHECK (CACHE)
            // ------------------------------
            if (!finishedCache.has(request_no)) {
              const finRes: any = await client.graphql({
                query: queries.finishedByRequest,
                variables: { request_no },
                authMode: "userPool",
              });

              const isFinished =
                finRes?.data?.finishedByRequest?.items?.length > 0;

              if (isFinished) {
                finishedCache.add(request_no);
                return null;
              }
            } else {
              return null;
            }

            // ------------------------------
            // FOLLOWUP CHECK (CACHE)
            // ------------------------------
            if (!followupCache.has(request_no)) {
              const folRes: any = await client.graphql({
                query: queries.followupByRequest,
                variables: { request_no },
                authMode: "userPool",
              });

              const hasFollowup =
                folRes?.data?.followupByRequest?.items?.length > 0;

              if (hasFollowup) {
                followupCache.add(request_no);
                return null;
              }
            } else {
              return null;
            }

            // ------------------------------
            // REQUEST DETAILS (CACHE)
            // ------------------------------
            let decrypted: any = requestCache.get(request_no);

            if (!decrypted) {
              const newReqRes: any = await client.graphql({
                query: queries.newRequestByRequestNo,
                variables: { request_no },
                authMode: "userPool",
              });

              const reqItem =
                newReqRes?.data?.newRequestByRequestNo?.items?.[0];

              if (!reqItem) return null;

              decrypted = await decryptPayload(reqItem);
              requestCache.set(request_no, decrypted);
            }

            // ------------------------------
            // DATE FILTER (UPCOMING ONLY)
            // ------------------------------
            if (!decrypted.appointment_date_time) return null;

            const taskDate = new Date(
              decrypted.appointment_date_time
            ).getTime();
            const today = new Date().setHours(0, 0, 0, 0);

            if (taskDate < today) return null;

            // ------------------------------
            // FINAL TASK OBJECT
            // ------------------------------
            return {
              dr_name: decrypted.doctor_name,
              whatsapp_phone: decrypted.created_by,
              patient_name: decrypted.patient_name,
              specialist_in: decrypted.specialist_in,
              procedure_plan: decrypted.procedure_plan,
              additional_procedure: decrypted.additional_procedure,
              equipment: decrypted.equipment,
              medical_history: decrypted.medical_history ?? "",
              appointment_date_time:
                decrypted.appointment_date_time,
            } as Task;
          } catch (e) {
            console.warn("Task processing failed", e);
            return null;
          }
        })
      );

      setListData(results.filter(Boolean) as Task[]);
    } catch (err) {
      console.error("Upcoming Tasks Error:", err);
    }
  };

  fetchTasks();
}, [selectedDate]);


  const handleTaskSelect = (task: Task) => setSelectedTask(task);
  const handleCloseDialog = () => setSelectedTask(null);

  const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

  const groupedTasks = useMemo(() => {
    return listData.reduce((acc: Record<string, Task[]>, task) => {
      const date = format(new Date(task.appointment_date_time), "dd-MMM-yyyy");
      if (!acc[date]) acc[date] = [];
      acc[date].push(task);
      return acc;
    }, {});
  }, [listData]);

  return (
    <>
        {Object.keys(groupedTasks).length > 0 ? (
          <List style={{ flexGrow: 1, overflowY: "auto", maxHeight: "300px" }}>
            {Object.entries(groupedTasks).map(([date, tasks]) => (
              <Box key={date} style={{ marginBottom: "20px" }}>
                <Typography
                  variant="subtitle1"
                  style={{
                    fontWeight: "bold",
                    marginBottom: "10px",
                    borderBottom: "1px solid #ccc",
                  }}
                >
                  {date}
                </Typography>

                {tasks.map((item, index) => (
                  <ListItem
                    key={index}
                    divider
                    onClick={() => handleTaskSelect(item)}
                    style={{ cursor: "pointer" }}
                  >
                    <Box style={{ flexGrow: 1 }}>
                      <Typography variant="body1" style={{ fontWeight: 600 }}>
                        {capitalize(item.dr_name)}
                      </Typography>
                      <Typography variant="body2">Patient: {item.patient_name}</Typography>
                      <Typography variant="body2">Procedure: {item.procedure_plan}</Typography>
                    </Box>

                    <Box style={{ textAlign: "right" }}>
                      <Typography variant="body1" style={{ fontWeight: 600 }}>
                        {format(new Date(item.appointment_date_time), "hh:mm a")}
                      </Typography>

                      <Box style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                        <IconButton style={{ color: "#4caf50" }}>
                          <PhoneIcon />
                        </IconButton>
                        <IconButton style={{ color: "#2196f3" }}>
                          <ChatIcon />
                        </IconButton>
                      </Box>
                    </Box>
                  </ListItem>
                ))}
              </Box>
            ))}
          </List>
        ) : (
          <Typography textAlign="center" color="text.secondary" mt={3}>No Upcoming Task Available</Typography>
        )}
    

      <Dialog open={!!selectedTask} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          Task
          <IconButton onClick={handleCloseDialog} style={{ float: "right" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent>
          {selectedTask && (
            <>
              <Typography variant="h6">{capitalize(selectedTask.dr_name)}</Typography>
              <Typography>Patient: {selectedTask.patient_name}</Typography>
              <Typography>Procedure: {selectedTask.procedure_plan}</Typography>
              <Typography>
                Appointment:{" "}
                {format(new Date(selectedTask.appointment_date_time), "dd-MMM-yyyy hh:mm a")}
              </Typography>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TaskList;
