import { sql } from "@/shared/lib/db";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import { access_token, refresh_token } from "@/shared/lib/JWT";

const userloginSchame = z.object({
    email: z.email({ message: "Enter the vaild email" }).min(1, { message: "Email is required" }).toLowerCase(),
    password: z.string({ message: "Password is required." }).min(6, { message: "Password must be at least 6 characters long." }),
})

interface finduserSchama {
    id: number;
    full_name: string;
    email: string;
    phone: string;
    role: string;
    is_active: boolean
    last_login_at: Date | null
    password_hash: string
    created_at: Date
    updated_at: Date
    deleted_at: Date
    version_id: number
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const logindetails = userloginSchame.safeParse(body)

        if (!logindetails.success) {
            return NextResponse.json({ error: "Validation failed", details: logindetails.error.flatten().fieldErrors }, { status: 400 })
        }

        const [finduser] = (await sql`SELECT * from staff WHERE email=${logindetails.data.email} AND deleted_at IS NULL`) as finduserSchama[]

        if (!finduser) {
            return NextResponse.json({ error: "Email or password not correct" }, { status: 401 })
        }

        const checkpassword = await bcrypt.compare(logindetails.data.password, finduser.password_hash)

        if (!checkpassword) {
            return NextResponse.json({ error: "Email or password not correct" }, { status: 401 })
        }

        if (!finduser.is_active) {
            return NextResponse.json({ error: "Your account has been deactivated. Please contact an administrator." }, { status: 403 });
        }

        const { password_hash, created_at, updated_at, deleted_at, version_id, ...userWithoutPassword } = finduser

        const token = await access_token(userWithoutPassword)

        const refresh = await refresh_token(userWithoutPassword)

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        const db = await sql`INSERT INTO refresh_tokens (staff_id, token_hash, expires_at) VALUES (${finduser.id}, ${refresh}, ${expiresAt})`;

        const response = NextResponse.json(
            { message: "Login successful", user: { ...userWithoutPassword, access_token: token } },
            { status: 200 }
        )

        response.cookies.set("refresh_token", refresh, {
            httpOnly: true,
            sameSite: "lax",
            secure: true,
            path: "/",
            maxAge: 60 * 60 * 24 * (Number(process.env.JWT_REFRESH_EXPIRY?.slice(0, -1)) || 7),
        });

        return response

    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })
    }
}