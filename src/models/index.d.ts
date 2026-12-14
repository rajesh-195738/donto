import { ModelInit, MutableModel, __modelMeta__, ManagedIdentifier } from "@aws-amplify/datastore";
// @ts-ignore
import { LazyLoading, LazyLoadingDisabled, AsyncCollection } from "@aws-amplify/datastore";





type EagerClinic = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Clinic, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly clinic_name: string;
  readonly admin_name: string;
  readonly email: string;
  readonly password: string;
  readonly phone_number?: string | null;
  readonly geo_location?: string | null;
  readonly created_at?: string | null;
  readonly feedbacks?: (ClinicFeedback | null)[] | null;
  readonly requests?: (NewRequest | null)[] | null;
  readonly notifications?: (ClinicNotification | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyClinic = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Clinic, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly clinic_name: string;
  readonly admin_name: string;
  readonly email: string;
  readonly password: string;
  readonly phone_number?: string | null;
  readonly geo_location?: string | null;
  readonly created_at?: string | null;
  readonly feedbacks: AsyncCollection<ClinicFeedback>;
  readonly requests: AsyncCollection<NewRequest>;
  readonly notifications: AsyncCollection<ClinicNotification>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Clinic = LazyLoading extends LazyLoadingDisabled ? EagerClinic : LazyClinic

export declare const Clinic: (new (init: ModelInit<Clinic>) => Clinic) & {
  copyOf(source: Clinic, mutator: (draft: MutableModel<Clinic>) => MutableModel<Clinic> | void): Clinic;
}

type EagerDoctor = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Doctor, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly dr_name: string;
  readonly gender: string;
  readonly email: string;
  readonly password: string;
  readonly whatsapp_phone?: string | null;
  readonly certificate?: string | null;
  readonly geo_location?: string | null;
  readonly created_at?: string | null;
  readonly role?: string | null;
  readonly medical_id?: string | null;
  readonly specialty?: string | null;
  readonly experience?: number | null;
  readonly photo?: string | null;
  readonly status?: string | null;
  readonly uniqueid?: string | null;
  readonly feedbacks?: (Feedback | null)[] | null;
  readonly requests?: (NewRequest | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyDoctor = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Doctor, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly dr_name: string;
  readonly gender: string;
  readonly email: string;
  readonly password: string;
  readonly whatsapp_phone?: string | null;
  readonly certificate?: string | null;
  readonly geo_location?: string | null;
  readonly created_at?: string | null;
  readonly role?: string | null;
  readonly medical_id?: string | null;
  readonly specialty?: string | null;
  readonly experience?: number | null;
  readonly photo?: string | null;
  readonly status?: string | null;
  readonly uniqueid?: string | null;
  readonly feedbacks: AsyncCollection<Feedback>;
  readonly requests: AsyncCollection<NewRequest>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Doctor = LazyLoading extends LazyLoadingDisabled ? EagerDoctor : LazyDoctor

export declare const Doctor: (new (init: ModelInit<Doctor>) => Doctor) & {
  copyOf(source: Doctor, mutator: (draft: MutableModel<Doctor>) => MutableModel<Doctor> | void): Doctor;
}

type EagerPatient = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Patient, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly patient_no: string;
  readonly patient_name: string;
  readonly gender: string;
  readonly age: number;
  readonly contact_number?: string | null;
  readonly address?: string | null;
  readonly medical_history?: string | null;
  readonly created_at?: string | null;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyPatient = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Patient, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly patient_no: string;
  readonly patient_name: string;
  readonly gender: string;
  readonly age: number;
  readonly contact_number?: string | null;
  readonly address?: string | null;
  readonly medical_history?: string | null;
  readonly created_at?: string | null;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Patient = LazyLoading extends LazyLoadingDisabled ? EagerPatient : LazyPatient

export declare const Patient: (new (init: ModelInit<Patient>) => Patient) & {
  copyOf(source: Patient, mutator: (draft: MutableModel<Patient>) => MutableModel<Patient> | void): Patient;
}

type EagerNewRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<NewRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_no: string;
  readonly doctor_id?: string | null;
  readonly request_no: string;
  readonly patient_name: string;
  readonly specialist_in: string;
  readonly procedure_plan: string;
  readonly additional_procedure: string;
  readonly equipment: string;
  readonly medical_history?: string | null;
  readonly created_by: string;
  readonly request_date_time: string;
  readonly request_status: boolean;
  readonly gps_location?: string | null;
  readonly appointment_date_time?: string | null;
  readonly doctor_name?: string | null;
  readonly private_request?: boolean | null;
  readonly accepted?: (AcceptedRequest | null)[] | null;
  readonly declined?: (DeclinedRequest | null)[] | null;
  readonly finished?: (FinishedRequest | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyNewRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<NewRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_no: string;
  readonly doctor_id?: string | null;
  readonly request_no: string;
  readonly patient_name: string;
  readonly specialist_in: string;
  readonly procedure_plan: string;
  readonly additional_procedure: string;
  readonly equipment: string;
  readonly medical_history?: string | null;
  readonly created_by: string;
  readonly request_date_time: string;
  readonly request_status: boolean;
  readonly gps_location?: string | null;
  readonly appointment_date_time?: string | null;
  readonly doctor_name?: string | null;
  readonly private_request?: boolean | null;
  readonly accepted: AsyncCollection<AcceptedRequest>;
  readonly declined: AsyncCollection<DeclinedRequest>;
  readonly finished: AsyncCollection<FinishedRequest>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type NewRequest = LazyLoading extends LazyLoadingDisabled ? EagerNewRequest : LazyNewRequest

export declare const NewRequest: (new (init: ModelInit<NewRequest>) => NewRequest) & {
  copyOf(source: NewRequest, mutator: (draft: MutableModel<NewRequest>) => MutableModel<NewRequest> | void): NewRequest;
}

type EagerAcceptedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<AcceptedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly accepted_no: string;
  readonly doctor_no: string;
  readonly accepted_date_time: string;
  readonly accepted_status: boolean;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyAcceptedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<AcceptedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly accepted_no: string;
  readonly doctor_no: string;
  readonly accepted_date_time: string;
  readonly accepted_status: boolean;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type AcceptedRequest = LazyLoading extends LazyLoadingDisabled ? EagerAcceptedRequest : LazyAcceptedRequest

export declare const AcceptedRequest: (new (init: ModelInit<AcceptedRequest>) => AcceptedRequest) & {
  copyOf(source: AcceptedRequest, mutator: (draft: MutableModel<AcceptedRequest>) => MutableModel<AcceptedRequest> | void): AcceptedRequest;
}

type EagerDeclinedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DeclinedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly declined_no: string;
  readonly doctor_no: string;
  readonly declined_date_time: string;
  readonly declined_status: boolean;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyDeclinedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DeclinedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly declined_no: string;
  readonly doctor_no: string;
  readonly declined_date_time: string;
  readonly declined_status: boolean;
  readonly clinic_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type DeclinedRequest = LazyLoading extends LazyLoadingDisabled ? EagerDeclinedRequest : LazyDeclinedRequest

export declare const DeclinedRequest: (new (init: ModelInit<DeclinedRequest>) => DeclinedRequest) & {
  copyOf(source: DeclinedRequest, mutator: (draft: MutableModel<DeclinedRequest>) => MutableModel<DeclinedRequest> | void): DeclinedRequest;
}

type EagerFinishedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<FinishedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly finished_no: string;
  readonly accepted_no: string;
  readonly finished_date_time: string;
  readonly finished_status: boolean;
  readonly clinic_no: string;
  readonly doctor_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyFinishedRequest = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<FinishedRequest, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly request_no: string;
  readonly finished_no: string;
  readonly accepted_no: string;
  readonly finished_date_time: string;
  readonly finished_status: boolean;
  readonly clinic_no: string;
  readonly doctor_no: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type FinishedRequest = LazyLoading extends LazyLoadingDisabled ? EagerFinishedRequest : LazyFinishedRequest

export declare const FinishedRequest: (new (init: ModelInit<FinishedRequest>) => FinishedRequest) & {
  copyOf(source: FinishedRequest, mutator: (draft: MutableModel<FinishedRequest>) => MutableModel<FinishedRequest> | void): FinishedRequest;
}

type EagerFollowup = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Followup, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly follow_no?: string | null;
  readonly request_no?: string | null;
  readonly accepted_no?: string | null;
  readonly clinic_no?: string | null;
  readonly doctor_no?: string | null;
  readonly followup_appointment_date_time?: string | null;
  readonly followup_date_time?: string | null;
  readonly followup_status?: boolean | null;
  readonly review?: string | null;
  readonly review_date_time?: string | null;
  readonly followups_clinic_status?: boolean | null;
  readonly followups_doctor_status?: boolean | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyFollowup = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Followup, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly follow_no?: string | null;
  readonly request_no?: string | null;
  readonly accepted_no?: string | null;
  readonly clinic_no?: string | null;
  readonly doctor_no?: string | null;
  readonly followup_appointment_date_time?: string | null;
  readonly followup_date_time?: string | null;
  readonly followup_status?: boolean | null;
  readonly review?: string | null;
  readonly review_date_time?: string | null;
  readonly followups_clinic_status?: boolean | null;
  readonly followups_doctor_status?: boolean | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Followup = LazyLoading extends LazyLoadingDisabled ? EagerFollowup : LazyFollowup

export declare const Followup: (new (init: ModelInit<Followup>) => Followup) & {
  copyOf(source: Followup, mutator: (draft: MutableModel<Followup>) => MutableModel<Followup> | void): Followup;
}

type EagerClinicFeedback = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicFeedback, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_no: string;
  readonly request_no: string;
  readonly rating: number;
  readonly feedback_date?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyClinicFeedback = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicFeedback, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_no: string;
  readonly request_no: string;
  readonly rating: number;
  readonly feedback_date?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type ClinicFeedback = LazyLoading extends LazyLoadingDisabled ? EagerClinicFeedback : LazyClinicFeedback

export declare const ClinicFeedback: (new (init: ModelInit<ClinicFeedback>) => ClinicFeedback) & {
  copyOf(source: ClinicFeedback, mutator: (draft: MutableModel<ClinicFeedback>) => MutableModel<ClinicFeedback> | void): ClinicFeedback;
}

type EagerFeedback = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Feedback, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_no: string;
  readonly request_no: string;
  readonly rating: number;
  readonly feedback_date?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyFeedback = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Feedback, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_no: string;
  readonly request_no: string;
  readonly rating: number;
  readonly feedback_date?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Feedback = LazyLoading extends LazyLoadingDisabled ? EagerFeedback : LazyFeedback

export declare const Feedback: (new (init: ModelInit<Feedback>) => Feedback) & {
  copyOf(source: Feedback, mutator: (draft: MutableModel<Feedback>) => MutableModel<Feedback> | void): Feedback;
}

type EagerClinicNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicNotification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly message: string;
  readonly created_at?: string | null;
  readonly statuses?: (ClinicNotificationStatus | null)[] | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyClinicNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicNotification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly message: string;
  readonly created_at?: string | null;
  readonly statuses: AsyncCollection<ClinicNotificationStatus>;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type ClinicNotification = LazyLoading extends LazyLoadingDisabled ? EagerClinicNotification : LazyClinicNotification

export declare const ClinicNotification: (new (init: ModelInit<ClinicNotification>) => ClinicNotification) & {
  copyOf(source: ClinicNotification, mutator: (draft: MutableModel<ClinicNotification>) => MutableModel<ClinicNotification> | void): ClinicNotification;
}

type EagerClinicNotificationStatus = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicNotificationStatus, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly notification_id?: string | null;
  readonly expo_token: string;
  readonly is_read?: boolean | null;
  readonly read_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyClinicNotificationStatus = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicNotificationStatus, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly notification_id?: string | null;
  readonly expo_token: string;
  readonly is_read?: boolean | null;
  readonly read_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type ClinicNotificationStatus = LazyLoading extends LazyLoadingDisabled ? EagerClinicNotificationStatus : LazyClinicNotificationStatus

export declare const ClinicNotificationStatus: (new (init: ModelInit<ClinicNotificationStatus>) => ClinicNotificationStatus) & {
  copyOf(source: ClinicNotificationStatus, mutator: (draft: MutableModel<ClinicNotificationStatus>) => MutableModel<ClinicNotificationStatus> | void): ClinicNotificationStatus;
}

type EagerDoctorNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DoctorNotification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly message: string;
  readonly created_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyDoctorNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DoctorNotification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly message: string;
  readonly created_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type DoctorNotification = LazyLoading extends LazyLoadingDisabled ? EagerDoctorNotification : LazyDoctorNotification

export declare const DoctorNotification: (new (init: ModelInit<DoctorNotification>) => DoctorNotification) & {
  copyOf(source: DoctorNotification, mutator: (draft: MutableModel<DoctorNotification>) => MutableModel<DoctorNotification> | void): DoctorNotification;
}

type EagerJob = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Job, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly type: string;
  readonly experience: string;
  readonly salary?: string | null;
  readonly clinic_id: string;
  readonly posted_by: string;
  readonly poster_type: string;
  readonly created_at?: string | null;
  readonly education?: string | null;
  readonly specialist?: string | null;
  readonly internship_duration?: string | null;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyJob = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Job, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly location: string;
  readonly type: string;
  readonly experience: string;
  readonly salary?: string | null;
  readonly clinic_id: string;
  readonly posted_by: string;
  readonly poster_type: string;
  readonly created_at?: string | null;
  readonly education?: string | null;
  readonly specialist?: string | null;
  readonly internship_duration?: string | null;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Job = LazyLoading extends LazyLoadingDisabled ? EagerJob : LazyJob

export declare const Job: (new (init: ModelInit<Job>) => Job) & {
  copyOf(source: Job, mutator: (draft: MutableModel<Job>) => MutableModel<Job> | void): Job;
}

type EagerMasterLogin = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<MasterLogin, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly firstname: string;
  readonly username: string;
  readonly password: string;
  readonly workasign: string;
  readonly create_time?: string | null;
  readonly custom_id: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyMasterLogin = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<MasterLogin, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly firstname: string;
  readonly username: string;
  readonly password: string;
  readonly workasign: string;
  readonly create_time?: string | null;
  readonly custom_id: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type MasterLogin = LazyLoading extends LazyLoadingDisabled ? EagerMasterLogin : LazyMasterLogin

export declare const MasterLogin: (new (init: ModelInit<MasterLogin>) => MasterLogin) & {
  copyOf(source: MasterLogin, mutator: (draft: MutableModel<MasterLogin>) => MutableModel<MasterLogin> | void): MasterLogin;
}

type EagerNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Notification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly nfs_no: string;
  readonly nfs_msg: string;
  readonly nfs_date_time?: string | null;
  readonly nfs_status: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyNotification = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Notification, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly nfs_no: string;
  readonly nfs_msg: string;
  readonly nfs_date_time?: string | null;
  readonly nfs_status: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Notification = LazyLoading extends LazyLoadingDisabled ? EagerNotification : LazyNotification

export declare const Notification: (new (init: ModelInit<Notification>) => Notification) & {
  copyOf(source: Notification, mutator: (draft: MutableModel<Notification>) => MutableModel<Notification> | void): Notification;
}

type EagerNFSViewed = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<NFSViewed, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly viewed_nfs_no: string;
  readonly nfs_no?: string | null;
  readonly doctor_no: string;
  readonly viewed_date_time?: string | null;
  readonly viewed_status: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyNFSViewed = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<NFSViewed, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly viewed_nfs_no: string;
  readonly nfs_no?: string | null;
  readonly doctor_no: string;
  readonly viewed_date_time?: string | null;
  readonly viewed_status: string;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type NFSViewed = LazyLoading extends LazyLoadingDisabled ? EagerNFSViewed : LazyNFSViewed

export declare const NFSViewed: (new (init: ModelInit<NFSViewed>) => NFSViewed) & {
  copyOf(source: NFSViewed, mutator: (draft: MutableModel<NFSViewed>) => MutableModel<NFSViewed> | void): NFSViewed;
}

type EagerPayment = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Payment, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly payment_no: string;
  readonly request_no: string;
  readonly patient_no: string;
  readonly clinic_no: string;
  readonly payment_amount: number;
  readonly payment_method?: string | null;
  readonly payment_status?: string | null;
  readonly payment_date?: string | null;
  readonly additional_info?: string | null;
  readonly doctor_no?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyPayment = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Payment, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly payment_no: string;
  readonly request_no: string;
  readonly patient_no: string;
  readonly clinic_no: string;
  readonly payment_amount: number;
  readonly payment_method?: string | null;
  readonly payment_status?: string | null;
  readonly payment_date?: string | null;
  readonly additional_info?: string | null;
  readonly doctor_no?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type Payment = LazyLoading extends LazyLoadingDisabled ? EagerPayment : LazyPayment

export declare const Payment: (new (init: ModelInit<Payment>) => Payment) & {
  copyOf(source: Payment, mutator: (draft: MutableModel<Payment>) => MutableModel<Payment> | void): Payment;
}

type EagerClinicPushToken = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicPushToken, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly expo_token: string;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyClinicPushToken = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<ClinicPushToken, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly clinic_id: string;
  readonly expo_token: string;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type ClinicPushToken = LazyLoading extends LazyLoadingDisabled ? EagerClinicPushToken : LazyClinicPushToken

export declare const ClinicPushToken: (new (init: ModelInit<ClinicPushToken>) => ClinicPushToken) & {
  copyOf(source: ClinicPushToken, mutator: (draft: MutableModel<ClinicPushToken>) => MutableModel<ClinicPushToken> | void): ClinicPushToken;
}

type EagerDoctorPushToken = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DoctorPushToken, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly expo_token: string;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

type LazyDoctorPushToken = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<DoctorPushToken, 'id'>;
    readOnlyFields: 'createdAt' | 'updatedAt';
  };
  readonly id: string;
  readonly doctor_id: string;
  readonly expo_token: string;
  readonly updated_at?: string | null;
  readonly createdAt?: string | null;
  readonly updatedAt?: string | null;
}

export declare type DoctorPushToken = LazyLoading extends LazyLoadingDisabled ? EagerDoctorPushToken : LazyDoctorPushToken

export declare const DoctorPushToken: (new (init: ModelInit<DoctorPushToken>) => DoctorPushToken) & {
  copyOf(source: DoctorPushToken, mutator: (draft: MutableModel<DoctorPushToken>) => MutableModel<DoctorPushToken> | void): DoctorPushToken;
}