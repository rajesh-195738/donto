export const doctorByDoctorId = /* GraphQL */ `
  query DoctorById($doctor_id: String!) {
    doctorById(doctor_id: $doctor_id) {
      items {
        id
        doctor_id
        dr_name
        gender
        email
        specialty
        experience
        photo
        status
        created_at
      }
      nextToken
    }
  }
`;