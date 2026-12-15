import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { addstaff, deletestaff, getstaff, getstaffById, updatestaff } from "../services/staff-service"
import { StaffDetailResponse, StaffMember, StaffPayload, StaffQueryParams, StaffResponse, UpdateStaffPayload } from "../types/staff-types"
import { AxiosError } from "axios"


export const useGetStaff = (params: StaffQueryParams = { page: 1 }) => {
    return useQuery({
        queryKey: ["staff", params],
        queryFn: () => getstaff(params),
        staleTime: 3600,
        refetchOnWindowFocus: false,
        placeholderData: keepPreviousData,
    })
}

export const useGetStaffById = (id: string | number | null) => {
    return useQuery<StaffDetailResponse, AxiosError<{ error: string }>>({
        queryKey: ["staff", String(id)],
        queryFn: () => getstaffById(id!),
        enabled: Boolean(id),
        refetchOnWindowFocus: false,
        retry: false,
    })
}

export const useAddStaff = () => {
    const queryClient = useQueryClient();
    return useMutation<StaffResponse, AxiosError<{ error: string }>, StaffPayload>({
        mutationFn: addstaff,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
    })
}

export const useUpdateStaff = () => {
    const queryClient = useQueryClient();
    return useMutation<StaffMember, AxiosError<{ error: string }>, { id: number; payload: UpdateStaffPayload }>({
        mutationFn: updatestaff,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
    })
}

export const useDeleteStaff = () => {
    const queryClient = useQueryClient();

    return useMutation<{ message: string; id: number }, AxiosError<{ error: string }>, { id: number }>({
        mutationFn: deletestaff,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
    })
}