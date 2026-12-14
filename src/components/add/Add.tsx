import { GridColDef } from "@mui/x-data-grid";
import * as React from 'react';
import Dialog from '@mui/material/Dialog';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import ListItemText from '@mui/material/ListItemText';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useState, useEffect } from 'react';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Switch from '@mui/material/Switch';
import FormControlLabel from "@mui/material/FormControlLabel";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { generateClient } from "@aws-amplify/api";
import { requestsByClinic } from "../../graphql/queries.js";
import { getTTL } from "../../utils/ttl.js";
import { createNewRequest, updateNewRequest } from "../../graphql/mutations.js"; // ADD updateNewRequest
import { clinicById } from "../../graphql/queries.js";
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { encryptText } from '../encrypt/cryptoClient';
import { termsByTargetRole } from "../../graphql/queries.js";
import * as queries from "../../graphql/queries.js";
import { decryptPayload } from "../decrypt/cryptoDecrypt";

// UPDATE Props type
type Props = {
  slug: string;
  columns: GridColDef[];
  setOpenDialog: () => void;
  editData?: any; // ADD THIS
  onSuccess?: () => void; // ADD THIS
};


type Doctor = {
  doctor_id: string;
  dr_name: string;
};


const specialistOptions = [
  "Prosthodontist",
  "Endodontist",
  "Restorative Dentist",
  "Pedodontist",
  "Periodontist",
  "Oral Surgery",
  "Implantologist"
].sort();


const procedurePlanOptions = {
  Prosthodontist: [
    "Tooth Preparation",
    "Inlay/ Onlay / overlay-Endo Crown",
    "Veneers",
    "Crown removal",
    "Provisional/ Temporary Crown",
    "Complete dentures",
    "Tooth/Implant supported overdenture",
    "Flexi Dentures",
    "Cast partials",
    "Post & Core",
    "Precision attachment unilateral",
    "Precision attachment bilateral",
    "Implant rehabilitation- (single/multiple)",
    "Maxillofacial prosthesis",
  ],
  Endodontist: [
    "Consult.",
    "Ant. RCT.",
    "Post. RCT",
    "ReRCT",
    "Instrument Retrieval",
    "Fiber Post/Cast Post",
    "Bonded Pestoration",
  ],
  "Restorative Dentist": [
    "Consult.",
    "Composite smile Makeover.",
    "Veneers Smile Makeover",
    "Diastema Closure Comp/Ceramic",
    "Class 2 Restoration",
    "Deep Carries Management",
    "Fluoride Application",
    "Class 3/4 Restoration",
    "E-max Bonded restoration",
    "Anterior composite",
    "Vital bleaching",
    "Non vital bleaching"
  ],
  Pedodontist: [
    "Pulpotomy/Pulpectomy.",
    "SSC.",
    "Zirconia crown",
    "Extraction",
    "Habit breaking appliance",
    "Strip crowns",
  ],
  Periodontist: [
    "Sinus lift direct/indirect.",
    "Implant site development.",
    "Soft/hard tissue grafting",
    "Flap surgery",
    "Frenectomy laser/scapel",
    "Recession coverage",
    "Gingival depigmentation",
  ],
  "Oral Surgery": [
    "Disimpaction surgery.",
    "Extraction.",
    "Biopsy",
    "Major cyst nucleation",
    "Implants: conventional/ Basal/ pterygoid implants",
  ],
  Implantologist: [
    "Implant placement and restoration",
    "Sinus lift direct/indirect",
    "Soft tissue grafting",
    "Hard tissue grafting",
    "All on 4 surgery",
    "All on 4 prosthesis",
    "Zygoma implants",
  ]
};


Object.keys(procedurePlanOptions).forEach((specialist) => {
  procedurePlanOptions[specialist as keyof typeof procedurePlanOptions].sort();
});


const Add = (props: Props) => {
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [appointmentDateTime, setAppointmentDateTime] = useState<Dayjs | null>(null);
  const [, setDoctorName] = useState("");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [specialistIn, setSpecialistIn] = useState<string[]>([]);
  const [procedurePlan, setProcedurePlan] = useState<string[]>([]);
  const [isPrivate, setIsPrivate] = useState(false);
  const MAX_CLINIC_REQUEST_LIMIT = 10;
const [clinicRequestCount, setClinicRequestCount] = useState(0);
const [termsContent, setTermsContent] = useState<string>("");
const [termsVersion, setTermsVersion] = useState<string>("");
const [termsLoading, setTermsLoading] = useState(false);

const fetchClinicTerms = async () => {
  try {
    setTermsLoading(true);

    const res: any = await client.graphql({
      query: termsByTargetRole,
      authMode: "userPool",
      variables: {
        target_role: "CLINIC",
        limit: 20,
      },
    });

    const items = res?.data?.termsByTargetRole?.items ?? [];

    const activeTerms = items.find(
      (t: any) => t.status === "ACTIVE"
    );

    if (activeTerms) {
      setTermsContent(activeTerms.content);
      setTermsVersion(activeTerms.version);
    } else {
      setTermsContent("No terms and conditions configured by admin.");
      setTermsVersion("");
    }
  } catch (err) {
    console.error("Failed to fetch terms:", err);
    setTermsContent("Unable to load terms and conditions.");
  } finally {
    setTermsLoading(false);
  }
};

  const [formValues, setFormValues] = useState({
    PatientName: '',
    AdditionalProcedure: '',
    Equipment: '',
    MedicalHistory: ''
  });
  const [isEditing, setIsEditing] = useState(false); // ADD THIS
  const idenNum = localStorage.getItem('clinicId') || '';


  const client = generateClient({}); // Amplify v6+ client


  // Populate form when editing
  useEffect(() => {
    if (props.editData) {
      setIsEditing(true);
      setFormValues({
        PatientName: props.editData.patient_name || '',
        AdditionalProcedure: props.editData.additional_procedure || '',
        Equipment: props.editData.equipment || '',
        MedicalHistory: props.editData.medical_history || ''
      });
      
      // Parse specialist and procedure from string format
      const specialists = props.editData.specialist_in 
        ? props.editData.specialist_in.split(', ').map((s: string) => s.trim())
        : [];
      setSpecialistIn(specialists);
      
      const procedures = props.editData.procedure_plan 
        ? props.editData.procedure_plan.split(', ').map((p: string) => p.trim())
        : [];
      setProcedurePlan(procedures);
      
      // Set appointment date time if exists
      if (props.editData.appointment_date_time) {
        setAppointmentDateTime(dayjs(props.editData.appointment_date_time));
      }
      
      // Set doctor info
      setDoctorName(props.editData.doctor_name || '');
      setIsPrivate(props.editData.private_request || false);
    }
  }, [props.editData]);

const preloadClinicRequestCount = async () => {
  if (!idenNum) return;

  try {
    const res: any = await client.graphql({
      query: requestsByClinic,
      variables: {
        clinic_no: idenNum,
        limit: 1000,
      },
      authMode: "userPool",
    });

    const items = res?.data?.requestsByClinic?.items ?? [];

    // count only ACTIVE requests
    const activeCount = items.filter(
      (r: any) => r.request_status === true
    ).length;

    setClinicRequestCount(activeCount);

  } catch (err) {
    console.error("Failed to count clinic requests:", err);
  }
};
useEffect(() => {
  preloadClinicRequestCount();
}, [idenNum]);

  const handleToggle = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newIsPrivate = event.target.checked;
    setIsPrivate(newIsPrivate);
    if (!newIsPrivate) setDoctorName('');
  };


  const handleSpecialistChange = (event: SelectChangeEvent<typeof specialistIn>) => {
    const { target: { value } } = event;
    const newSpecialistIn = typeof value === 'string' ? value.split(',') : value;
    setSpecialistIn(newSpecialistIn);


    const validProcedurePlans = procedurePlan.filter(plan =>
      newSpecialistIn.some((specialist) =>
        procedurePlanOptions[specialist as keyof typeof procedurePlanOptions]?.includes(plan)
      )
    );
    setProcedurePlan(validProcedurePlans);
  };


  const handleProcedurePlanChange = (event: SelectChangeEvent<typeof procedurePlan>) => {
    const { target: { value } } = event;
    setProcedurePlan(typeof value === 'string' ? value.split(',') : value);
  };


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prevValues) => ({ ...prevValues, [name]: value }));
  };


  const getCurrentDateTime = () => new Date().toISOString();

const generateRequestNo = async () => {
  if (!idenNum) throw new Error("Clinic ID missing");

  try {
    const result: any = await client.graphql({
      query: requestsByClinic,
      variables: {
        clinic_no: idenNum,
        limit: 1000, // get all
      },
      authMode: "userPool",
    });

    const items = result?.data?.requestsByClinic?.items ?? [];

    // 🔥 Sort manually by request_no
    const sorted = items
      .filter((i: any) => i.request_no)
      .sort((a: any, b: any) =>
        b.request_no.localeCompare(a.request_no)
      );

    const lastItem = sorted[0];

    const now = new Date();
    const datePrefix =
      now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, "0") +
      String(now.getDate()).padStart(2, "0");

    let nextSeq = 1;

    if (lastItem?.request_no) {
      const parts = lastItem.request_no.split("-");
      const lastSeq = Number(parts[parts.length - 1]);
      if (!Number.isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }

    return `${datePrefix}-CLN-${idenNum}-${String(nextSeq).padStart(5, "0")}`;

  } catch (err) {
    console.error("Error generating request_no:", err);
    return `${Date.now()}-CLN-${idenNum}-00001`;
  }
};

const [openTerms, setOpenTerms] = useState(false);


const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  if (clinicRequestCount >= MAX_CLINIC_REQUEST_LIMIT) {
    alert("You have reached the maximum of 10 active requests for this clinic.");
    return;
  }

  await fetchClinicTerms();
  setOpenTerms(true);
};

const submitAfterAccept = async () => {
   if (clinicRequestCount >= MAX_CLINIC_REQUEST_LIMIT) {
    alert("Clinic request limit reached (10).");
    return;
  }

  try {
const clinicLocation = await fetchClinicLocation();

    const encrypted_patient_name      = await encryptText(formValues.PatientName);
    const encrypted_specialist_in     = await encryptText(specialistIn.join(", "));
    const encrypted_procedure_plan    = await encryptText(procedurePlan.join(", "));
    const encrypted_additional_proc   = await encryptText(formValues.AdditionalProcedure);
    const encrypted_equipment         = await encryptText(formValues.Equipment);
    const encrypted_med_history       = await encryptText(formValues.MedicalHistory);
    const encrypted_doctor_name       = await encryptText(selectedDoctor?.dr_name || "");
    const encrypted_doctor_id         = await encryptText(selectedDoctor?.doctor_id || "");

    const payload = {
      patient_name: encrypted_patient_name,
      specialist_in: encrypted_specialist_in,
      procedure_plan: encrypted_procedure_plan,
      additional_procedure: encrypted_additional_proc,
      equipment: encrypted_equipment,
      medical_history: encrypted_med_history,
      doctor_name: encrypted_doctor_name,
      doctor_id: encrypted_doctor_id,

      appointment_date_time: appointmentDateTime?.toISOString(),
      private_request: isPrivate,
      gps_location: clinicLocation,
    };

    if (isEditing && props.editData?.id) {
      await client.graphql({
        query: updateNewRequest,
        authMode: "userPool",
        variables: {
          input: {
            id: props.editData.id,
            ...payload,
            request_status_str: "true",
          },
        },
      });
    } else {
      const requestNo = await generateRequestNo();

      await client.graphql({
        query: createNewRequest,
        authMode: "userPool",
        variables: {
          input: {
            clinic_no: idenNum,
            request_no: requestNo,
            created_by: "",
            request_date_time: getCurrentDateTime(),
            request_status: true,
            request_status_str: "true",
            ttl: getTTL(90), // 90 days TTL
            ...payload,
          },
        },
      });
    }

    alert("Request submitted successfully");
    props.onSuccess?.() ?? props.setOpenDialog();

  } catch (err) {
    console.error(err);
    alert("Failed to submit request");
  }
};

const fetchDoctorProfiles = async (doctorIds: string[]) => {
  if (!doctorIds.length) {
    setDoctors([]);
    return;
  }

  try {
    const results = await Promise.all(
      doctorIds.map((doctorId) =>
        client.graphql({
          query: queries.doctorById,
          variables: { doctor_id: doctorId },
          authMode: "userPool",
        })
      )
    );

    const decryptedDoctors = await Promise.all(
      results
        .map((res: any) => res.data?.doctorById?.items?.[0])
        .filter(Boolean)
        .map(async (doctor: any) => {
          try {
            return await decryptPayload(doctor);
          } catch {
            return doctor;
          }
        })
    );

    setDoctors(decryptedDoctors);
  } catch (err) {
    console.error("Failed to fetch doctors", err);
    setDoctors([]);
  }
};
const fetchClinicLocation = async () => {
  if (!idenNum) return null;

  try {
    const res: any = await client.graphql({
      query: clinicById,
      variables: {
        clinic_id: idenNum,
        limit: 1,
      },
      authMode: "userPool",
    });

    const clinic = res?.data?.clinicById?.items?.[0];

    if (clinic?.geo_location) {
      return clinic.geo_location; // already AWSJSON
    }

    return null;
  } catch (err) {
    console.error("Failed to fetch clinic location", err);
    return null;
  }
};

const fetchClinicDoctors = async () => {
  if (!idenNum) return;

  try {
    const res: any = await client.graphql({
      query: `
        query ListFinishedRequests($clinic_no: String!) {
          listFinishedRequests(
            filter: { clinic_no: { eq: $clinic_no } }
          ) {
            items {
              doctor_no
            }
          }
        }
      `,
      variables: { clinic_no: idenNum },
      authMode: "userPool",
    });

    const items = res.data.listFinishedRequests.items || [];

    const uniqueDoctorIds = Array.from(
  new Set(items.map((r: any) => r.doctor_no))
) as string[];


    fetchDoctorProfiles(uniqueDoctorIds);
  } catch (err) {
    console.error("Failed to fetch clinic doctors", err);
  }
};
useEffect(() => {
  fetchClinicDoctors();
}, [idenNum]);


  const groupedProcedurePlans = specialistIn.reduce((acc, specialist) => {
    const validSpecialist = specialist as keyof typeof procedurePlanOptions;
    if (procedurePlanOptions[validSpecialist]) {
      acc.push(<MenuItem disabled key={validSpecialist}>{validSpecialist}</MenuItem>);
      procedurePlanOptions[validSpecialist].forEach(plan => {
        acc.push(
          <MenuItem key={plan} value={plan}>
            <Checkbox checked={procedurePlan.indexOf(plan) > -1} />
            <ListItemText primary={plan} />
          </MenuItem>
        );
      });
    }
    return acc;
  }, [] as React.ReactNode[]);


  return (
    <Container
      maxWidth="sm"
      sx={{ padding: 2, borderRadius: 3, backgroundColor: '#fff', position: 'relative' }}>
      <Typography variant="h4" sx={{ marginBottom: 1, color: '#333', fontWeight: 'bold' }}>
        {isEditing ? 'Edit Request' : (isPrivate ? 'Close Request' : 'Open Request')}
      </Typography>
      <FormControlLabel
        control={<Switch checked={isPrivate} onChange={handleToggle} color="primary" />}
        label={isPrivate ? '' : ''}
        sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 3 }}
      />
      <IconButton onClick={() => props.setOpenDialog()} sx={{ position: 'absolute', top: 16, right: 16, color: '#555' }}>
        <CloseIcon />
      </IconButton>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DateTimePicker
                label="Appointment Date & Time"
                value={appointmentDateTime}
                onChange={(newValue) => setAppointmentDateTime(newValue)}
                sx={{ backgroundColor: '#f9f9f9', borderRadius: 1, width: '100%' }}
              />
            </LocalizationProvider>
          </Grid>


          <Grid item xs={12} sm={6}>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Doctor Name</InputLabel>
              <Select
  value={selectedDoctor?.doctor_id || ""}
  onChange={(e) => {
    const selected = doctors.find(
      (d) => d.doctor_id === e.target.value
    );
    setSelectedDoctor(selected || null);
  }}
  label="Doctor Name"
  disabled={!isPrivate}
>
  {doctors.length > 0 ? (
    doctors.map((d) => (
      <MenuItem key={d.doctor_id} value={d.doctor_id}>
        Dr. {d.dr_name}
      </MenuItem>
    ))
  ) : (
    <MenuItem disabled>No doctors available</MenuItem>
  )}
</Select>

            </FormControl>
          </Grid>


          <Grid item xs={12}>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Specialist In</InputLabel>
              <Select multiple value={specialistIn} onChange={handleSpecialistChange} renderValue={selected => selected.join(', ')}>
                {specialistOptions.map(s => (
                  <MenuItem key={s} value={s}>
                    <Checkbox checked={specialistIn.indexOf(s) > -1} />
                    <ListItemText primary={s} />
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>


          <Grid item xs={12}>
            <FormControl fullWidth variant="outlined">
              <InputLabel>Procedure Plan</InputLabel>
              <Select multiple value={procedurePlan} onChange={handleProcedurePlanChange} renderValue={selected => selected.join(', ')}>
                {groupedProcedurePlans}
              </Select>
            </FormControl>
          </Grid>


          <Grid item xs={12} sm={6}>
            <TextField label="Patient Name" variant="outlined" fullWidth name="PatientName" value={formValues.PatientName} onChange={handleInputChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Additional Procedure" variant="outlined" fullWidth name="AdditionalProcedure" value={formValues.AdditionalProcedure} onChange={handleInputChange} />
          </Grid>


          <Grid item xs={12} sm={6}>
            <TextField label="Equipment" variant="outlined" fullWidth name="Equipment" value={formValues.Equipment} onChange={handleInputChange} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Medical History" variant="outlined" fullWidth name="MedicalHistory" value={formValues.MedicalHistory} onChange={handleInputChange} />
          </Grid>


          <Grid item xs={12}>
            <Button 
              type="submit" 
              variant="contained" 
              fullWidth 
              sx={{ 
                marginTop: 0, 
                padding: 1.5, 
                fontWeight: 'bold', 
                backgroundColor: isEditing ? '#073159' : '#073159',
                '&:hover': { 
                  backgroundColor: isEditing ? '#183449ff' : '#183449ff' 
                } 
              }}
            >
              {isEditing ? 'Update Request' : 'Submit Request'}
            </Button>
          </Grid>
        </Grid>
      </form>
  <Dialog
  open={openTerms}
  onClose={() => setOpenTerms(false)}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    sx: { borderRadius: 3, boxShadow: 24 },
  }}
  BackdropProps={{
    sx: { backdropFilter: "blur(4px)" },
  }}
>
  <Container sx={{ p: 3 }}>
    <Typography variant="h6" fontWeight={700} gutterBottom>
      Terms & Conditions
    </Typography>

    {termsVersion && (
      <Typography variant="caption" color="text.secondary" mb={1}>
        Version: {termsVersion}
      </Typography>
    )}

    {clinicRequestCount >= MAX_CLINIC_REQUEST_LIMIT && (
      <Typography variant="caption" color="error" mb={2} display="block">
        You have reached the maximum of 10 active requests for this clinic.
      </Typography>
    )}

    {termsLoading ? (
      <Typography variant="body2" color="text.secondary">
        Loading terms & conditions...
      </Typography>
    ) : (
      <Typography
        variant="body2"
        sx={{
          color: "text.secondary",
          lineHeight: 1.7,
          mb: 3,
          whiteSpace: "pre-line",
        }}
      >
        {termsContent}
      </Typography>
    )}

    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          onClick={() => setOpenTerms(false)}
        >
          Cancel
        </Button>
      </Grid>

      <Grid item xs={6}>
        <Button
          fullWidth
          variant="contained"
          disabled={clinicRequestCount >= MAX_CLINIC_REQUEST_LIMIT}
          onClick={() => {
            setOpenTerms(false);
            submitAfterAccept();
          }}
        >
          Accept & Continue
        </Button>
      </Grid>
    </Grid>
  </Container>
</Dialog>


    </Container>
  );
};


export default Add;
