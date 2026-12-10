import { jwtVerify } from "jose";
import { NextRequest, NextResponse } from "next/server";

const publicApis = ["/api/auth", "/api/auth/refresh", "/api/staff"];
const publicWebpages = ["/"];

const secret = new TextEncoder().encode(
    process.env.JWT_SECRET
);

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const isPublicApi = publicApis.some((api) => pathname.startsWith(api));
    if (isPublicApi) {
        return NextResponse.next();
    }

    const authHeader = request.headers.get("authorization");
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const token = request.cookies.get("access_token")?.value || bearerToken;

    let isValidUser = false;
    if (token) {
        try {
            await jwtVerify(token, secret);
            isValidUser = true;
        } catch {
            isValidUser = false;
        }
    }

    // if (isValidUser && publicWebpages.includes(pathname)) {
    //     return NextResponse.redirect(new URL("/appointments", request.url));
    // }

    if (!isValidUser && !publicWebpages.includes(pathname)) {
        if (pathname.startsWith("/api")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/api/:path*"],
};