// src/components/types/DoctorRequest.ts
export interface DoctorRequest {
  id: number; // Include the id property
  patient_name: string;
  gps_location: {
    x: number; // Longitude
    y: number; // Latitude
  };
  specialist_in: string[]; // Array of strings for specialist
  procedure_plan: string[]; // Array of strings for procedure plans
  additional_procedure: string;
  equipment: string;
  medical_history: string;
  request_status: boolean;
  request_date_time: string;
}
