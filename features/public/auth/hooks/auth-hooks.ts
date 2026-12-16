import { Login, verifyToken } from "../services/auth-services";
import { useMutation } from "@tanstack/react-query";
import { LoginFormTypes, LoginResponse } from "../types/auth-types";
import { AxiosError } from "axios";


export function useLogin() {
    return useMutation<LoginResponse, AxiosError, LoginFormTypes>({
        mutationFn: Login,
        retry: false
    })
}

export function useVerifyCurrentUser() {
    return useMutation({
        mutationFn: verifyToken,
        retry: false
    })
}