import { AxiosError } from 'axios';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createpatient, deletepatient, getpatientById, getpatients, updatepatient } from "../services/patient-services"
import { Patient, PatientDetailResponse, PatientPayload, PatientQueryParams, PatientResponse, UpdatePatientPayload } from '../types/patient-types';

export const useGetPatient = (params: PatientQueryParams = { page: 1 }) => {

    return useQuery<PatientResponse, AxiosError>({
        queryKey: ["patient", params],
        queryFn: () => getpatients(params),
        refetchOnWindowFocus: false,
        retry: false,
        staleTime: 3600,
        placeholderData: keepPreviousData
    })
}

export const useGetPatientById = (id: string | number | null) => {
    return useQuery<PatientDetailResponse, AxiosError<{ error: string }>>({
        queryKey: ["patient", String(id)],
        queryFn: () => getpatientById(id!),
        enabled: Boolean(id),
        refetchOnWindowFocus: false,
        retry: false,
    })
}


export const useCreatePatient = () => {
    const queryClient = useQueryClient()

    return useMutation<PatientResponse, AxiosError<{ error: string }>, PatientPayload>({
        mutationFn: createpatient,
        retry: false,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patient"] })
    })
}

export const useUpdatePatient = () => {
    const queryClient = useQueryClient()

    return useMutation<
        Patient,
        AxiosError<{ error: string }>,
        { id: number; payload: UpdatePatientPayload }
    >({
        mutationFn: updatepatient,
        retry: false,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patient"] })
    })
}

export const useDeletePatient = () => {
    const queryClient = useQueryClient();

    return useMutation<{ message: string; id: number }, AxiosError<{ error: string }>, { id: number }>({
        mutationFn: deletepatient,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patient"] }),
    })
}