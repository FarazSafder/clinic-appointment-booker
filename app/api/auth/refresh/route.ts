import { sql } from "@/shared/lib/db";
import { access_token, refresh_token } from "@/shared/lib/JWT";
import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const refreshSecret = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET);

function clearRefreshAndRespond(message: string, status = 401) {
    const response = NextResponse.json({ error: message }, { status });
    response.cookies.set("refresh_token", "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    return response;
}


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
    token_id: string
}

export async function POST(request: NextRequest) {
    try {
        const refreshToken = request.cookies.get("refresh_token")?.value;

        if (!refreshToken) {
            return NextResponse.json({ error: "Refresh token missing" }, { status: 401 });
        }

        try {
            await jwtVerify(refreshToken, refreshSecret);
        } catch {
            return clearRefreshAndRespond("Invalid or expired refresh token");
        }

        const [record] = (await sql`SELECT rt.id AS token_id, s.* FROM refresh_tokens rt JOIN staff s ON s.id = rt.staff_id WHERE rt.token_hash = ${refreshToken} AND rt.expires_at > NOW()`) as finduserSchama[];

        if (!record) {
            return clearRefreshAndRespond("Refresh token revoked or expired");
        }

        if (!record.is_active) {
            await sql`DELETE FROM refresh_tokens WHERE staff_id = ${record.id}`;
            return clearRefreshAndRespond("Your account has been deactivated.");
        }

        const { token_id, password_hash, created_at, updated_at, ...userWithoutPassword } = record;

        const newAccessToken = await access_token(userWithoutPassword);
        const newRefreshToken = await refresh_token(userWithoutPassword);

        const days = Number(process.env.JWT_REFRESH_EXPIRY?.slice(0, -1)) || 7;
        const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

        await sql.transaction([
            sql`DELETE FROM refresh_tokens WHERE id = ${token_id}`,
            sql`INSERT INTO refresh_tokens (staff_id, token_hash, expires_at) VALUES (${record.id}, ${newRefreshToken}, ${expiresAt})`,
        ]);

        const response = NextResponse.json(
            {
                access_token: newAccessToken,
                user: { ...userWithoutPassword, access_token: newAccessToken },
            },
            { status: 200 }
        );

        response.cookies.set("refresh_token", newRefreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * days,
        });

        return response;
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
        return NextResponse.json({ error: "Failed to refresh token" }, { status: 500 });
    }
}
