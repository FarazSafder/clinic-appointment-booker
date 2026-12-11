import { AxiosError } from 'axios';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createpatient, getpatients } from "../services/patient-services"
import { PatientPayload, PatientQueryParams, PatientResponse } from '../types/patient-types';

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

    return useMutation<PatientResponse, AxiosError, PatientPayload>({
        mutationFn: createpatient,
        retry: false,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["patient"] })
    })
}