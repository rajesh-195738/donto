/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const _empty = /* GraphQL */ `
  query _empty {
    _empty
  }
`;
export const finishedByDoctorSecure = /* GraphQL */ `
  query FinishedByDoctorSecure($doctor_no: String!) {
    finishedByDoctorSecure(doctor_no: $doctor_no)
  }
`;
export const getClinicDocument = /* GraphQL */ `
  query GetClinicDocument($id: ID!) {
    getClinicDocument(id: $id) {
      id
      clinic_id
      document_type
      file_url
      uploaded_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinicDocuments = /* GraphQL */ `
  query ListClinicDocuments(
    $filter: ModelClinicDocumentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinicDocuments(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        clinic_id
        document_type
        file_url
        uploaded_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const documentsByClinic = /* GraphQL */ `
  query DocumentsByClinic(
    $clinic_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicDocumentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    documentsByClinic(
      clinic_id: $clinic_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        document_type
        file_url
        uploaded_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getClinic = /* GraphQL */ `
  query GetClinic($id: ID!) {
    getClinic(id: $id) {
      id
      clinic_id
      clinic_name
      admin_name
      email
      phone_number
      geo_location
      website_url
      social_link
      verification_status
      verified_at
      verified_by
      rejection_reason
      photo
      created_at
      consent_version
      consent_timestamp
      documents {
        nextToken
        __typename
      }
      feedbacks {
        nextToken
        __typename
      }
      requests {
        nextToken
        __typename
      }
      notifications {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinics = /* GraphQL */ `
  query ListClinics(
    $filter: ModelClinicFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinics(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        clinic_id
        clinic_name
        admin_name
        email
        phone_number
        geo_location
        website_url
        social_link
        verification_status
        verified_at
        verified_by
        rejection_reason
        photo
        created_at
        consent_version
        consent_timestamp
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const clinicById = /* GraphQL */ `
  query ClinicById(
    $clinic_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicFilterInput
    $limit: Int
    $nextToken: String
  ) {
    clinicById(
      clinic_id: $clinic_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        clinic_name
        admin_name
        email
        phone_number
        geo_location
        website_url
        social_link
        verification_status
        verified_at
        verified_by
        rejection_reason
        photo
        created_at
        consent_version
        consent_timestamp
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getSoftwareFeedback = /* GraphQL */ `
  query GetSoftwareFeedback($id: ID!) {
    getSoftwareFeedback(id: $id) {
      id
      overall
      likeMost
      improve
      userId
      userType
      userName
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listSoftwareFeedbacks = /* GraphQL */ `
  query ListSoftwareFeedbacks(
    $filter: ModelSoftwareFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listSoftwareFeedbacks(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        overall
        likeMost
        improve
        userId
        userType
        userName
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getTermsCondition = /* GraphQL */ `
  query GetTermsCondition($id: ID!) {
    getTermsCondition(id: $id) {
      id
      target_role
      status
      title
      content
      version
      created_at
      updated_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listTermsConditions = /* GraphQL */ `
  query ListTermsConditions(
    $filter: ModelTermsConditionFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listTermsConditions(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        target_role
        status
        title
        content
        version
        created_at
        updated_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const termsByTargetRole = /* GraphQL */ `
  query TermsByTargetRole(
    $target_role: TermsTargetRole!
    $sortDirection: ModelSortDirection
    $filter: ModelTermsConditionFilterInput
    $limit: Int
    $nextToken: String
  ) {
    termsByTargetRole(
      target_role: $target_role
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        target_role
        status
        title
        content
        version
        created_at
        updated_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const termsByStatus = /* GraphQL */ `
  query TermsByStatus(
    $status: TermsStatus!
    $sortDirection: ModelSortDirection
    $filter: ModelTermsConditionFilterInput
    $limit: Int
    $nextToken: String
  ) {
    termsByStatus(
      status: $status
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        target_role
        status
        title
        content
        version
        created_at
        updated_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getDoctor = /* GraphQL */ `
  query GetDoctor($id: ID!) {
    getDoctor(id: $id) {
      id
      doctor_id
      dr_name
      gender
      email
      whatsapp_phone
      geo_location
      identity_id
      documents
      equipment
      work_status
      verification_status
      verified_at
      verified_by
      rejection_reason
      role
      specialty
      experience
      photo
      status
      created_at
      facebook
      instagram
      consent_version
      consent_timestamp
      feedbacks {
        nextToken
        __typename
      }
      requests {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listDoctors = /* GraphQL */ `
  query ListDoctors(
    $filter: ModelDoctorFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listDoctors(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        doctor_id
        dr_name
        gender
        email
        whatsapp_phone
        geo_location
        identity_id
        documents
        equipment
        work_status
        verification_status
        verified_at
        verified_by
        rejection_reason
        role
        specialty
        experience
        photo
        status
        created_at
        facebook
        instagram
        consent_version
        consent_timestamp
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const doctorById = /* GraphQL */ `
  query DoctorById(
    $doctor_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelDoctorFilterInput
    $limit: Int
    $nextToken: String
  ) {
    doctorById(
      doctor_id: $doctor_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_id
        dr_name
        gender
        email
        whatsapp_phone
        geo_location
        identity_id
        documents
        equipment
        work_status
        verification_status
        verified_at
        verified_by
        rejection_reason
        role
        specialty
        experience
        photo
        status
        created_at
        facebook
        instagram
        consent_version
        consent_timestamp
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getProject = /* GraphQL */ `
  query GetProject($id: ID!) {
    getProject(id: $id) {
      id
      doctor_id
      title
      description
      pre_op_image
      post_op_image
      likes
      views
      created_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listProjects = /* GraphQL */ `
  query ListProjects(
    $filter: ModelProjectFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProjects(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        doctor_id
        title
        description
        pre_op_image
        post_op_image
        likes
        views
        created_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const projectsByDoctor = /* GraphQL */ `
  query ProjectsByDoctor(
    $doctor_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelProjectFilterInput
    $limit: Int
    $nextToken: String
  ) {
    projectsByDoctor(
      doctor_id: $doctor_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_id
        title
        description
        pre_op_image
        post_op_image
        likes
        views
        created_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getFollow = /* GraphQL */ `
  query GetFollow($id: ID!) {
    getFollow(id: $id) {
      id
      follower_id
      follower_type
      following_id
      following_type
      created_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listFollows = /* GraphQL */ `
  query ListFollows(
    $filter: ModelFollowFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listFollows(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        follower_id
        follower_type
        following_id
        following_type
        created_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getProjectLike = /* GraphQL */ `
  query GetProjectLike($id: ID!) {
    getProjectLike(id: $id) {
      id
      project_id
      user_id
      created_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listProjectLikes = /* GraphQL */ `
  query ListProjectLikes(
    $filter: ModelProjectLikeFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProjectLikes(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        project_id
        user_id
        created_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getProjectComment = /* GraphQL */ `
  query GetProjectComment($id: ID!) {
    getProjectComment(id: $id) {
      id
      project_id
      user_id
      user_type
      user_name
      comment
      created_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listProjectComments = /* GraphQL */ `
  query ListProjectComments(
    $filter: ModelProjectCommentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProjectComments(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        project_id
        user_id
        user_type
        user_name
        comment
        created_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getPatient = /* GraphQL */ `
  query GetPatient($id: ID!) {
    getPatient(id: $id) {
      id
      patient_no
      patient_name
      gender
      age
      contact_number
      address
      medical_history
      created_at
      clinic_no
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listPatients = /* GraphQL */ `
  query ListPatients(
    $filter: ModelPatientFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listPatients(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        patient_no
        patient_name
        gender
        age
        contact_number
        address
        medical_history
        created_at
        clinic_no
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getNewRequest = /* GraphQL */ `
  query GetNewRequest($id: ID!) {
    getNewRequest(id: $id) {
      id
      clinic_no
      doctor_id
      request_no
      patient_name
      specialist_in
      procedure_plan
      additional_procedure
      equipment
      medical_history
      created_by
      request_date_time
      request_status
      request_status_str
      gps_location
      appointment_date_time
      doctor_name
      private_request
      accepted {
        nextToken
        __typename
      }
      declined {
        nextToken
        __typename
      }
      finished {
        nextToken
        __typename
      }
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listNewRequests = /* GraphQL */ `
  query ListNewRequests(
    $filter: ModelNewRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listNewRequests(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        clinic_no
        doctor_id
        request_no
        patient_name
        specialist_in
        procedure_plan
        additional_procedure
        equipment
        medical_history
        created_by
        request_date_time
        request_status
        request_status_str
        gps_location
        appointment_date_time
        doctor_name
        private_request
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const requestsByClinic = /* GraphQL */ `
  query RequestsByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelNewRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    requestsByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_no
        doctor_id
        request_no
        patient_name
        specialist_in
        procedure_plan
        additional_procedure
        equipment
        medical_history
        created_by
        request_date_time
        request_status
        request_status_str
        gps_location
        appointment_date_time
        doctor_name
        private_request
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const requestsByDoctor = /* GraphQL */ `
  query RequestsByDoctor(
    $doctor_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelNewRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    requestsByDoctor(
      doctor_id: $doctor_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_no
        doctor_id
        request_no
        patient_name
        specialist_in
        procedure_plan
        additional_procedure
        equipment
        medical_history
        created_by
        request_date_time
        request_status
        request_status_str
        gps_location
        appointment_date_time
        doctor_name
        private_request
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const newRequestByRequestNo = /* GraphQL */ `
  query NewRequestByRequestNo(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelNewRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    newRequestByRequestNo(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_no
        doctor_id
        request_no
        patient_name
        specialist_in
        procedure_plan
        additional_procedure
        equipment
        medical_history
        created_by
        request_date_time
        request_status
        request_status_str
        gps_location
        appointment_date_time
        doctor_name
        private_request
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const newRequestByStatus = /* GraphQL */ `
  query NewRequestByStatus(
    $request_status_str: String!
    $sortDirection: ModelSortDirection
    $filter: ModelNewRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    newRequestByStatus(
      request_status_str: $request_status_str
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_no
        doctor_id
        request_no
        patient_name
        specialist_in
        procedure_plan
        additional_procedure
        equipment
        medical_history
        created_by
        request_date_time
        request_status
        request_status_str
        gps_location
        appointment_date_time
        doctor_name
        private_request
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getAcceptedRequest = /* GraphQL */ `
  query GetAcceptedRequest($id: ID!) {
    getAcceptedRequest(id: $id) {
      id
      request_no
      accepted_no
      doctor_no
      accepted_date_time
      accepted_status
      clinic_no
      AcceptedRequestTTL
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listAcceptedRequests = /* GraphQL */ `
  query ListAcceptedRequests(
    $filter: ModelAcceptedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listAcceptedRequests(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        accepted_no
        doctor_no
        accepted_date_time
        accepted_status
        clinic_no
        AcceptedRequestTTL
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const acceptedByRequest = /* GraphQL */ `
  query AcceptedByRequest(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelAcceptedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    acceptedByRequest(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        accepted_no
        doctor_no
        accepted_date_time
        accepted_status
        clinic_no
        AcceptedRequestTTL
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const acceptedByDoctor = /* GraphQL */ `
  query AcceptedByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelAcceptedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    acceptedByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        accepted_no
        doctor_no
        accepted_date_time
        accepted_status
        clinic_no
        AcceptedRequestTTL
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const acceptedByClinic = /* GraphQL */ `
  query AcceptedByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelAcceptedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    acceptedByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        accepted_no
        doctor_no
        accepted_date_time
        accepted_status
        clinic_no
        AcceptedRequestTTL
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getDeclinedRequest = /* GraphQL */ `
  query GetDeclinedRequest($id: ID!) {
    getDeclinedRequest(id: $id) {
      id
      request_no
      declined_no
      doctor_no
      declined_date_time
      declined_status
      clinic_no
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listDeclinedRequests = /* GraphQL */ `
  query ListDeclinedRequests(
    $filter: ModelDeclinedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listDeclinedRequests(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        declined_no
        doctor_no
        declined_date_time
        declined_status
        clinic_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const declinedByRequest = /* GraphQL */ `
  query DeclinedByRequest(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelDeclinedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    declinedByRequest(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        declined_no
        doctor_no
        declined_date_time
        declined_status
        clinic_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const declinedByDoctor = /* GraphQL */ `
  query DeclinedByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelDeclinedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    declinedByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        declined_no
        doctor_no
        declined_date_time
        declined_status
        clinic_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const declinedByClinic = /* GraphQL */ `
  query DeclinedByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelDeclinedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    declinedByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        declined_no
        doctor_no
        declined_date_time
        declined_status
        clinic_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getFinishedRequest = /* GraphQL */ `
  query GetFinishedRequest($id: ID!) {
    getFinishedRequest(id: $id) {
      id
      request_no
      finished_no
      accepted_no
      finished_date_time
      finished_status
      clinic_no
      doctor_no
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listFinishedRequests = /* GraphQL */ `
  query ListFinishedRequests(
    $filter: ModelFinishedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listFinishedRequests(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        finished_no
        accepted_no
        finished_date_time
        finished_status
        clinic_no
        doctor_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const finishedByRequest = /* GraphQL */ `
  query FinishedByRequest(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFinishedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    finishedByRequest(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        finished_no
        accepted_no
        finished_date_time
        finished_status
        clinic_no
        doctor_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const finishedByClinic = /* GraphQL */ `
  query FinishedByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFinishedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    finishedByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        finished_no
        accepted_no
        finished_date_time
        finished_status
        clinic_no
        doctor_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const finishedByDoctor = /* GraphQL */ `
  query FinishedByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFinishedRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    finishedByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        finished_no
        accepted_no
        finished_date_time
        finished_status
        clinic_no
        doctor_no
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getFollowup = /* GraphQL */ `
  query GetFollowup($id: ID!) {
    getFollowup(id: $id) {
      id
      follow_no
      request_no
      accepted_no
      clinic_no
      doctor_no
      followup_appointment_date_time
      followup_date_time
      followup_status
      review
      review_date_time
      followups_clinic_status
      followups_doctor_status
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listFollowups = /* GraphQL */ `
  query ListFollowups(
    $filter: ModelFollowupFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listFollowups(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        follow_no
        request_no
        accepted_no
        clinic_no
        doctor_no
        followup_appointment_date_time
        followup_date_time
        followup_status
        review
        review_date_time
        followups_clinic_status
        followups_doctor_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const followupByRequest = /* GraphQL */ `
  query FollowupByRequest(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFollowupFilterInput
    $limit: Int
    $nextToken: String
  ) {
    followupByRequest(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        follow_no
        request_no
        accepted_no
        clinic_no
        doctor_no
        followup_appointment_date_time
        followup_date_time
        followup_status
        review
        review_date_time
        followups_clinic_status
        followups_doctor_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const followupsByClinic = /* GraphQL */ `
  query FollowupsByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFollowupFilterInput
    $limit: Int
    $nextToken: String
  ) {
    followupsByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        follow_no
        request_no
        accepted_no
        clinic_no
        doctor_no
        followup_appointment_date_time
        followup_date_time
        followup_status
        review
        review_date_time
        followups_clinic_status
        followups_doctor_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const followupsByDoctor = /* GraphQL */ `
  query FollowupsByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFollowupFilterInput
    $limit: Int
    $nextToken: String
  ) {
    followupsByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        follow_no
        request_no
        accepted_no
        clinic_no
        doctor_no
        followup_appointment_date_time
        followup_date_time
        followup_status
        review
        review_date_time
        followups_clinic_status
        followups_doctor_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getClinicFeedback = /* GraphQL */ `
  query GetClinicFeedback($id: ID!) {
    getClinicFeedback(id: $id) {
      id
      clinic_no
      request_no
      rating
      feedback_date
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinicFeedbacks = /* GraphQL */ `
  query ListClinicFeedbacks(
    $filter: ModelClinicFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinicFeedbacks(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        clinic_no
        request_no
        rating
        feedback_date
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const feedbackByClinic = /* GraphQL */ `
  query FeedbackByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    feedbackByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_no
        request_no
        rating
        feedback_date
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getFeedback = /* GraphQL */ `
  query GetFeedback($id: ID!) {
    getFeedback(id: $id) {
      id
      doctor_no
      request_no
      rating
      feedback_date
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listFeedbacks = /* GraphQL */ `
  query ListFeedbacks(
    $filter: ModelFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listFeedbacks(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        doctor_no
        request_no
        rating
        feedback_date
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const doctorFeedbackByDoctor = /* GraphQL */ `
  query DoctorFeedbackByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    doctorFeedbackByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_no
        request_no
        rating
        feedback_date
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getClinicNotification = /* GraphQL */ `
  query GetClinicNotification($id: ID!) {
    getClinicNotification(id: $id) {
      id
      clinic_id
      message
      created_at
      statuses {
        nextToken
        __typename
      }
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinicNotifications = /* GraphQL */ `
  query ListClinicNotifications(
    $filter: ModelClinicNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinicNotifications(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        message
        created_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const notificationsByClinic = /* GraphQL */ `
  query NotificationsByClinic(
    $clinic_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    notificationsByClinic(
      clinic_id: $clinic_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        message
        created_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getClinicNotificationStatus = /* GraphQL */ `
  query GetClinicNotificationStatus($id: ID!) {
    getClinicNotificationStatus(id: $id) {
      id
      notification_id
      expo_token
      is_read
      read_at
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinicNotificationStatuses = /* GraphQL */ `
  query ListClinicNotificationStatuses(
    $filter: ModelClinicNotificationStatusFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinicNotificationStatuses(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        notification_id
        expo_token
        is_read
        read_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const statusByNotification = /* GraphQL */ `
  query StatusByNotification(
    $notification_id: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicNotificationStatusFilterInput
    $limit: Int
    $nextToken: String
  ) {
    statusByNotification(
      notification_id: $notification_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        notification_id
        expo_token
        is_read
        read_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getDoctorNotification = /* GraphQL */ `
  query GetDoctorNotification($id: ID!) {
    getDoctorNotification(id: $id) {
      id
      doctor_id
      message
      created_at
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listDoctorNotifications = /* GraphQL */ `
  query ListDoctorNotifications(
    $filter: ModelDoctorNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listDoctorNotifications(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_id
        message
        created_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getJob = /* GraphQL */ `
  query GetJob($id: ID!) {
    getJob(id: $id) {
      id
      title
      description
      location
      type
      experience
      salary
      clinic_id
      posted_by
      poster_type
      created_at
      education
      specialist
      internship_duration
      updated_at
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listJobs = /* GraphQL */ `
  query ListJobs(
    $filter: ModelJobFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listJobs(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        title
        description
        location
        type
        experience
        salary
        clinic_id
        posted_by
        poster_type
        created_at
        education
        specialist
        internship_duration
        updated_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const jobByClinicId = /* GraphQL */ `
  query JobByClinicId(
    $clinic_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelJobFilterInput
    $limit: Int
    $nextToken: String
  ) {
    jobByClinicId(
      clinic_id: $clinic_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        title
        description
        location
        type
        experience
        salary
        clinic_id
        posted_by
        poster_type
        created_at
        education
        specialist
        internship_duration
        updated_at
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getJobApplication = /* GraphQL */ `
  query GetJobApplication($id: ID!) {
    getJobApplication(id: $id) {
      id
      job_id
      doctor_id
      status
      applied_at
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listJobApplications = /* GraphQL */ `
  query ListJobApplications(
    $filter: ModelJobApplicationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listJobApplications(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        job_id
        doctor_id
        status
        applied_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const applicationsByJob = /* GraphQL */ `
  query ApplicationsByJob(
    $job_id: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelJobApplicationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    applicationsByJob(
      job_id: $job_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        job_id
        doctor_id
        status
        applied_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const applicationsByDoctor = /* GraphQL */ `
  query ApplicationsByDoctor(
    $doctor_id: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelJobApplicationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    applicationsByDoctor(
      doctor_id: $doctor_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        job_id
        doctor_id
        status
        applied_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getAdmin = /* GraphQL */ `
  query GetAdmin($id: ID!) {
    getAdmin(id: $id) {
      id
      firstname
      username
      workasign
      create_time
      custom_id
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listAdmins = /* GraphQL */ `
  query ListAdmins(
    $filter: ModelAdminFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listAdmins(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        firstname
        username
        workasign
        create_time
        custom_id
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getNotification = /* GraphQL */ `
  query GetNotification($id: ID!) {
    getNotification(id: $id) {
      id
      nfs_no
      nfs_msg
      nfs_date_time
      nfs_status
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listNotifications = /* GraphQL */ `
  query ListNotifications(
    $filter: ModelNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listNotifications(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        nfs_no
        nfs_msg
        nfs_date_time
        nfs_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getNFSViewed = /* GraphQL */ `
  query GetNFSViewed($id: ID!) {
    getNFSViewed(id: $id) {
      id
      viewed_nfs_no
      nfs_no
      doctor_no
      viewed_date_time
      viewed_status
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listNFSVieweds = /* GraphQL */ `
  query ListNFSVieweds(
    $filter: ModelNFSViewedFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listNFSVieweds(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        viewed_nfs_no
        nfs_no
        doctor_no
        viewed_date_time
        viewed_status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getPayment = /* GraphQL */ `
  query GetPayment($id: ID!) {
    getPayment(id: $id) {
      id
      payment_no
      request_no
      patient_no
      clinic_no
      payment_amount
      payment_method
      payment_status
      payment_date
      additional_info
      doctor_no
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listPayments = /* GraphQL */ `
  query ListPayments(
    $filter: ModelPaymentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listPayments(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        payment_no
        request_no
        patient_no
        clinic_no
        payment_amount
        payment_method
        payment_status
        payment_date
        additional_info
        doctor_no
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getClinicPushToken = /* GraphQL */ `
  query GetClinicPushToken($id: ID!) {
    getClinicPushToken(id: $id) {
      id
      clinic_id
      expo_token
      updated_at
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listClinicPushTokens = /* GraphQL */ `
  query ListClinicPushTokens(
    $filter: ModelClinicPushTokenFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listClinicPushTokens(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        expo_token
        updated_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const tokensByClinic = /* GraphQL */ `
  query TokensByClinic(
    $clinic_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelClinicPushTokenFilterInput
    $limit: Int
    $nextToken: String
  ) {
    tokensByClinic(
      clinic_id: $clinic_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        clinic_id
        expo_token
        updated_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getDoctorPushToken = /* GraphQL */ `
  query GetDoctorPushToken($id: ID!) {
    getDoctorPushToken(id: $id) {
      id
      doctor_id
      expo_token
      updated_at
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listDoctorPushTokens = /* GraphQL */ `
  query ListDoctorPushTokens(
    $filter: ModelDoctorPushTokenFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listDoctorPushTokens(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_id
        expo_token
        updated_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const tokensByDoctor = /* GraphQL */ `
  query TokensByDoctor(
    $doctor_id: String!
    $sortDirection: ModelSortDirection
    $filter: ModelDoctorPushTokenFilterInput
    $limit: Int
    $nextToken: String
  ) {
    tokensByDoctor(
      doctor_id: $doctor_id
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        doctor_id
        expo_token
        updated_at
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getWebPushSubscription = /* GraphQL */ `
  query GetWebPushSubscription($id: ID!) {
    getWebPushSubscription(id: $id) {
      id
      endpoint
      p256dh
      auth
      createdAt
      ttl
      updatedAt
      __typename
    }
  }
`;
export const listWebPushSubscriptions = /* GraphQL */ `
  query ListWebPushSubscriptions(
    $filter: ModelWebPushSubscriptionFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listWebPushSubscriptions(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        endpoint
        p256dh
        auth
        createdAt
        ttl
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getContactMessage = /* GraphQL */ `
  query GetContactMessage($id: ID!) {
    getContactMessage(id: $id) {
      id
      name
      email
      subject
      message
      status
      createdAt
      updatedAt
      ttl
      __typename
    }
  }
`;
export const listContactMessages = /* GraphQL */ `
  query ListContactMessages(
    $filter: ModelContactMessageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listContactMessages(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        name
        email
        subject
        message
        status
        createdAt
        updatedAt
        ttl
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getCancelledRequest = /* GraphQL */ `
  query GetCancelledRequest($id: ID!) {
    getCancelledRequest(id: $id) {
      id
      request_no
      cancel_no
      accepted_no
      doctor_no
      clinic_no
      cancel_date_time
      cancel_status
      cancel_reason
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listCancelledRequests = /* GraphQL */ `
  query ListCancelledRequests(
    $filter: ModelCancelledRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listCancelledRequests(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        cancel_no
        accepted_no
        doctor_no
        clinic_no
        cancel_date_time
        cancel_status
        cancel_reason
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const cancelledByRequest = /* GraphQL */ `
  query CancelledByRequest(
    $request_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelCancelledRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    cancelledByRequest(
      request_no: $request_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        cancel_no
        accepted_no
        doctor_no
        clinic_no
        cancel_date_time
        cancel_status
        cancel_reason
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const cancelledByDoctor = /* GraphQL */ `
  query CancelledByDoctor(
    $doctor_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelCancelledRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    cancelledByDoctor(
      doctor_no: $doctor_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        cancel_no
        accepted_no
        doctor_no
        clinic_no
        cancel_date_time
        cancel_status
        cancel_reason
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const cancelledByClinic = /* GraphQL */ `
  query CancelledByClinic(
    $clinic_no: String!
    $sortDirection: ModelSortDirection
    $filter: ModelCancelledRequestFilterInput
    $limit: Int
    $nextToken: String
  ) {
    cancelledByClinic(
      clinic_no: $clinic_no
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        request_no
        cancel_no
        accepted_no
        doctor_no
        clinic_no
        cancel_date_time
        cancel_status
        cancel_reason
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const getPatientConsent = /* GraphQL */ `
  query GetPatientConsent($id: ID!) {
    getPatientConsent(id: $id) {
      id
      patientId
      clinicId
      consentVersion
      purposesTreatment
      purposesDataSharing
      purposesLocationUse
      givenAt
      withdrawnAt
      status
      ttl
      createdAt
      updatedAt
      __typename
    }
  }
`;
export const listPatientConsents = /* GraphQL */ `
  query ListPatientConsents(
    $filter: ModelPatientConsentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listPatientConsents(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        patientId
        clinicId
        consentVersion
        purposesTreatment
        purposesDataSharing
        purposesLocationUse
        givenAt
        withdrawnAt
        status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const consentByPatient = /* GraphQL */ `
  query ConsentByPatient(
    $patientId: String!
    $sortDirection: ModelSortDirection
    $filter: ModelPatientConsentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    consentByPatient(
      patientId: $patientId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        patientId
        clinicId
        consentVersion
        purposesTreatment
        purposesDataSharing
        purposesLocationUse
        givenAt
        withdrawnAt
        status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
export const consentByClinic = /* GraphQL */ `
  query ConsentByClinic(
    $clinicId: String!
    $sortDirection: ModelSortDirection
    $filter: ModelPatientConsentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    consentByClinic(
      clinicId: $clinicId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        patientId
        clinicId
        consentVersion
        purposesTreatment
        purposesDataSharing
        purposesLocationUse
        givenAt
        withdrawnAt
        status
        ttl
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;
