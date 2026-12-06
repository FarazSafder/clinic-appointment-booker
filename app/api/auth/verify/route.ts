import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

export async function POST(request: NextRequest) {
    try {
        const authHeader = request.headers.get("authorization");
        const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

        let bodyToken: string | null = null;
        try {
            const body = await request.json();
            if (typeof body?.token === "string") {
                bodyToken = body.token;
            }
        } catch {
            // body may be empty if token is sent via Authorization header
        }

        const token = bodyToken || bearerToken;

        if (!token) {
            return NextResponse.json({ valid: false }, { status: 200 });
        }

        await jwtVerify(token, secret);
        return NextResponse.json({ valid: true }, { status: 200 });
    } catch {
        return NextResponse.json({ valid: false }, { status: 200 });
    }
}
