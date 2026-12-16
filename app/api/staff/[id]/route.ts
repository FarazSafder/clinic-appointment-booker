import { sql } from "@/shared/lib/db";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const nameRegex = /^[a-zA-Z '-]+$/;
const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const updateStaffSchema = z
    .object({
        first_name: req("First name is required").regex(
            nameRegex,
            "First name can only contain letters, spaces, hyphens, and apostrophes"
        ),
        middle_name: z
            .string()
            .trim()
            .refine(
                (val) => val === "" || nameRegex.test(val),
                "Middle name can only contain letters, spaces, hyphens, and apostrophes"
            )
            .nullable(),
        last_name: req("Last name is required").regex(
            nameRegex,
            "Last name can only contain letters, spaces, hyphens, and apostrophes"
        ),
        email: z.email({ message: "Enter a valid email" }).min(1, { message: "Email is required" }),
        phone: req("Phone number is required").regex(
            /^(?=.{10,13}$)\+?\d+$/,
            "Phone number must be 10–13 characters (digits and optional leading '+')"
        ),
        is_active: z.boolean(),
        roles: z.array(z.string().trim().min(1)).min(1, "At least one role is required"),
        password: z.string().min(6, { message: "Password must be at least 6 characters long." }),
    })
    .partial();

function parseStaffId(rawId: string): number | null {
    const num = Number(rawId);
    return Number.isInteger(num) && num > 0 ? num : null;
}

const DB_TO_UI_STATUS: Record<string, string> = {
    booked: "Booked",
    completed: "Completed",
    cancelled: "Cancelled",
};

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const staffId = parseStaffId(id);

        if (!staffId) {
            return NextResponse.json({ error: "Invalid staff ID" }, { status: 400 });
        }

        const [[staff], appointments] = await sql.transaction([
            sql`
                SELECT
                    s.id,
                    s.employee_id,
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
                WHERE s.id = ${staffId} AND s.deleted_at IS NULL
                GROUP BY s.id
            `,
            sql`
                SELECT
                    a.id,
                    a.status,
                    a.description AS reason,
                    a.minutes_duration AS duration,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD') AS date,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'HH24:MI') AS start_time,
                    p.id AS patient_id,
                    CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) AS patient_name,
                    COALESCE(p.phone, '') AS patient_phone
                FROM appointments a
                JOIN appointment_participants ap_doc
                    ON ap_doc.appointment_id = a.id
                   AND ap_doc.actor_type = 'Practitioner'
                   AND ap_doc.actor_id = ${staffId}
                LEFT JOIN appointment_participants ap_pat
                    ON ap_pat.appointment_id = a.id
                   AND ap_pat.actor_type = 'Patient'
                LEFT JOIN patients p ON p.id = ap_pat.actor_id
                ORDER BY a.start_time DESC
            `,
        ]);

        if (!staff) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        const formattedAppointments = appointments.map((row) => ({
            ...row,
            id: String(row.id),
            status: DB_TO_UI_STATUS[row.status] ?? "Booked",
        }));

        return NextResponse.json(
            {
                ...staff,
                appointments: formattedAppointments,
            },
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to fetch staff member" }, { status: 400 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const staffId = parseStaffId(id);

        if (!staffId) {
            return NextResponse.json({ error: "Invalid staff ID" }, { status: 400 });
        }

        const [existing] = await sql`
            SELECT id, middle_name FROM staff WHERE id = ${staffId} AND deleted_at IS NULL
        `;

        if (!existing) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        const body = await request.json();
        const parsed = updateStaffSchema.safeParse(body);

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const data = parsed.data;
        let roleIds: number[] | null = null;

        if (data.roles) {
            const uniqueRoles = Array.from(new Set(data.roles));
            const matchedRoles = await sql`
                SELECT id, name FROM roles WHERE name = ANY(${uniqueRoles}::text[])
            `;

            if (matchedRoles.length !== uniqueRoles.length) {
                const validNames = new Set(matchedRoles.map((r) => r.name));
                const invalidRoles = uniqueRoles.filter((role) => !validNames.has(role));
                return NextResponse.json(
                    { error: `Invalid role(s): ${invalidRoles.join(", ")}` },
                    { status: 400 }
                );
            }

            roleIds = matchedRoles.map((r) => r.id);
        }

        const hashedPassword = data.password ? await bcrypt.hash(data.password, 12) : null;
        const nextMiddleName =
            data.middle_name !== undefined ? data.middle_name || null : existing.middle_name;

        const queries = [
            sql`
                UPDATE staff
                SET
                    first_name = COALESCE(${data.first_name ?? null}, first_name),
                    middle_name = ${nextMiddleName},
                    last_name = COALESCE(${data.last_name ?? null}, last_name),
                    email = COALESCE(${data.email ?? null}, email),
                    phone = COALESCE(${data.phone ?? null}, phone),
                    is_active = COALESCE(${data.is_active ?? null}, is_active),
                    password_hash = COALESCE(${hashedPassword}, password_hash),
                    updated_at = NOW()
                WHERE id = ${staffId} AND deleted_at IS NULL
            `,
        ];

        if (roleIds) {
            queries.push(sql`DELETE FROM staff_roles WHERE staff_id = ${staffId}`);
            queries.push(sql`
                INSERT INTO staff_roles (staff_id, role_id)
                SELECT ${staffId}, rid FROM UNNEST(${roleIds}::int[]) AS rid
            `);
        }

        if (data.is_active === false) {
            queries.push(sql`DELETE FROM refresh_tokens WHERE staff_id = ${staffId}`);
        }

        queries.push(sql`
            SELECT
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
            WHERE s.id = ${staffId} AND s.deleted_at IS NULL
            GROUP BY s.id
        `);

        const results = await sql.transaction(queries);
        const [updatedStaff] = results[results.length - 1];

        return NextResponse.json(updatedStaff, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to update staff member" }, { status: 400 });
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const staffId = parseStaffId(id);

        if (!staffId) {
            return NextResponse.json({ error: "Invalid staff ID" }, { status: 400 });
        }

        const [[deleted]] = await sql.transaction([
            sql`
                UPDATE staff
                SET deleted_at = NOW(), is_active = false, updated_at = NOW()
                WHERE id = ${staffId} AND deleted_at IS NULL
                RETURNING id
            `,
            sql`DELETE FROM refresh_tokens WHERE staff_id = ${staffId}`,
        ]);

        if (!deleted) {
            return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "Staff member deleted", id: deleted.id }, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to delete staff member" }, { status: 400 });
    }
}
