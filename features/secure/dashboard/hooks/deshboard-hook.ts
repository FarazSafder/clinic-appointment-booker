import { useMutation } from "@tanstack/react-query"
import { logout } from "../services/deshboard-service"


export const useLogout = () => {
    return useMutation({
        mutationFn: logout
    })
}