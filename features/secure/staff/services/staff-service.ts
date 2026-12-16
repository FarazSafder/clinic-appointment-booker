import { apiClient } from "@/shared/lib/api-client"
import { StaffDetailResponse, StaffMember, StaffPayload, StaffQueryParams, StaffResponse, UpdateStaffPayload } from "../types/staff-types"

export const getstaff = async (params: StaffQueryParams = { page: 1 }) => {
    const cleanedParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== "" && v !== "All"),
    );
    const res = await apiClient.get<StaffResponse>('/staff', { params: cleanedParams })
    return res.data
}

export const getstaffById = async (id: string | number) => {
    const res = await apiClient.get<StaffDetailResponse>(`/staff/${id}`)
    return res.data
}

export const addstaff = async (payload: StaffPayload) => {
    const res = await apiClient.post('/staff', payload)

    return res.data
}

export const updatestaff = async ({ id, payload }: { id: number; payload: UpdateStaffPayload }) => {
    const res = await apiClient.patch<StaffMember>(`/staff/${id}`, payload)

    return res.data
}

export const deletestaff = async ({ id }: { id: number }) => {

    const res = await apiClient.delete(`/staff/${id}`)

    return res.data
}