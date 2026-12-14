// @ts-check
import { initSchema } from '@aws-amplify/datastore';
import { schema } from './schema';



const { Clinic, Doctor, Patient, NewRequest, AcceptedRequest, DeclinedRequest, FinishedRequest, Followup, ClinicFeedback, Feedback, ClinicNotification, ClinicNotificationStatus, DoctorNotification, Job, MasterLogin, Notification, NFSViewed, Payment, ClinicPushToken, DoctorPushToken } = initSchema(schema);

export {
  Clinic,
  Doctor,
  Patient,
  NewRequest,
  AcceptedRequest,
  DeclinedRequest,
  FinishedRequest,
  Followup,
  ClinicFeedback,
  Feedback,
  ClinicNotification,
  ClinicNotificationStatus,
  DoctorNotification,
  Job,
  MasterLogin,
  Notification,
  NFSViewed,
  Payment,
  ClinicPushToken,
  DoctorPushToken
};