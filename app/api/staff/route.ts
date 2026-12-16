import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Math.max(1, Number(searchParams.get('page')) || 1);
        const rawLimit = parseInt(searchParams.get('limit') || '10', 10) || 10;
        const limit = Math.min(Math.max(rawLimit, 1), 100);

        const search = searchParams.get('search')?.trim()
        const role = searchParams.get('role')?.trim()
        const isActiveParam = searchParams.get('is_active')?.trim().toLowerCase()

        const conditions: string[] = ['s.deleted_at IS NULL']
        const values: unknown[] = []

        if (isActiveParam === 'false') {
            conditions.push('s.is_active = false')
        } else if (isActiveParam !== 'all') {
            conditions.push('s.is_active = true')
        }

        if (search) {
            values.push(`%${search}%`)
            conditions.push(
                `(CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) ILIKE $${values.length} OR s.email ILIKE $${values.length} OR s.phone ILIKE $${values.length})`
            )
        }

        if (role && role !== 'All') {
            values.push(role)
            conditions.push(
                `EXISTS (SELECT 1 FROM staff_roles sr2 JOIN roles r2 ON r2.id = sr2.role_id WHERE sr2.staff_id = s.id AND r2.name = $${values.length})`
            )
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''
        const offset = (page - 1) * limit;

        const [staff, [{ total }]] = await sql.transaction([
            sql.query(
                `SELECT
                    s.id,
                    s.first_name,
                    s.middle_name,
                    s.last_name,
                    s.email,
                    s.phone,
                    s.is_active,
                    s.last_login_at,
                    s.created_at,
                    s.updated_at,
                    COALESCE(ARRAY_AGG(r.name ORDER BY r.id) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
                 FROM staff s
                 LEFT JOIN staff_roles sr ON sr.staff_id = s.id
                 LEFT JOIN roles r ON r.id = sr.role_id
                 ${whereClause}
                 GROUP BY s.id
                 ORDER BY s.id DESC
                 LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
                [...values, limit, offset]
            ),
            sql.query(
                `SELECT COUNT(*)::int AS total FROM staff s ${whereClause}`,
                values
            ),
        ])

        const totalpages = Math.ceil(total / limit)
        const currentpage = page
        const nextpage = page < totalpages ? page + 1 : totalpages
        const prevpage = page > 1 ? page - 1 : 1


        return NextResponse.json({ data: staff, pagination: { totalrecords: total, totalpages, currentpage, nextpage, prevpage, limit } }, { status: 200 })

    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })
    }
}

const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const nameRegex = /^[a-zA-Z '-]+$/;

const userSchema = z.object({
    first_name: req("First name is required").regex(nameRegex, "First name can only contain letters, spaces, hyphens, and apostrophes"),
    middle_name: z
        .string()
        .trim()
        .refine((val) => val === "" || nameRegex.test(val), "Middle name can only contain letters, spaces, hyphens, and apostrophes")
        .optional()
        .nullable(),
    last_name: req("Last name is required").regex(nameRegex, "Last name can only contain letters, spaces, hyphens, and apostrophes"),
    email: z.email({ message: "Enter a valid email" }).min(1, { message: "Email is required" }).toLowerCase(),
    phone: req("Phone number is required").regex(/^(?=.{10,13}$)\+?\d+$/, "Phone number must be 10–13 characters (digits and optional leading '+')"),
    is_active: z.boolean().default(true),
    roles: z.array(z.string().trim().min(1)).min(1, "At least one role is required"),
    password: z.string({ message: "Password is required." }).min(6, { message: "Password must be at least 6 characters long." }),
    confirm_Password: z.string({ message: "Password is required." }).min(6, { message: "Password must be at least 6 characters long." })
}).refine((val) => val.password === val.confirm_Password, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
});

export async function POST(request: NextRequest) {
    try {

        const body = await request.json()

        const user = userSchema.safeParse(body)

        if (!user.success) {
            return NextResponse.json({ error: "Validation failed", details: user.error.flatten().fieldErrors }, { status: 400 })
        }

        const uniqueRoles = Array.from(new Set(user.data.roles))
        const matchedRoles = await sql`
            SELECT id, name FROM roles WHERE name = ANY(${uniqueRoles}::text[])
        `

        if (matchedRoles.length !== uniqueRoles.length) {
            const validNames = new Set(matchedRoles.map((r) => r.name))
            const invalidRoles = uniqueRoles.filter((role) => !validNames.has(role))
            return NextResponse.json(
                { error: `Invalid role(s): ${invalidRoles.join(", ")}` },
                { status: 400 }
            )
        }

        const roleIds = matchedRoles.map((r) => r.id)
        const hashedPassword = await bcrypt.hash(user.data.password, 12)
        const middleName = user.data.middle_name || null

        const [sql_user] = await sql`
            WITH inserted_staff AS (
                INSERT INTO staff (first_name, middle_name, last_name, email, phone, password_hash, is_active)
                VALUES (${user.data.first_name}, ${middleName}, ${user.data.last_name}, ${user.data.email}, ${user.data.phone}, ${hashedPassword}, ${user.data.is_active})
                RETURNING id, first_name, middle_name, last_name, email, phone, is_active, created_at
            ),
            inserted_roles AS (
                INSERT INTO staff_roles (staff_id, role_id)
                SELECT inserted_staff.id, rid
                FROM inserted_staff, UNNEST(${roleIds}::int[]) AS rid
                RETURNING role_id
            )
            SELECT
                inserted_staff.*,
                (
                    SELECT COALESCE(ARRAY_AGG(r.name ORDER BY r.id), '{}')
                    FROM inserted_roles ir
                    JOIN roles r ON r.id = ir.role_id
                ) AS roles
            FROM inserted_staff
        `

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