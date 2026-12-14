import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
  CssBaseline,
} from "@mui/material";
import { generateClient } from "@aws-amplify/api";
import * as queries from "../../../graphql/queries.js";
import { GraphQLResult } from "@aws-amplify/api";


const DoctorNotifications = () => {
  const client = generateClient();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const doctorId = localStorage.getItem("doctorId");

  const fetchNotifications = async () => {
    try {
      const res = (await client.graphql({
        query: queries.listDoctorNotifications,
        authMode: "userPool",
      })) as GraphQLResult<any>;

      const items =
        res.data?.listDoctorNotifications?.items || [];

      // only this doctor's notifications
      setNotifications(
        items.filter((n: any) => n.doctor_id === doctorId)
      );
    } catch (err) {
      console.error("Notification fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <>
      <CssBaseline />
      <Box sx={{ p: 4 }}>
        <Typography variant="h4" fontWeight={700} mb={3}>
          🔔 Notifications
        </Typography>

        {loading ? (
          <Typography>Loading...</Typography>
        ) : notifications.length === 0 ? (
          <Typography color="text.secondary">
            No notifications yet
          </Typography>
        ) : (
          <Stack spacing={2}>
            {notifications.map((n) => (
              <Card key={n.id} variant="outlined">
                <CardContent>
                  <Typography>{n.message}</Typography>

                  <Typography
                    variant="caption"
                    color="text.secondary"
                  >
                    {new Date(n.created_at).toLocaleString()}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Box>
    </>
  );
};

export default DoctorNotifications;
