/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const onCreateClinicDocument = /* GraphQL */ `
  subscription OnCreateClinicDocument(
    $filter: ModelSubscriptionClinicDocumentFilterInput
  ) {
    onCreateClinicDocument(filter: $filter) {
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
export const onUpdateClinicDocument = /* GraphQL */ `
  subscription OnUpdateClinicDocument(
    $filter: ModelSubscriptionClinicDocumentFilterInput
  ) {
    onUpdateClinicDocument(filter: $filter) {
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
export const onDeleteClinicDocument = /* GraphQL */ `
  subscription OnDeleteClinicDocument(
    $filter: ModelSubscriptionClinicDocumentFilterInput
  ) {
    onDeleteClinicDocument(filter: $filter) {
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
export const onCreateClinic = /* GraphQL */ `
  subscription OnCreateClinic($filter: ModelSubscriptionClinicFilterInput) {
    onCreateClinic(filter: $filter) {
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
export const onUpdateClinic = /* GraphQL */ `
  subscription OnUpdateClinic($filter: ModelSubscriptionClinicFilterInput) {
    onUpdateClinic(filter: $filter) {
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
export const onDeleteClinic = /* GraphQL */ `
  subscription OnDeleteClinic($filter: ModelSubscriptionClinicFilterInput) {
    onDeleteClinic(filter: $filter) {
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
export const onCreateSoftwareFeedback = /* GraphQL */ `
  subscription OnCreateSoftwareFeedback(
    $filter: ModelSubscriptionSoftwareFeedbackFilterInput
  ) {
    onCreateSoftwareFeedback(filter: $filter) {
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
export const onUpdateSoftwareFeedback = /* GraphQL */ `
  subscription OnUpdateSoftwareFeedback(
    $filter: ModelSubscriptionSoftwareFeedbackFilterInput
  ) {
    onUpdateSoftwareFeedback(filter: $filter) {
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
export const onDeleteSoftwareFeedback = /* GraphQL */ `
  subscription OnDeleteSoftwareFeedback(
    $filter: ModelSubscriptionSoftwareFeedbackFilterInput
  ) {
    onDeleteSoftwareFeedback(filter: $filter) {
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
export const onCreateTermsCondition = /* GraphQL */ `
  subscription OnCreateTermsCondition(
    $filter: ModelSubscriptionTermsConditionFilterInput
  ) {
    onCreateTermsCondition(filter: $filter) {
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
export const onUpdateTermsCondition = /* GraphQL */ `
  subscription OnUpdateTermsCondition(
    $filter: ModelSubscriptionTermsConditionFilterInput
  ) {
    onUpdateTermsCondition(filter: $filter) {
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
export const onDeleteTermsCondition = /* GraphQL */ `
  subscription OnDeleteTermsCondition(
    $filter: ModelSubscriptionTermsConditionFilterInput
  ) {
    onDeleteTermsCondition(filter: $filter) {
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
export const onCreateDoctor = /* GraphQL */ `
  subscription OnCreateDoctor($filter: ModelSubscriptionDoctorFilterInput) {
    onCreateDoctor(filter: $filter) {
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
export const onUpdateDoctor = /* GraphQL */ `
  subscription OnUpdateDoctor($filter: ModelSubscriptionDoctorFilterInput) {
    onUpdateDoctor(filter: $filter) {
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
export const onDeleteDoctor = /* GraphQL */ `
  subscription OnDeleteDoctor($filter: ModelSubscriptionDoctorFilterInput) {
    onDeleteDoctor(filter: $filter) {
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
export const onCreateProject = /* GraphQL */ `
  subscription OnCreateProject($filter: ModelSubscriptionProjectFilterInput) {
    onCreateProject(filter: $filter) {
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
export const onUpdateProject = /* GraphQL */ `
  subscription OnUpdateProject($filter: ModelSubscriptionProjectFilterInput) {
    onUpdateProject(filter: $filter) {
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
export const onDeleteProject = /* GraphQL */ `
  subscription OnDeleteProject($filter: ModelSubscriptionProjectFilterInput) {
    onDeleteProject(filter: $filter) {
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
export const onCreateFollow = /* GraphQL */ `
  subscription OnCreateFollow($filter: ModelSubscriptionFollowFilterInput) {
    onCreateFollow(filter: $filter) {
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
export const onUpdateFollow = /* GraphQL */ `
  subscription OnUpdateFollow($filter: ModelSubscriptionFollowFilterInput) {
    onUpdateFollow(filter: $filter) {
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
export const onDeleteFollow = /* GraphQL */ `
  subscription OnDeleteFollow($filter: ModelSubscriptionFollowFilterInput) {
    onDeleteFollow(filter: $filter) {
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
export const onCreateProjectLike = /* GraphQL */ `
  subscription OnCreateProjectLike(
    $filter: ModelSubscriptionProjectLikeFilterInput
    $user_id: String
  ) {
    onCreateProjectLike(filter: $filter, user_id: $user_id) {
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
export const onUpdateProjectLike = /* GraphQL */ `
  subscription OnUpdateProjectLike(
    $filter: ModelSubscriptionProjectLikeFilterInput
    $user_id: String
  ) {
    onUpdateProjectLike(filter: $filter, user_id: $user_id) {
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
export const onDeleteProjectLike = /* GraphQL */ `
  subscription OnDeleteProjectLike(
    $filter: ModelSubscriptionProjectLikeFilterInput
    $user_id: String
  ) {
    onDeleteProjectLike(filter: $filter, user_id: $user_id) {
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
export const onCreateProjectComment = /* GraphQL */ `
  subscription OnCreateProjectComment(
    $filter: ModelSubscriptionProjectCommentFilterInput
    $user_id: String
  ) {
    onCreateProjectComment(filter: $filter, user_id: $user_id) {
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
export const onUpdateProjectComment = /* GraphQL */ `
  subscription OnUpdateProjectComment(
    $filter: ModelSubscriptionProjectCommentFilterInput
    $user_id: String
  ) {
    onUpdateProjectComment(filter: $filter, user_id: $user_id) {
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
export const onDeleteProjectComment = /* GraphQL */ `
  subscription OnDeleteProjectComment(
    $filter: ModelSubscriptionProjectCommentFilterInput
    $user_id: String
  ) {
    onDeleteProjectComment(filter: $filter, user_id: $user_id) {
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
export const onCreatePatient = /* GraphQL */ `
  subscription OnCreatePatient($filter: ModelSubscriptionPatientFilterInput) {
    onCreatePatient(filter: $filter) {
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
export const onUpdatePatient = /* GraphQL */ `
  subscription OnUpdatePatient($filter: ModelSubscriptionPatientFilterInput) {
    onUpdatePatient(filter: $filter) {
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
export const onDeletePatient = /* GraphQL */ `
  subscription OnDeletePatient($filter: ModelSubscriptionPatientFilterInput) {
    onDeletePatient(filter: $filter) {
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
export const onCreateNewRequest = /* GraphQL */ `
  subscription OnCreateNewRequest(
    $filter: ModelSubscriptionNewRequestFilterInput
  ) {
    onCreateNewRequest(filter: $filter) {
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
export const onUpdateNewRequest = /* GraphQL */ `
  subscription OnUpdateNewRequest(
    $filter: ModelSubscriptionNewRequestFilterInput
  ) {
    onUpdateNewRequest(filter: $filter) {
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
export const onDeleteNewRequest = /* GraphQL */ `
  subscription OnDeleteNewRequest(
    $filter: ModelSubscriptionNewRequestFilterInput
  ) {
    onDeleteNewRequest(filter: $filter) {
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
export const onCreateAcceptedRequest = /* GraphQL */ `
  subscription OnCreateAcceptedRequest(
    $filter: ModelSubscriptionAcceptedRequestFilterInput
  ) {
    onCreateAcceptedRequest(filter: $filter) {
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
export const onUpdateAcceptedRequest = /* GraphQL */ `
  subscription OnUpdateAcceptedRequest(
    $filter: ModelSubscriptionAcceptedRequestFilterInput
  ) {
    onUpdateAcceptedRequest(filter: $filter) {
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
export const onDeleteAcceptedRequest = /* GraphQL */ `
  subscription OnDeleteAcceptedRequest(
    $filter: ModelSubscriptionAcceptedRequestFilterInput
  ) {
    onDeleteAcceptedRequest(filter: $filter) {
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
export const onCreateDeclinedRequest = /* GraphQL */ `
  subscription OnCreateDeclinedRequest(
    $filter: ModelSubscriptionDeclinedRequestFilterInput
  ) {
    onCreateDeclinedRequest(filter: $filter) {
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
export const onUpdateDeclinedRequest = /* GraphQL */ `
  subscription OnUpdateDeclinedRequest(
    $filter: ModelSubscriptionDeclinedRequestFilterInput
  ) {
    onUpdateDeclinedRequest(filter: $filter) {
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
export const onDeleteDeclinedRequest = /* GraphQL */ `
  subscription OnDeleteDeclinedRequest(
    $filter: ModelSubscriptionDeclinedRequestFilterInput
  ) {
    onDeleteDeclinedRequest(filter: $filter) {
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
export const onCreateFinishedRequest = /* GraphQL */ `
  subscription OnCreateFinishedRequest(
    $filter: ModelSubscriptionFinishedRequestFilterInput
  ) {
    onCreateFinishedRequest(filter: $filter) {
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
export const onUpdateFinishedRequest = /* GraphQL */ `
  subscription OnUpdateFinishedRequest(
    $filter: ModelSubscriptionFinishedRequestFilterInput
  ) {
    onUpdateFinishedRequest(filter: $filter) {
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
export const onDeleteFinishedRequest = /* GraphQL */ `
  subscription OnDeleteFinishedRequest(
    $filter: ModelSubscriptionFinishedRequestFilterInput
  ) {
    onDeleteFinishedRequest(filter: $filter) {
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
export const onCreateFollowup = /* GraphQL */ `
  subscription OnCreateFollowup($filter: ModelSubscriptionFollowupFilterInput) {
    onCreateFollowup(filter: $filter) {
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
export const onUpdateFollowup = /* GraphQL */ `
  subscription OnUpdateFollowup($filter: ModelSubscriptionFollowupFilterInput) {
    onUpdateFollowup(filter: $filter) {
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
export const onDeleteFollowup = /* GraphQL */ `
  subscription OnDeleteFollowup($filter: ModelSubscriptionFollowupFilterInput) {
    onDeleteFollowup(filter: $filter) {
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
export const onCreateClinicFeedback = /* GraphQL */ `
  subscription OnCreateClinicFeedback(
    $filter: ModelSubscriptionClinicFeedbackFilterInput
  ) {
    onCreateClinicFeedback(filter: $filter) {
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
export const onUpdateClinicFeedback = /* GraphQL */ `
  subscription OnUpdateClinicFeedback(
    $filter: ModelSubscriptionClinicFeedbackFilterInput
  ) {
    onUpdateClinicFeedback(filter: $filter) {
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
export const onDeleteClinicFeedback = /* GraphQL */ `
  subscription OnDeleteClinicFeedback(
    $filter: ModelSubscriptionClinicFeedbackFilterInput
  ) {
    onDeleteClinicFeedback(filter: $filter) {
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
export const onCreateFeedback = /* GraphQL */ `
  subscription OnCreateFeedback($filter: ModelSubscriptionFeedbackFilterInput) {
    onCreateFeedback(filter: $filter) {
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
export const onUpdateFeedback = /* GraphQL */ `
  subscription OnUpdateFeedback($filter: ModelSubscriptionFeedbackFilterInput) {
    onUpdateFeedback(filter: $filter) {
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
export const onDeleteFeedback = /* GraphQL */ `
  subscription OnDeleteFeedback($filter: ModelSubscriptionFeedbackFilterInput) {
    onDeleteFeedback(filter: $filter) {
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
export const onCreateClinicNotification = /* GraphQL */ `
  subscription OnCreateClinicNotification(
    $filter: ModelSubscriptionClinicNotificationFilterInput
  ) {
    onCreateClinicNotification(filter: $filter) {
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
export const onUpdateClinicNotification = /* GraphQL */ `
  subscription OnUpdateClinicNotification(
    $filter: ModelSubscriptionClinicNotificationFilterInput
  ) {
    onUpdateClinicNotification(filter: $filter) {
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
export const onDeleteClinicNotification = /* GraphQL */ `
  subscription OnDeleteClinicNotification(
    $filter: ModelSubscriptionClinicNotificationFilterInput
  ) {
    onDeleteClinicNotification(filter: $filter) {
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
export const onCreateClinicNotificationStatus = /* GraphQL */ `
  subscription OnCreateClinicNotificationStatus(
    $filter: ModelSubscriptionClinicNotificationStatusFilterInput
  ) {
    onCreateClinicNotificationStatus(filter: $filter) {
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
export const onUpdateClinicNotificationStatus = /* GraphQL */ `
  subscription OnUpdateClinicNotificationStatus(
    $filter: ModelSubscriptionClinicNotificationStatusFilterInput
  ) {
    onUpdateClinicNotificationStatus(filter: $filter) {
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
export const onDeleteClinicNotificationStatus = /* GraphQL */ `
  subscription OnDeleteClinicNotificationStatus(
    $filter: ModelSubscriptionClinicNotificationStatusFilterInput
  ) {
    onDeleteClinicNotificationStatus(filter: $filter) {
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
export const onCreateDoctorNotification = /* GraphQL */ `
  subscription OnCreateDoctorNotification(
    $filter: ModelSubscriptionDoctorNotificationFilterInput
  ) {
    onCreateDoctorNotification(filter: $filter) {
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
export const onUpdateDoctorNotification = /* GraphQL */ `
  subscription OnUpdateDoctorNotification(
    $filter: ModelSubscriptionDoctorNotificationFilterInput
  ) {
    onUpdateDoctorNotification(filter: $filter) {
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
export const onDeleteDoctorNotification = /* GraphQL */ `
  subscription OnDeleteDoctorNotification(
    $filter: ModelSubscriptionDoctorNotificationFilterInput
  ) {
    onDeleteDoctorNotification(filter: $filter) {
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
export const onCreateJob = /* GraphQL */ `
  subscription OnCreateJob($filter: ModelSubscriptionJobFilterInput) {
    onCreateJob(filter: $filter) {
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
export const onUpdateJob = /* GraphQL */ `
  subscription OnUpdateJob($filter: ModelSubscriptionJobFilterInput) {
    onUpdateJob(filter: $filter) {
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
export const onDeleteJob = /* GraphQL */ `
  subscription OnDeleteJob($filter: ModelSubscriptionJobFilterInput) {
    onDeleteJob(filter: $filter) {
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
export const onCreateJobApplication = /* GraphQL */ `
  subscription OnCreateJobApplication(
    $filter: ModelSubscriptionJobApplicationFilterInput
  ) {
    onCreateJobApplication(filter: $filter) {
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
export const onUpdateJobApplication = /* GraphQL */ `
  subscription OnUpdateJobApplication(
    $filter: ModelSubscriptionJobApplicationFilterInput
  ) {
    onUpdateJobApplication(filter: $filter) {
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
export const onDeleteJobApplication = /* GraphQL */ `
  subscription OnDeleteJobApplication(
    $filter: ModelSubscriptionJobApplicationFilterInput
  ) {
    onDeleteJobApplication(filter: $filter) {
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
export const onCreateAdmin = /* GraphQL */ `
  subscription OnCreateAdmin($filter: ModelSubscriptionAdminFilterInput) {
    onCreateAdmin(filter: $filter) {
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
export const onUpdateAdmin = /* GraphQL */ `
  subscription OnUpdateAdmin($filter: ModelSubscriptionAdminFilterInput) {
    onUpdateAdmin(filter: $filter) {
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
export const onDeleteAdmin = /* GraphQL */ `
  subscription OnDeleteAdmin($filter: ModelSubscriptionAdminFilterInput) {
    onDeleteAdmin(filter: $filter) {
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
export const onCreateNotification = /* GraphQL */ `
  subscription OnCreateNotification(
    $filter: ModelSubscriptionNotificationFilterInput
  ) {
    onCreateNotification(filter: $filter) {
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
export const onUpdateNotification = /* GraphQL */ `
  subscription OnUpdateNotification(
    $filter: ModelSubscriptionNotificationFilterInput
  ) {
    onUpdateNotification(filter: $filter) {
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
export const onDeleteNotification = /* GraphQL */ `
  subscription OnDeleteNotification(
    $filter: ModelSubscriptionNotificationFilterInput
  ) {
    onDeleteNotification(filter: $filter) {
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
export const onCreateNFSViewed = /* GraphQL */ `
  subscription OnCreateNFSViewed(
    $filter: ModelSubscriptionNFSViewedFilterInput
  ) {
    onCreateNFSViewed(filter: $filter) {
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
export const onUpdateNFSViewed = /* GraphQL */ `
  subscription OnUpdateNFSViewed(
    $filter: ModelSubscriptionNFSViewedFilterInput
  ) {
    onUpdateNFSViewed(filter: $filter) {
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
export const onDeleteNFSViewed = /* GraphQL */ `
  subscription OnDeleteNFSViewed(
    $filter: ModelSubscriptionNFSViewedFilterInput
  ) {
    onDeleteNFSViewed(filter: $filter) {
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
export const onCreatePayment = /* GraphQL */ `
  subscription OnCreatePayment($filter: ModelSubscriptionPaymentFilterInput) {
    onCreatePayment(filter: $filter) {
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
export const onUpdatePayment = /* GraphQL */ `
  subscription OnUpdatePayment($filter: ModelSubscriptionPaymentFilterInput) {
    onUpdatePayment(filter: $filter) {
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
export const onDeletePayment = /* GraphQL */ `
  subscription OnDeletePayment($filter: ModelSubscriptionPaymentFilterInput) {
    onDeletePayment(filter: $filter) {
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
export const onCreateClinicPushToken = /* GraphQL */ `
  subscription OnCreateClinicPushToken(
    $filter: ModelSubscriptionClinicPushTokenFilterInput
  ) {
    onCreateClinicPushToken(filter: $filter) {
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
export const onUpdateClinicPushToken = /* GraphQL */ `
  subscription OnUpdateClinicPushToken(
    $filter: ModelSubscriptionClinicPushTokenFilterInput
  ) {
    onUpdateClinicPushToken(filter: $filter) {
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
export const onDeleteClinicPushToken = /* GraphQL */ `
  subscription OnDeleteClinicPushToken(
    $filter: ModelSubscriptionClinicPushTokenFilterInput
  ) {
    onDeleteClinicPushToken(filter: $filter) {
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
export const onCreateDoctorPushToken = /* GraphQL */ `
  subscription OnCreateDoctorPushToken(
    $filter: ModelSubscriptionDoctorPushTokenFilterInput
  ) {
    onCreateDoctorPushToken(filter: $filter) {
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
export const onUpdateDoctorPushToken = /* GraphQL */ `
  subscription OnUpdateDoctorPushToken(
    $filter: ModelSubscriptionDoctorPushTokenFilterInput
  ) {
    onUpdateDoctorPushToken(filter: $filter) {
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
export const onDeleteDoctorPushToken = /* GraphQL */ `
  subscription OnDeleteDoctorPushToken(
    $filter: ModelSubscriptionDoctorPushTokenFilterInput
  ) {
    onDeleteDoctorPushToken(filter: $filter) {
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
export const onCreateWebPushSubscription = /* GraphQL */ `
  subscription OnCreateWebPushSubscription(
    $filter: ModelSubscriptionWebPushSubscriptionFilterInput
  ) {
    onCreateWebPushSubscription(filter: $filter) {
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
export const onUpdateWebPushSubscription = /* GraphQL */ `
  subscription OnUpdateWebPushSubscription(
    $filter: ModelSubscriptionWebPushSubscriptionFilterInput
  ) {
    onUpdateWebPushSubscription(filter: $filter) {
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
export const onDeleteWebPushSubscription = /* GraphQL */ `
  subscription OnDeleteWebPushSubscription(
    $filter: ModelSubscriptionWebPushSubscriptionFilterInput
  ) {
    onDeleteWebPushSubscription(filter: $filter) {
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
export const onCreateContactMessage = /* GraphQL */ `
  subscription OnCreateContactMessage(
    $filter: ModelSubscriptionContactMessageFilterInput
  ) {
    onCreateContactMessage(filter: $filter) {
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
export const onUpdateContactMessage = /* GraphQL */ `
  subscription OnUpdateContactMessage(
    $filter: ModelSubscriptionContactMessageFilterInput
  ) {
    onUpdateContactMessage(filter: $filter) {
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
export const onDeleteContactMessage = /* GraphQL */ `
  subscription OnDeleteContactMessage(
    $filter: ModelSubscriptionContactMessageFilterInput
  ) {
    onDeleteContactMessage(filter: $filter) {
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
export const onCreateCancelledRequest = /* GraphQL */ `
  subscription OnCreateCancelledRequest(
    $filter: ModelSubscriptionCancelledRequestFilterInput
  ) {
    onCreateCancelledRequest(filter: $filter) {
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
export const onUpdateCancelledRequest = /* GraphQL */ `
  subscription OnUpdateCancelledRequest(
    $filter: ModelSubscriptionCancelledRequestFilterInput
  ) {
    onUpdateCancelledRequest(filter: $filter) {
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
export const onDeleteCancelledRequest = /* GraphQL */ `
  subscription OnDeleteCancelledRequest(
    $filter: ModelSubscriptionCancelledRequestFilterInput
  ) {
    onDeleteCancelledRequest(filter: $filter) {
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
export const onCreatePatientConsent = /* GraphQL */ `
  subscription OnCreatePatientConsent(
    $filter: ModelSubscriptionPatientConsentFilterInput
  ) {
    onCreatePatientConsent(filter: $filter) {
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
export const onUpdatePatientConsent = /* GraphQL */ `
  subscription OnUpdatePatientConsent(
    $filter: ModelSubscriptionPatientConsentFilterInput
  ) {
    onUpdatePatientConsent(filter: $filter) {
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
export const onDeletePatientConsent = /* GraphQL */ `
  subscription OnDeletePatientConsent(
    $filter: ModelSubscriptionPatientConsentFilterInput
  ) {
    onDeletePatientConsent(filter: $filter) {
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
