import { useMutation } from "@tanstack/react-query"
import { logout } from "../services/deshboard-service"


export const uselogout = () => {
    return useMutation({
        mutationFn: logout
    })
}