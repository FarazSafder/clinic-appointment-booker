import { SignJWT } from "jose";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);
const expiry = process.env.JWT_EXPIRY ?? "15m";
const algo = process.env.JWT_ALG ?? "HS256";

const refresh_secret = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET);
const refresh_expiry = process.env.JWT_REFRESH_EXPIRY ?? "7d";
const refresh_algo = process.env.JWT_REFRESH_ALG ?? "HS256";

interface User {
    id: number;
    full_name: string;
    email: string;
    phone: string;
    role: string;
    is_active: boolean
    last_login_at: Date | null
}

export const access_token = (user: User) => {
    return new SignJWT({ ...user }).setProtectedHeader({ alg: algo }).setIssuedAt().setExpirationTime(expiry).sign(secret)
}

export const refresh_token = (user: User) => {
    return new SignJWT({ ...user }).setProtectedHeader({ alg: refresh_algo }).setIssuedAt().setExpirationTime(refresh_expiry).sign(refresh_secret)
}