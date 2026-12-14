/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const _empty = /* GraphQL */ `
  mutation _empty {
    _empty
  }
`;
export const sendPushNotification = /* GraphQL */ `
  mutation SendPushNotification($title: String!, $body: String!) {
    sendPushNotification(title: $title, body: $body) {
      success
      sent
      __typename
    }
  }
`;
export const createClinicDocument = /* GraphQL */ `
  mutation CreateClinicDocument(
    $input: CreateClinicDocumentInput!
    $condition: ModelClinicDocumentConditionInput
  ) {
    createClinicDocument(input: $input, condition: $condition) {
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
export const updateClinicDocument = /* GraphQL */ `
  mutation UpdateClinicDocument(
    $input: UpdateClinicDocumentInput!
    $condition: ModelClinicDocumentConditionInput
  ) {
    updateClinicDocument(input: $input, condition: $condition) {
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
export const deleteClinicDocument = /* GraphQL */ `
  mutation DeleteClinicDocument(
    $input: DeleteClinicDocumentInput!
    $condition: ModelClinicDocumentConditionInput
  ) {
    deleteClinicDocument(input: $input, condition: $condition) {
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
export const createClinic = /* GraphQL */ `
  mutation CreateClinic(
    $input: CreateClinicInput!
    $condition: ModelClinicConditionInput
  ) {
    createClinic(input: $input, condition: $condition) {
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
export const updateClinic = /* GraphQL */ `
  mutation UpdateClinic(
    $input: UpdateClinicInput!
    $condition: ModelClinicConditionInput
  ) {
    updateClinic(input: $input, condition: $condition) {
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
export const deleteClinic = /* GraphQL */ `
  mutation DeleteClinic(
    $input: DeleteClinicInput!
    $condition: ModelClinicConditionInput
  ) {
    deleteClinic(input: $input, condition: $condition) {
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
export const createSoftwareFeedback = /* GraphQL */ `
  mutation CreateSoftwareFeedback(
    $input: CreateSoftwareFeedbackInput!
    $condition: ModelSoftwareFeedbackConditionInput
  ) {
    createSoftwareFeedback(input: $input, condition: $condition) {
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
export const updateSoftwareFeedback = /* GraphQL */ `
  mutation UpdateSoftwareFeedback(
    $input: UpdateSoftwareFeedbackInput!
    $condition: ModelSoftwareFeedbackConditionInput
  ) {
    updateSoftwareFeedback(input: $input, condition: $condition) {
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
export const deleteSoftwareFeedback = /* GraphQL */ `
  mutation DeleteSoftwareFeedback(
    $input: DeleteSoftwareFeedbackInput!
    $condition: ModelSoftwareFeedbackConditionInput
  ) {
    deleteSoftwareFeedback(input: $input, condition: $condition) {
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
export const createTermsCondition = /* GraphQL */ `
  mutation CreateTermsCondition(
    $input: CreateTermsConditionInput!
    $condition: ModelTermsConditionConditionInput
  ) {
    createTermsCondition(input: $input, condition: $condition) {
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
export const updateTermsCondition = /* GraphQL */ `
  mutation UpdateTermsCondition(
    $input: UpdateTermsConditionInput!
    $condition: ModelTermsConditionConditionInput
  ) {
    updateTermsCondition(input: $input, condition: $condition) {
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
export const deleteTermsCondition = /* GraphQL */ `
  mutation DeleteTermsCondition(
    $input: DeleteTermsConditionInput!
    $condition: ModelTermsConditionConditionInput
  ) {
    deleteTermsCondition(input: $input, condition: $condition) {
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
export const createDoctor = /* GraphQL */ `
  mutation CreateDoctor(
    $input: CreateDoctorInput!
    $condition: ModelDoctorConditionInput
  ) {
    createDoctor(input: $input, condition: $condition) {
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
export const updateDoctor = /* GraphQL */ `
  mutation UpdateDoctor(
    $input: UpdateDoctorInput!
    $condition: ModelDoctorConditionInput
  ) {
    updateDoctor(input: $input, condition: $condition) {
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
export const deleteDoctor = /* GraphQL */ `
  mutation DeleteDoctor(
    $input: DeleteDoctorInput!
    $condition: ModelDoctorConditionInput
  ) {
    deleteDoctor(input: $input, condition: $condition) {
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
export const createProject = /* GraphQL */ `
  mutation CreateProject(
    $input: CreateProjectInput!
    $condition: ModelProjectConditionInput
  ) {
    createProject(input: $input, condition: $condition) {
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
export const updateProject = /* GraphQL */ `
  mutation UpdateProject(
    $input: UpdateProjectInput!
    $condition: ModelProjectConditionInput
  ) {
    updateProject(input: $input, condition: $condition) {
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
export const deleteProject = /* GraphQL */ `
  mutation DeleteProject(
    $input: DeleteProjectInput!
    $condition: ModelProjectConditionInput
  ) {
    deleteProject(input: $input, condition: $condition) {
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
export const createFollow = /* GraphQL */ `
  mutation CreateFollow(
    $input: CreateFollowInput!
    $condition: ModelFollowConditionInput
  ) {
    createFollow(input: $input, condition: $condition) {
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
export const updateFollow = /* GraphQL */ `
  mutation UpdateFollow(
    $input: UpdateFollowInput!
    $condition: ModelFollowConditionInput
  ) {
    updateFollow(input: $input, condition: $condition) {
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
export const deleteFollow = /* GraphQL */ `
  mutation DeleteFollow(
    $input: DeleteFollowInput!
    $condition: ModelFollowConditionInput
  ) {
    deleteFollow(input: $input, condition: $condition) {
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
export const createProjectLike = /* GraphQL */ `
  mutation CreateProjectLike(
    $input: CreateProjectLikeInput!
    $condition: ModelProjectLikeConditionInput
  ) {
    createProjectLike(input: $input, condition: $condition) {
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
export const updateProjectLike = /* GraphQL */ `
  mutation UpdateProjectLike(
    $input: UpdateProjectLikeInput!
    $condition: ModelProjectLikeConditionInput
  ) {
    updateProjectLike(input: $input, condition: $condition) {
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
export const deleteProjectLike = /* GraphQL */ `
  mutation DeleteProjectLike(
    $input: DeleteProjectLikeInput!
    $condition: ModelProjectLikeConditionInput
  ) {
    deleteProjectLike(input: $input, condition: $condition) {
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
export const createProjectComment = /* GraphQL */ `
  mutation CreateProjectComment(
    $input: CreateProjectCommentInput!
    $condition: ModelProjectCommentConditionInput
  ) {
    createProjectComment(input: $input, condition: $condition) {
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
export const updateProjectComment = /* GraphQL */ `
  mutation UpdateProjectComment(
    $input: UpdateProjectCommentInput!
    $condition: ModelProjectCommentConditionInput
  ) {
    updateProjectComment(input: $input, condition: $condition) {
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
export const deleteProjectComment = /* GraphQL */ `
  mutation DeleteProjectComment(
    $input: DeleteProjectCommentInput!
    $condition: ModelProjectCommentConditionInput
  ) {
    deleteProjectComment(input: $input, condition: $condition) {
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
export const createPatient = /* GraphQL */ `
  mutation CreatePatient(
    $input: CreatePatientInput!
    $condition: ModelPatientConditionInput
  ) {
    createPatient(input: $input, condition: $condition) {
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
export const updatePatient = /* GraphQL */ `
  mutation UpdatePatient(
    $input: UpdatePatientInput!
    $condition: ModelPatientConditionInput
  ) {
    updatePatient(input: $input, condition: $condition) {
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
export const deletePatient = /* GraphQL */ `
  mutation DeletePatient(
    $input: DeletePatientInput!
    $condition: ModelPatientConditionInput
  ) {
    deletePatient(input: $input, condition: $condition) {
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
export const createNewRequest = /* GraphQL */ `
  mutation CreateNewRequest(
    $input: CreateNewRequestInput!
    $condition: ModelNewRequestConditionInput
  ) {
    createNewRequest(input: $input, condition: $condition) {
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
export const updateNewRequest = /* GraphQL */ `
  mutation UpdateNewRequest(
    $input: UpdateNewRequestInput!
    $condition: ModelNewRequestConditionInput
  ) {
    updateNewRequest(input: $input, condition: $condition) {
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
export const deleteNewRequest = /* GraphQL */ `
  mutation DeleteNewRequest(
    $input: DeleteNewRequestInput!
    $condition: ModelNewRequestConditionInput
  ) {
    deleteNewRequest(input: $input, condition: $condition) {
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
export const createAcceptedRequest = /* GraphQL */ `
  mutation CreateAcceptedRequest(
    $input: CreateAcceptedRequestInput!
    $condition: ModelAcceptedRequestConditionInput
  ) {
    createAcceptedRequest(input: $input, condition: $condition) {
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
export const updateAcceptedRequest = /* GraphQL */ `
  mutation UpdateAcceptedRequest(
    $input: UpdateAcceptedRequestInput!
    $condition: ModelAcceptedRequestConditionInput
  ) {
    updateAcceptedRequest(input: $input, condition: $condition) {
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
export const deleteAcceptedRequest = /* GraphQL */ `
  mutation DeleteAcceptedRequest(
    $input: DeleteAcceptedRequestInput!
    $condition: ModelAcceptedRequestConditionInput
  ) {
    deleteAcceptedRequest(input: $input, condition: $condition) {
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
export const createDeclinedRequest = /* GraphQL */ `
  mutation CreateDeclinedRequest(
    $input: CreateDeclinedRequestInput!
    $condition: ModelDeclinedRequestConditionInput
  ) {
    createDeclinedRequest(input: $input, condition: $condition) {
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
export const updateDeclinedRequest = /* GraphQL */ `
  mutation UpdateDeclinedRequest(
    $input: UpdateDeclinedRequestInput!
    $condition: ModelDeclinedRequestConditionInput
  ) {
    updateDeclinedRequest(input: $input, condition: $condition) {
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
export const deleteDeclinedRequest = /* GraphQL */ `
  mutation DeleteDeclinedRequest(
    $input: DeleteDeclinedRequestInput!
    $condition: ModelDeclinedRequestConditionInput
  ) {
    deleteDeclinedRequest(input: $input, condition: $condition) {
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
export const createFinishedRequest = /* GraphQL */ `
  mutation CreateFinishedRequest(
    $input: CreateFinishedRequestInput!
    $condition: ModelFinishedRequestConditionInput
  ) {
    createFinishedRequest(input: $input, condition: $condition) {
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
export const updateFinishedRequest = /* GraphQL */ `
  mutation UpdateFinishedRequest(
    $input: UpdateFinishedRequestInput!
    $condition: ModelFinishedRequestConditionInput
  ) {
    updateFinishedRequest(input: $input, condition: $condition) {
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
export const deleteFinishedRequest = /* GraphQL */ `
  mutation DeleteFinishedRequest(
    $input: DeleteFinishedRequestInput!
    $condition: ModelFinishedRequestConditionInput
  ) {
    deleteFinishedRequest(input: $input, condition: $condition) {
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
export const createFollowup = /* GraphQL */ `
  mutation CreateFollowup(
    $input: CreateFollowupInput!
    $condition: ModelFollowupConditionInput
  ) {
    createFollowup(input: $input, condition: $condition) {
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
export const updateFollowup = /* GraphQL */ `
  mutation UpdateFollowup(
    $input: UpdateFollowupInput!
    $condition: ModelFollowupConditionInput
  ) {
    updateFollowup(input: $input, condition: $condition) {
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
export const deleteFollowup = /* GraphQL */ `
  mutation DeleteFollowup(
    $input: DeleteFollowupInput!
    $condition: ModelFollowupConditionInput
  ) {
    deleteFollowup(input: $input, condition: $condition) {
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
export const createClinicFeedback = /* GraphQL */ `
  mutation CreateClinicFeedback(
    $input: CreateClinicFeedbackInput!
    $condition: ModelClinicFeedbackConditionInput
  ) {
    createClinicFeedback(input: $input, condition: $condition) {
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
export const updateClinicFeedback = /* GraphQL */ `
  mutation UpdateClinicFeedback(
    $input: UpdateClinicFeedbackInput!
    $condition: ModelClinicFeedbackConditionInput
  ) {
    updateClinicFeedback(input: $input, condition: $condition) {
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
export const deleteClinicFeedback = /* GraphQL */ `
  mutation DeleteClinicFeedback(
    $input: DeleteClinicFeedbackInput!
    $condition: ModelClinicFeedbackConditionInput
  ) {
    deleteClinicFeedback(input: $input, condition: $condition) {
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
export const createFeedback = /* GraphQL */ `
  mutation CreateFeedback(
    $input: CreateFeedbackInput!
    $condition: ModelFeedbackConditionInput
  ) {
    createFeedback(input: $input, condition: $condition) {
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
export const updateFeedback = /* GraphQL */ `
  mutation UpdateFeedback(
    $input: UpdateFeedbackInput!
    $condition: ModelFeedbackConditionInput
  ) {
    updateFeedback(input: $input, condition: $condition) {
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
export const deleteFeedback = /* GraphQL */ `
  mutation DeleteFeedback(
    $input: DeleteFeedbackInput!
    $condition: ModelFeedbackConditionInput
  ) {
    deleteFeedback(input: $input, condition: $condition) {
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
export const createClinicNotification = /* GraphQL */ `
  mutation CreateClinicNotification(
    $input: CreateClinicNotificationInput!
    $condition: ModelClinicNotificationConditionInput
  ) {
    createClinicNotification(input: $input, condition: $condition) {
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
export const updateClinicNotification = /* GraphQL */ `
  mutation UpdateClinicNotification(
    $input: UpdateClinicNotificationInput!
    $condition: ModelClinicNotificationConditionInput
  ) {
    updateClinicNotification(input: $input, condition: $condition) {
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
export const deleteClinicNotification = /* GraphQL */ `
  mutation DeleteClinicNotification(
    $input: DeleteClinicNotificationInput!
    $condition: ModelClinicNotificationConditionInput
  ) {
    deleteClinicNotification(input: $input, condition: $condition) {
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
export const createClinicNotificationStatus = /* GraphQL */ `
  mutation CreateClinicNotificationStatus(
    $input: CreateClinicNotificationStatusInput!
    $condition: ModelClinicNotificationStatusConditionInput
  ) {
    createClinicNotificationStatus(input: $input, condition: $condition) {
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
export const updateClinicNotificationStatus = /* GraphQL */ `
  mutation UpdateClinicNotificationStatus(
    $input: UpdateClinicNotificationStatusInput!
    $condition: ModelClinicNotificationStatusConditionInput
  ) {
    updateClinicNotificationStatus(input: $input, condition: $condition) {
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
export const deleteClinicNotificationStatus = /* GraphQL */ `
  mutation DeleteClinicNotificationStatus(
    $input: DeleteClinicNotificationStatusInput!
    $condition: ModelClinicNotificationStatusConditionInput
  ) {
    deleteClinicNotificationStatus(input: $input, condition: $condition) {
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
export const createDoctorNotification = /* GraphQL */ `
  mutation CreateDoctorNotification(
    $input: CreateDoctorNotificationInput!
    $condition: ModelDoctorNotificationConditionInput
  ) {
    createDoctorNotification(input: $input, condition: $condition) {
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
export const updateDoctorNotification = /* GraphQL */ `
  mutation UpdateDoctorNotification(
    $input: UpdateDoctorNotificationInput!
    $condition: ModelDoctorNotificationConditionInput
  ) {
    updateDoctorNotification(input: $input, condition: $condition) {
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
export const deleteDoctorNotification = /* GraphQL */ `
  mutation DeleteDoctorNotification(
    $input: DeleteDoctorNotificationInput!
    $condition: ModelDoctorNotificationConditionInput
  ) {
    deleteDoctorNotification(input: $input, condition: $condition) {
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
export const createJob = /* GraphQL */ `
  mutation CreateJob(
    $input: CreateJobInput!
    $condition: ModelJobConditionInput
  ) {
    createJob(input: $input, condition: $condition) {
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
export const updateJob = /* GraphQL */ `
  mutation UpdateJob(
    $input: UpdateJobInput!
    $condition: ModelJobConditionInput
  ) {
    updateJob(input: $input, condition: $condition) {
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
export const deleteJob = /* GraphQL */ `
  mutation DeleteJob(
    $input: DeleteJobInput!
    $condition: ModelJobConditionInput
  ) {
    deleteJob(input: $input, condition: $condition) {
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
export const createJobApplication = /* GraphQL */ `
  mutation CreateJobApplication(
    $input: CreateJobApplicationInput!
    $condition: ModelJobApplicationConditionInput
  ) {
    createJobApplication(input: $input, condition: $condition) {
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
export const updateJobApplication = /* GraphQL */ `
  mutation UpdateJobApplication(
    $input: UpdateJobApplicationInput!
    $condition: ModelJobApplicationConditionInput
  ) {
    updateJobApplication(input: $input, condition: $condition) {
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
export const deleteJobApplication = /* GraphQL */ `
  mutation DeleteJobApplication(
    $input: DeleteJobApplicationInput!
    $condition: ModelJobApplicationConditionInput
  ) {
    deleteJobApplication(input: $input, condition: $condition) {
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
export const createAdmin = /* GraphQL */ `
  mutation CreateAdmin(
    $input: CreateAdminInput!
    $condition: ModelAdminConditionInput
  ) {
    createAdmin(input: $input, condition: $condition) {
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
export const updateAdmin = /* GraphQL */ `
  mutation UpdateAdmin(
    $input: UpdateAdminInput!
    $condition: ModelAdminConditionInput
  ) {
    updateAdmin(input: $input, condition: $condition) {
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
export const deleteAdmin = /* GraphQL */ `
  mutation DeleteAdmin(
    $input: DeleteAdminInput!
    $condition: ModelAdminConditionInput
  ) {
    deleteAdmin(input: $input, condition: $condition) {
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
export const createNotification = /* GraphQL */ `
  mutation CreateNotification(
    $input: CreateNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    createNotification(input: $input, condition: $condition) {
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
export const updateNotification = /* GraphQL */ `
  mutation UpdateNotification(
    $input: UpdateNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    updateNotification(input: $input, condition: $condition) {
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
export const deleteNotification = /* GraphQL */ `
  mutation DeleteNotification(
    $input: DeleteNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    deleteNotification(input: $input, condition: $condition) {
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
export const createNFSViewed = /* GraphQL */ `
  mutation CreateNFSViewed(
    $input: CreateNFSViewedInput!
    $condition: ModelNFSViewedConditionInput
  ) {
    createNFSViewed(input: $input, condition: $condition) {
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
export const updateNFSViewed = /* GraphQL */ `
  mutation UpdateNFSViewed(
    $input: UpdateNFSViewedInput!
    $condition: ModelNFSViewedConditionInput
  ) {
    updateNFSViewed(input: $input, condition: $condition) {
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
export const deleteNFSViewed = /* GraphQL */ `
  mutation DeleteNFSViewed(
    $input: DeleteNFSViewedInput!
    $condition: ModelNFSViewedConditionInput
  ) {
    deleteNFSViewed(input: $input, condition: $condition) {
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
export const createPayment = /* GraphQL */ `
  mutation CreatePayment(
    $input: CreatePaymentInput!
    $condition: ModelPaymentConditionInput
  ) {
    createPayment(input: $input, condition: $condition) {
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
export const updatePayment = /* GraphQL */ `
  mutation UpdatePayment(
    $input: UpdatePaymentInput!
    $condition: ModelPaymentConditionInput
  ) {
    updatePayment(input: $input, condition: $condition) {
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
export const deletePayment = /* GraphQL */ `
  mutation DeletePayment(
    $input: DeletePaymentInput!
    $condition: ModelPaymentConditionInput
  ) {
    deletePayment(input: $input, condition: $condition) {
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
export const createClinicPushToken = /* GraphQL */ `
  mutation CreateClinicPushToken(
    $input: CreateClinicPushTokenInput!
    $condition: ModelClinicPushTokenConditionInput
  ) {
    createClinicPushToken(input: $input, condition: $condition) {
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
export const updateClinicPushToken = /* GraphQL */ `
  mutation UpdateClinicPushToken(
    $input: UpdateClinicPushTokenInput!
    $condition: ModelClinicPushTokenConditionInput
  ) {
    updateClinicPushToken(input: $input, condition: $condition) {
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
export const deleteClinicPushToken = /* GraphQL */ `
  mutation DeleteClinicPushToken(
    $input: DeleteClinicPushTokenInput!
    $condition: ModelClinicPushTokenConditionInput
  ) {
    deleteClinicPushToken(input: $input, condition: $condition) {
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
export const createDoctorPushToken = /* GraphQL */ `
  mutation CreateDoctorPushToken(
    $input: CreateDoctorPushTokenInput!
    $condition: ModelDoctorPushTokenConditionInput
  ) {
    createDoctorPushToken(input: $input, condition: $condition) {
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
export const updateDoctorPushToken = /* GraphQL */ `
  mutation UpdateDoctorPushToken(
    $input: UpdateDoctorPushTokenInput!
    $condition: ModelDoctorPushTokenConditionInput
  ) {
    updateDoctorPushToken(input: $input, condition: $condition) {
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
export const deleteDoctorPushToken = /* GraphQL */ `
  mutation DeleteDoctorPushToken(
    $input: DeleteDoctorPushTokenInput!
    $condition: ModelDoctorPushTokenConditionInput
  ) {
    deleteDoctorPushToken(input: $input, condition: $condition) {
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
export const createWebPushSubscription = /* GraphQL */ `
  mutation CreateWebPushSubscription(
    $input: CreateWebPushSubscriptionInput!
    $condition: ModelWebPushSubscriptionConditionInput
  ) {
    createWebPushSubscription(input: $input, condition: $condition) {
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
export const updateWebPushSubscription = /* GraphQL */ `
  mutation UpdateWebPushSubscription(
    $input: UpdateWebPushSubscriptionInput!
    $condition: ModelWebPushSubscriptionConditionInput
  ) {
    updateWebPushSubscription(input: $input, condition: $condition) {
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
export const deleteWebPushSubscription = /* GraphQL */ `
  mutation DeleteWebPushSubscription(
    $input: DeleteWebPushSubscriptionInput!
    $condition: ModelWebPushSubscriptionConditionInput
  ) {
    deleteWebPushSubscription(input: $input, condition: $condition) {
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
export const createContactMessage = /* GraphQL */ `
  mutation CreateContactMessage(
    $input: CreateContactMessageInput!
    $condition: ModelContactMessageConditionInput
  ) {
    createContactMessage(input: $input, condition: $condition) {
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
export const updateContactMessage = /* GraphQL */ `
  mutation UpdateContactMessage(
    $input: UpdateContactMessageInput!
    $condition: ModelContactMessageConditionInput
  ) {
    updateContactMessage(input: $input, condition: $condition) {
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
export const deleteContactMessage = /* GraphQL */ `
  mutation DeleteContactMessage(
    $input: DeleteContactMessageInput!
    $condition: ModelContactMessageConditionInput
  ) {
    deleteContactMessage(input: $input, condition: $condition) {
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
export const createCancelledRequest = /* GraphQL */ `
  mutation CreateCancelledRequest(
    $input: CreateCancelledRequestInput!
    $condition: ModelCancelledRequestConditionInput
  ) {
    createCancelledRequest(input: $input, condition: $condition) {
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
export const updateCancelledRequest = /* GraphQL */ `
  mutation UpdateCancelledRequest(
    $input: UpdateCancelledRequestInput!
    $condition: ModelCancelledRequestConditionInput
  ) {
    updateCancelledRequest(input: $input, condition: $condition) {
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
export const deleteCancelledRequest = /* GraphQL */ `
  mutation DeleteCancelledRequest(
    $input: DeleteCancelledRequestInput!
    $condition: ModelCancelledRequestConditionInput
  ) {
    deleteCancelledRequest(input: $input, condition: $condition) {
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
export const createPatientConsent = /* GraphQL */ `
  mutation CreatePatientConsent(
    $input: CreatePatientConsentInput!
    $condition: ModelPatientConsentConditionInput
  ) {
    createPatientConsent(input: $input, condition: $condition) {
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
export const updatePatientConsent = /* GraphQL */ `
  mutation UpdatePatientConsent(
    $input: UpdatePatientConsentInput!
    $condition: ModelPatientConsentConditionInput
  ) {
    updatePatientConsent(input: $input, condition: $condition) {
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
export const deletePatientConsent = /* GraphQL */ `
  mutation DeletePatientConsent(
    $input: DeletePatientConsentInput!
    $condition: ModelPatientConsentConditionInput
  ) {
    deletePatientConsent(input: $input, condition: $condition) {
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
export const deleteClinicAccount = /* GraphQL */ `
  mutation DeleteClinicAccount($clinicId: ID!) {
    deleteClinicAccount(clinicId: $clinicId)
  }
`;
export const deleteDoctorAccount = /* GraphQL */ `
  mutation DeleteDoctorAccount($doctor_id: ID!) {
    deleteDoctorAccount(doctor_id: $doctor_id)
  }
`;
