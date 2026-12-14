import { UUID } from "crypto"

export type Gender = "Male" | "Female" | "Other";

export interface Patient {
    id: number
    mrn: string
    fhir_id: UUID
    active: boolean
    first_name: string
    middle_name?: string | null
    last_name: string
    birth_date: string | Date
    gender: Gender
    phone: string
    email: string
    address_line: string
    city: string
    state: string
    postal_code: string
    country: string
    marital_status?: string | null
    deceased: boolean
    deceased_datetime?: Date | string | undefined
    created_at: string
    updated_at: string

}


export interface PatientPagination {
    totalrecords: number;
    totalpages: number;
    currentpage: number;
    nextpage: number;
    prevpage: number;
    limit: number;
}

export interface PatientResponse {
    data: Patient[]
    pagination: PatientPagination
}


export interface PatientQueryParams {
    page?: number
    limit?: number
    search?: string
    gender?: string
}


export type PatientPayload = Omit<Patient, "id" | "mrn" | "fhir_id" | "created_at" | "updated_at" | "active">

export interface UpdatePatientPayload {
    first_name: string
    middle_name?: string | null
    last_name: string
    dob: string
    gender: Gender
    phone: string
    email: string
    address_line: string
    city: string
    state: string
    postal_code: string
    country: string
    marital_status?: string | null
    deceased: boolean
    deceasedDateTime?: string | null
}

export interface PatientAppointmentSummary {
    id: string
    status: "Booked" | "Completed" | "Cancelled"
    reason?: string | null
    duration: number
    date: string
    start_time: string
    doctor: string
}

export interface PatientDetailResponse extends Patient {
    appointments: PatientAppointmentSummary[]
}