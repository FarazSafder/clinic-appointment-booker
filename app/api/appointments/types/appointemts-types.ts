export type Status = "Booked" | "Completed" | "Cancelled";

export interface AppointmentPayload {
    status: Status;
    date: string;
    doctor: string;
    duration: number;
    patient_name: string;
    patient_phone: string;
    start_time: string;
}