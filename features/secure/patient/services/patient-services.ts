import { apiClient } from "@/shared/lib/api-client"
import { Patient, PatientPayload, PatientQueryParams, UpdatePatientPayload } from "../types/patient-types";




export const getpatients = async (params: PatientQueryParams = { page: 1 }) => {
    const cleanedParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== "" && v !== "All"),
    );
    const res = await apiClient.get('/patient', { params: cleanedParams })

    return res.data
}


export const createpatient = async (payload: PatientPayload) => {
    const res = await apiClient.post('/patient', payload)

    return res.data
}

export const updatepatient = async ({ id, payload }: { id: number; payload: UpdatePatientPayload }) => {
    const res = await apiClient.patch<Patient>(`/patient/${id}`, payload)

    return res.data
}