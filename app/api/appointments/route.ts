import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

const UI_TO_DB_STATUS: Record<string, string> = {
    Booked: "booked",
    Completed: "fulfilled",
    Cancelled: "cancelled",
    booked: "booked",
    fulfilled: "fulfilled",
    cancelled: "cancelled",
};

const DB_TO_UI_STATUS: Record<string, string> = {
    booked: "Booked",
    proposed: "Booked",
    pending: "Booked",
    fulfilled: "Completed",
    cancelled: "Cancelled",
};

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const rawLimit = parseInt(searchParams.get("limit") || "10", 10) || 10;
    const limit = Math.min(Math.max(rawLimit, 1), 100);

    const status = searchParams.get("status")?.trim();
    const doctor = searchParams.get("doctor")?.trim();
    const date = searchParams.get("date")?.trim();
    const search = searchParams.get("search")?.trim();

    const conditions: string[] = [];
    const values: unknown[] = [];

    if (status && status !== "All") {
        const dbStatus = UI_TO_DB_STATUS[status] ?? status.toLowerCase();
        values.push(dbStatus);
        conditions.push(`a.status = $${values.length}`);
    }

    if (doctor && doctor !== "All") {
        values.push(doctor);
        conditions.push(
            `CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) ILIKE $${values.length}`
        );
    }

    if (date) {
        values.push(date);
        conditions.push(`(a.start_time AT TIME ZONE 'Asia/Karachi')::date = $${values.length}::date`);
    }

    if (search) {
        values.push(`%${search}%`);
        conditions.push(
            `(CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) ILIKE $${values.length} OR p.phone ILIKE $${values.length} OR CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) ILIKE $${values.length})`
        );
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const offset = (page - 1) * limit;

    const baseJoin = `
        FROM appointments a
        LEFT JOIN appointment_participants ap_pat
            ON ap_pat.appointment_id = a.id AND ap_pat.actor_type = 'Patient'
        LEFT JOIN patients p ON p.id = ap_pat.actor_id
        LEFT JOIN appointment_participants ap_doc
            ON ap_doc.appointment_id = a.id AND ap_doc.actor_type = 'Practitioner'
        LEFT JOIN staff s ON s.id = ap_doc.actor_id
    `;

    try {
        const [appointments, [{ total }]] = await sql.transaction([
            sql.query(
                `SELECT
                    a.id,
                    a.fhir_id,
                    a.status,
                    a.description AS reason,
                    a.minutes_duration AS duration,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD') AS date,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'HH24:MI') AS start_time,
                    p.id AS patient_id,
                    CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) AS patient_name,
                    COALESCE(p.phone, '') AS patient_phone,
                    CASE
                        WHEN p.birth_date IS NOT NULL
                        THEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, p.birth_date))::int
                        ELSE NULL
                    END AS age,
                    s.id AS doctor_id,
                    CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) AS doctor
                 ${baseJoin}
                 ${whereClause}
                 ORDER BY a.id DESC
                 LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
                [...values, limit, offset]
            ),
            sql.query(
                `SELECT COUNT(*)::int AS total ${baseJoin} ${whereClause}`,
                values
            ),
        ]);

        const totalpages = Math.ceil(total / limit);
        const currentpage = page;
        const nextpage = page < totalpages ? page + 1 : totalpages;
        const prevpage = page > 1 ? page - 1 : 1;

        const formatted = appointments.map((row) => ({
            ...row,
            id: String(row.id),
            status: DB_TO_UI_STATUS[row.status] ?? "Booked",
        }));

        return NextResponse.json(
            {
                data: formatted,
                pagination: { totalrecords: total, totalpages, currentpage, nextpage, prevpage, limit },
            },
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to fetch appointments" }, { status: 400 });
    }
}

const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const appointmentSchema = z.object({
    patient_id: z.number({ message: "Please select a patient" }).int().positive("Please select a patient"),
    doctor_id: z.number({ message: "Please select a doctor" }).int().positive("Please select a doctor"),
    date: req("Please select an appointment date").regex(
        /^\d{4}-\d{2}-\d{2}$/,
        "Date must be in YYYY-MM-DD format"
    ),
    start_time: req("Please select a time slot").regex(
        /^([01]\d|2[0-3]):[0-5]\d$/,
        "Time must be in 24-hour format (HH:mm)"
    ),
    duration: z
        .number({ message: "Duration is required" })
        .min(15, { message: "Appointment duration must be at least 15 minutes" })
        .int("Duration must be a whole number")
        .positive("Duration must be greater than 0 minutes"),
    reason: z.string().trim().max(300, "Reason must be under 300 characters").optional().nullable(),
});

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const appdata = appointmentSchema.safeParse(body);

        if (!appdata.success) {
            return NextResponse.json(
                { error: "Validation failed", details: appdata.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { date, start_time, duration, doctor_id, patient_id, reason } = appdata.data;

        const startTime = new Date(`${date}T${start_time}:00+05:00`);
        const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

        if (startTime.getDay() === 0) {
            return NextResponse.json({ error: "The clinic is closed on Sundays." }, { status: 400 });
        }

        const clinicOpen = new Date(`${date}T09:00:00+05:00`);
        const clinicClose = new Date(`${date}T17:00:00+05:00`);

        if (startTime < clinicOpen || endTime > clinicClose) {
            return NextResponse.json(
                { error: "Appointments must start at or after 9:00 AM and end by 5:00 PM." },
                { status: 400 }
            );
        }

        const [[patient], [doctor]] = await sql.transaction([
            sql`SELECT id, fhir_id, first_name, middle_name, last_name FROM patients WHERE id = ${patient_id} AND deleted_at IS NULL`,
            sql`SELECT id, first_name, middle_name, last_name FROM staff WHERE id = ${doctor_id} AND delete_at IS NULL`,
        ]);

        if (!patient) {
            return NextResponse.json({ error: "Selected patient not found." }, { status: 404 });
        }
        if (!doctor) {
            return NextResponse.json({ error: "Selected doctor not found." }, { status: 404 });
        }

        const doctorName = [doctor.first_name, doctor.middle_name, doctor.last_name]
            .filter(Boolean)
            .join(" ");
        const patientName = [patient.first_name, patient.middle_name, patient.last_name]
            .filter(Boolean)
            .join(" ");

        const conflicts = await sql`
            SELECT a.id
            FROM appointments a
            JOIN appointment_participants ap
                ON ap.appointment_id = a.id
               AND ap.actor_type = 'Practitioner'
               AND ap.actor_id = ${doctor_id}
            WHERE a.status != 'cancelled'
              AND a.start_time < ${endTime}
              AND a.end_time > ${startTime}
        `;

        if (conflicts.length > 0) {
            return NextResponse.json(
                { error: `${doctorName} already has an appointment during this slot on ${date}` },
                { status: 409 }
            );
        }

        const fhirId = crypto.randomUUID();
        const fhirResource = {
            resourceType: "Appointment",
            id: fhirId,
            status: "booked",
            description: reason || null,
            start: startTime.toISOString(),
            end: endTime.toISOString(),
            minutesDuration: duration,
            participant: [
                {
                    actor: { reference: `Patient/${patient.fhir_id}`, display: patientName },
                    required: "required",
                    status: "accepted",
                },
                {
                    actor: { reference: `Practitioner/${doctor_id}`, display: doctorName },
                    required: "required",
                    status: "accepted",
                },
            ],
        };

        const [created] = await sql`
            WITH inserted_appt AS (
                INSERT INTO appointments (fhir_id, status, description, start_time, end_time, minutes_duration, fhir_resource)
                VALUES (${fhirId}::uuid, 'booked', ${reason || null}, ${startTime}, ${endTime}, ${duration}, ${JSON.stringify(fhirResource)}::jsonb)
                RETURNING id, fhir_id, status, description, start_time, end_time, minutes_duration, fhir_resource
            ),
            inserted_participants AS (
                INSERT INTO appointment_participants (appointment_id, actor_type, actor_id, participation_status, required)
                SELECT id, 'Patient', ${patient_id}::int, 'accepted', 'required' FROM inserted_appt
                UNION ALL
                SELECT id, 'Practitioner', ${doctor_id}::int, 'accepted', 'required' FROM inserted_appt
                RETURNING appointment_id
            )
            SELECT * FROM inserted_appt
        `;
        return NextResponse.json(
            { message: "Appointment created", appointment: created },
            { status: 201 }
        );
    } catch (error) {
        console.log(error)
        if ((error as { code?: string })?.code === "23P01") {
            return NextResponse.json(
                { error: "This time slot was just booked by another user. Please choose another slot." },
                { status: 409 }
            );
        }

        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to create appointment" }, { status: 400 });
    }
}
