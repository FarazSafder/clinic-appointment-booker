import { apiClient } from "@/shared/lib/api-client"
import { LoginFormTypes, LoginResponse } from "../types/auth-types";



export const Login = async (data: LoginFormTypes) => {

    const res = await apiClient.post<LoginResponse>("/auth", data)

    return res.data;
}

export const verifyToken = async (token: string): Promise<{ valid: boolean }> => {
    const res = await apiClient.post<{ valid: boolean }>("/auth/verify", { token })
    return res.data
}