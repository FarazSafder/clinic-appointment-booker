import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import bcrypt from "bcryptjs"



export async function GET(request: NextRequest) {


}

const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const userSchema = z.object({
    full_name: req("User name is required").regex(/^[a-zA-Z '-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes"),
    email: z.email({ message: "Enter the vaild email" }).min(1, { message: "Email is required" }),
    phone: req("Phone number is required").regex(/^(?=.{10,13}$)\+?\d+$/, "Phone number must be 10–13 characters (digits and optional leading '+')"),
    is_active: z.boolean().default(true),
    role: z.any().default("Admin"), // temporary
    password: z.string({ message: "Password is required." }).min(6, { message: "Password must be at least 6 characters long." }),
    confirmPassword: z.string({ message: "Password is required." }).min(6, { message: "Password must be at least 6 characters long." })
}).refine((val) => val.password === val.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
    try {

        const body = await request.json()

        const user = userSchema.safeParse(body)

        if (!user.success) {
            return NextResponse.json({ error: "Validation failed", deatils: user.error.flatten().fieldErrors }, { status: 400 })
        }

        const hashedPassword = await bcrypt.hash(user.data.password, 12)
        const [sql_user] = await sql`INSERT INTO staff values(DEFAULT,${user.data.full_name},${user.data.email},${user.data.phone},${hashedPassword},${user.data.role},${user.data.is_active}) RETURNING id, full_name, email, phone, role, is_active`

        if (sql_user) {
            return NextResponse.json({ message: "User created", user: sql_user }, { status: 201 })
        }

    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })
    }
}