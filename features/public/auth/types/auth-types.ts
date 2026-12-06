
export interface LoginFormTypes {
    email: string
    password: string
}


export interface User {
    id: number
    full_name: string
    email: string
    phone: string
    role: string
    is_active: boolean
    last_login_at: Date
    access_token: string
}

export interface LoginResponse {
    message: string
    user: User
}

// export interface verifyTokenType {

// }

