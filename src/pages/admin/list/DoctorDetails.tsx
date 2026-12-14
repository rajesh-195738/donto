import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { generateClient } from 'aws-amplify/api';
import {
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Grid,
  Avatar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import DataTable from '../../../components/dataTable/DataTable';
import { PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { doctorById, acceptedByDoctor, finishedByDoctor, declinedByDoctor } from '../../../graphql/queries.js';

const client = generateClient({ authMode: 'userPool' });

interface GeoLocation {
  x: number;
  y: number;
}

interface Doctor {
  dr_name: string;
  doctor_id: string;
  email: string;
  whatsapp_phone: string;
  geo_location: GeoLocation | null;
}

const DoctorDetails = () => {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [acceptedRequests, setAcceptedRequests] = useState([]);
  const [finishedRequests, setFinishedRequests] = useState([]);
  const [declinedRequests, setDeclinedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTab, setSelectedTab] = useState(0);

  useEffect(() => {
    if (!doctorId) return;

    const fetchAll = async () => {
      try {
        const [docRes, acceptedRes, finishedRes, declinedRes] = await Promise.all([
          client.graphql({ query: doctorById, variables: { doctor_id: doctorId } }),
          client.graphql({ query: acceptedByDoctor, variables: { doctor_no: doctorId } }),
          client.graphql({ query: finishedByDoctor, variables: { doctor_no: doctorId } }),
          client.graphql({ query: declinedByDoctor, variables: { doctor_no: doctorId } }),
        ]);

        const docItem = (docRes as any).data?.doctorById?.items?.[0];
        if (docItem) {
          const geo = docItem.geo_location
            ? JSON.parse(docItem.geo_location)
            : null;
          setDoctor({ ...docItem, geo_location: geo });
        }

        setAcceptedRequests((acceptedRes as any).data?.acceptedByDoctor?.items ?? []);
        setFinishedRequests((finishedRes as any).data?.finishedByDoctor?.items ?? []);
        setDeclinedRequests((declinedRes as any).data?.declinedByDoctor?.items ?? []);
      } catch (err) {
        setError('Error fetching doctor details');
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [doctorId]);

  if (loading) {
    return <CircularProgress />;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  if (!doctor) {
    return <Typography variant="h6">Doctor not found.</Typography>;
  }

  const { dr_name, doctor_id, email, whatsapp_phone, geo_location } = doctor;

  const chartData = [
    { name: 'Accepted', value: acceptedRequests.length },
    { name: 'Finished', value: finishedRequests.length },
    { name: 'Declined', value: declinedRequests.length },
  ];

  const columns = {
    accepted: [
      { field: 'id', headerName: 'ID', minWidth: 50, flex: 1 },
      { field: 'request_no', headerName: 'Request No', minWidth: 100, flex: 1 },
      { field: 'accepted_no', headerName: 'Accepted No', minWidth: 100, flex: 1 },
      { field: 'doctor_no', headerName: 'Doctor No', minWidth: 100, flex: 1 },
      { field: 'accepted_date_time', headerName: 'Accepted Date', minWidth: 150, flex: 1 },
      { field: 'accepted_status', headerName: 'Accepted Status', minWidth: 100, flex: 1 },
    ],
    finished: [
      { field: 'id', headerName: 'ID', minWidth: 50, flex: 1 },
      { field: 'finished_no', headerName: 'Finished No', minWidth: 100, flex: 1 },
      { field: 'request_no', headerName: 'Request No', minWidth: 100, flex: 1 },
      { field: 'accepted_no', headerName: 'Accepted No', minWidth: 100, flex: 1 },
      { field: 'finished_date_time', headerName: 'Finished Date', minWidth: 150, flex: 1 },
      { field: 'finished_status', headerName: 'Finished Status', minWidth: 100, flex: 1 },
    ],
    declined: [
      { field: 'id', headerName: 'ID', minWidth: 50, flex: 1 },
      { field: 'declined_no', headerName: 'Declined No', minWidth: 100, flex: 1 },
      { field: 'request_no', headerName: 'Request No', minWidth: 100, flex: 1 },
      { field: 'doctor_no', headerName: 'Doctor No', minWidth: 100, flex: 1 },
      { field: 'declined_date_time', headerName: 'Declined Date', minWidth: 150, flex: 1 },
      { field: 'declined_status', headerName: 'Declined Status', minWidth: 100, flex: 1 },
    ],
  };

  const handleTabChange = (_: any, newValue: number) => {
    setSelectedTab(newValue);
  };

  return (
    <div>
      <Grid container spacing={2} sx={{ padding: 2 }}>
        {/* Doctor Details */}
        <Grid item xs={12} sm={6} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ padding: 2.5 }}>
              <Grid container alignItems="center" spacing={1}>
                <Grid item>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36, fontSize: '1.2rem' }}>
                    {dr_name.charAt(0)}
                  </Avatar>
                </Grid>
                <Grid item xs>
                  <Typography variant="h6" gutterBottom>
                    {dr_name}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Doctor ID: {doctor_id}
                  </Typography>
                </Grid>
              </Grid>
              <List sx={{ marginTop: 1 }}>
                <ListItem sx={{ paddingBottom: 0.0, paddingTop: 0.0 }}>
                  <ListItemIcon>
                    <EmailIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={email} secondary="Email" />
                </ListItem>
                <ListItem sx={{ paddingBottom: 0.0, paddingTop: 0.0 }}>
                  <ListItemIcon>
                    <PhoneIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={whatsapp_phone} secondary="WhatsApp" />
                </ListItem>
                <ListItem sx={{ paddingBottom: 0.0, paddingTop: 0.0 }}>
                  <ListItemIcon>
                    <LocationOnIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      geo_location
                        ? `Lon: ${geo_location.x}, Lat: ${geo_location.y}`
                        : 'Not available'
                    }
                    secondary="Location"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Pie Chart */}
        <Grid item xs={12} sm={6} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Service Distribution
              </Typography>
              <PieChart width={250} height={250}>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8">
                  <Tooltip />
                  <Legend />
                </Pie>
              </PieChart>
            </CardContent>
          </Card>
        </Grid>

        {/* Bar Chart */}
        <Grid item xs={12} sm={6} md={4}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Doctor Services
              </Typography>
              <BarChart width={250} height={250} data={chartData}>
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#82ca9d" />
              </BarChart>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for Requests */}
      <Tabs
        value={selectedTab}
        onChange={handleTabChange}
        indicatorColor="primary"
        textColor="inherit"
        centered
        sx={{
          marginTop: 2,
          marginBottom: 2,
          backgroundColor: 'white',
          '& .MuiTab-root': {
            color: 'black',
          },
          '& .Mui-selected': {
            backgroundColor: 'lightgrey',
          },
        }}
      >
        <Tab label="Accepted Requests" />
        <Tab label="Finished Requests" />
        <Tab label="Declined Requests" />
      </Tabs>

      {/* DataTable Component */}
      {selectedTab === 0 && (
        <DataTable rows={acceptedRequests} columns={columns.accepted} requestType="accepted" />
      )}
      {selectedTab === 1 && (
        <DataTable rows={finishedRequests} columns={columns.finished} requestType="finished" />
      )}
      {selectedTab === 2 && (
        <DataTable rows={declinedRequests} columns={columns.declined} requestType="declined" />
      )}
    </div>
  );
};

export default DoctorDetails;
