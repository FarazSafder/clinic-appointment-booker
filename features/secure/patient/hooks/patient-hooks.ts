import { AxiosError } from 'axios';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createpatient, getpatients, updatepatient } from "../services/patient-services"
import { Patient, PatientPayload, PatientQueryParams, PatientResponse, UpdatePatientPayload } from '../types/patient-types';

export const useGetPatient = (params: PatientQueryParams = { page: 1 }) => {

    return useQuery<PatientResponse, AxiosError>({
        queryKey: ["patient", params],
        queryFn: () => getpatients(params),
        refetchOnWindowFocus: false,
        retry: false,
        staleTime: 3600,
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