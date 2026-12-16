export type Status = "All" | "Booked" | "Completed" | "Cancelled";

export interface StatusFilterProps {
    value: Status;
    onChange: (value: Status) => void;
    // data: Appointment[]
}

export interface DateFilterProps {
    date: Date | undefined;
    setDateAction: (value: Date | undefined) => void
}

export type AppointmentStatus = Exclude<Status, "All">;

export interface Appointment {
    id: string;
    status: AppointmentStatus;
    date: string;
    doctor: string;
    doctor_id?: number;
    duration: number;
    patient_id?: number;
    patient_name: string;
    patient_phone: string;
    start_time: string;
    reason?: string | null;
    age?: number
}

export type AppointmentFormData = Omit<Appointment, "id" | "status">;


export interface AppointmentsResponse {
    data: Array<Appointment>
    pagination: {
        totalrecords: number
        totalpages: number
        currentpage: number
        nextpage: number
        prevpage: number
        limit: number
    }
}

export interface PatientDetailsProps {
    id: string | null;
    onClose: () => void;
};


export interface TimeSlotsData {
    doctor_id?: number;
    doc?: string;
    date: string | undefined;
    appointment_id?: string | number;
}

export interface TimeSlotsResponse {
    available_slots: Array<string>
}

export interface AppointmentQueryParams {
    page?: number;
    limit?: number;
    status?: string;
    doctor?: string;
    date?: string;
    search?: string;
}