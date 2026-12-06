import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {

    try {
        const refreshToken = request.cookies.get("refresh_token")?.value;

        if (refreshToken) {
            await sql`DELETE FROM refresh_tokens WHERE token_hash = ${refreshToken}`;
        }
        const response = NextResponse.json(
            { message: "Logged out successfully" },
            { status: 200 }
        );
        response.cookies.set("refresh_token", "", {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 0,
        });

        return response;
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })
    }
}