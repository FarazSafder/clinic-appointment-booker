import { apiClient } from "@/shared/lib/api-client"
import { Appointment, AppointmentFormData, AppointmentQueryParams, AppointmentsResponse, AppointmentStatus, TimeSlotsData, TimeSlotsResponse } from "../types/appointments-types"



export const getAppointments = async (params: AppointmentQueryParams = { page: 1 }): Promise<AppointmentsResponse> => {

    const cleanedParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== "" && v !== "All"),
    );

    const res = await apiClient.get('/appointments', { params: cleanedParams })

    return res.data
}

export const createAppointment = async (data: AppointmentFormData): Promise<Appointment> => {
    const res = await apiClient.post('/appointments', data)

    return res.data
}

export const getAppointmentDetails = async (id: string): Promise<Appointment> => {
    const res = await apiClient.get(`/appointments/${id}`)

    return res.data
}

export const updateStatus = async ({ id, status }: { id: string, status: AppointmentStatus }) => {
    const res = await apiClient.patch(`/appointments/${id}`, { status })

    return res.data
}

export const updateAppointment = async ({ id, data }: { id: string, data: Partial<AppointmentFormData> }): Promise<Appointment> => {
    const res = await apiClient.patch(`/appointments/${id}`, data)

    return res.data
}

export const getTimeSlots = async ({ doctor_id, doc, date, appointment_id }: TimeSlotsData): Promise<TimeSlotsResponse> => {
    const res = await apiClient.get('/appointments/available-slots', {
        params: {
            doctor_id: doctor_id ?? doc,
            date,
            ...(appointment_id != null ? { appointment_id } : {}),
        },
    });

    return res.data;
};