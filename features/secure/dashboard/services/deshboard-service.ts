import { apiClient } from "@/shared/lib/api-client"


export const logout = async () => {
    const res = await apiClient.post('/auth/logout')
    return res.data
}