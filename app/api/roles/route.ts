import { sql } from "@/shared/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
    try {
        const roles = await sql`SELECT id, name FROM roles ORDER BY id ASC`;
        return NextResponse.json({ data: roles }, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
        return NextResponse.json({ error: "Failed to fetch roles" }, { status: 500 });
    }
}
