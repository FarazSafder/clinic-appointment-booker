import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createAppointment, getAppointmentDetails, getAppointments, getTimeSlots, updateAppointment, updateStatus } from "../services/appointments-service";
import { Appointment, AppointmentFormData, AppointmentQueryParams, AppointmentsResponse, TimeSlotsData, TimeSlotsResponse } from "../types/appointments-types";
import { AxiosError } from "axios";



export const useAppointments = (params: AppointmentQueryParams = { page: 1 }) => {
    return useQuery<AppointmentsResponse, AxiosError>({
        queryKey: ["appoint", params],
        queryFn: () => getAppointments(params),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
    })
}


export const useCreateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<Appointment, AxiosError<{ error: string }>, AppointmentFormData>({
        mutationFn: createAppointment,
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["appoint"] }),
            queryClient.invalidateQueries({ queryKey: ["doctime"] }),
        ]),
    })
}

export const useUserDetail = (id: string) => {
    return useQuery<Appointment, AxiosError>({
        queryKey: ['patientdetil', id],
        queryFn: () => getAppointmentDetails(id!),
        refetchOnWindowFocus: false,
        enabled: id !== null
    })
}


export const useUpdateStatus = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateStatus,
        onSuccess: (_data, { id }) => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["appoint"] }),
            queryClient.invalidateQueries({ queryKey: ["patientdetil", id] }),
            queryClient.invalidateQueries({ queryKey: ["doctime"] })
        ]),
    })
}

export const useUpdateAppointment = () => {
    const queryClient = useQueryClient();
    return useMutation<Appointment, AxiosError<{ error?: string; message?: string }>, { id: string; data: Partial<AppointmentFormData> }>({
        mutationFn: updateAppointment,
        onSuccess: (_data, { id }) => Promise.all([
            queryClient.invalidateQueries({ queryKey: ["appoint"] }),
            queryClient.invalidateQueries({ queryKey: ["patientdetil", id] }),
            queryClient.invalidateQueries({ queryKey: ["doctime"] })
        ]),
    });
};


export const useGetAppointmentsTime = ({ doctor_id, doc, date, appointment_id }: TimeSlotsData) => {
    const doctorKey = doctor_id ?? doc;
    return useQuery<TimeSlotsResponse, AxiosError>({
        queryKey: ["doctime", doctorKey, date, appointment_id ?? null],
        queryFn: () => getTimeSlots({ doctor_id, doc, date, appointment_id }),
        refetchOnWindowFocus: false,
        enabled: Boolean(doctorKey && date)
    })
}


