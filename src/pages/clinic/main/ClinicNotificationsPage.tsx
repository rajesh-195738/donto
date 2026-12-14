import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Stack,
} from "@mui/material";
import { generateClient } from "@aws-amplify/api";
import * as queries from "../../../graphql/queries.js";



const ClinicNotificationsPage = () => {
  const client = generateClient();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const clinicId = localStorage.getItem("clinicId");

  const fetchNotifications = async () => {
    try {
      if (!clinicId) return;

      const res: any = await client.graphql({
        query: queries.notificationsByClinic,
        variables: { clinic_id: clinicId },
        authMode: "userPool",
      });

      setNotifications(
        res.data?.notificationsByClinic?.items || []
      );
    } catch (err) {
      console.error("Clinic notifications error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <Box>
      <Typography fontWeight={700} mb={2}>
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
                <Typography variant="caption" color="text.secondary">
                  {new Date(n.created_at).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default ClinicNotificationsPage;
