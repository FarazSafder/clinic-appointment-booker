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

function parseAppointmentId(rawId: string): number | null {
    const num = Number(rawId);
    return Number.isInteger(num) && num > 0 ? num : null;
}

interface FormattedAppointment {
    id: string;
    fhir_id: string;
    status: string;
    reason: string | null;
    duration: number;
    date: string;
    start_time: string;
    patient_id: number | null;
    patient_fhir_id: string | null;
    patient_name: string;
    patient_phone: string;
    age: number | null;
    doctor_id: number;
    doctor: string;
}

async function fetchFormattedAppointment(appointmentId: number): Promise<FormattedAppointment | null> {
    const [row] = (await sql`
        SELECT
            a.id,
            a.fhir_id,
            a.status,
            a.description AS reason,
            a.minutes_duration AS duration,
            to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD') AS date,
            to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'HH24:MI') AS start_time,
            p.id AS patient_id,
            p.fhir_id AS patient_fhir_id,
            CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) AS patient_name,
            COALESCE(p.phone, '') AS patient_phone,
            CASE
                WHEN p.birth_date IS NOT NULL
                THEN EXTRACT(YEAR FROM AGE(CURRENT_DATE, p.birth_date))::int
                ELSE NULL
            END AS age,
            s.id AS doctor_id,
            CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) AS doctor
        FROM appointments a
        LEFT JOIN appointment_participants ap_pat
            ON ap_pat.appointment_id = a.id AND ap_pat.actor_type = 'Patient'
        LEFT JOIN patients p ON p.id = ap_pat.actor_id
        LEFT JOIN appointment_participants ap_doc
            ON ap_doc.appointment_id = a.id AND ap_doc.actor_type = 'Practitioner'
        LEFT JOIN staff s ON s.id = ap_doc.actor_id
        WHERE a.id = ${appointmentId}
    `) as FormattedAppointment[];

    if (!row) return null;

    return {
        ...row,
        id: String(row.id),
        status: DB_TO_UI_STATUS[row.status] ?? "Booked",
    };
}

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const appointmentId = parseAppointmentId(id);

        if (!appointmentId) {
            return NextResponse.json({ error: "Invalid appointment ID" }, { status: 400 });
        }

        const appointment = await fetchFormattedAppointment(appointmentId);

        if (!appointment) {
            return NextResponse.json({ message: "Appointment not found" }, { status: 404 });
        }

        return NextResponse.json(appointment, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to fetch appointment" }, { status: 400 });
    }
}

const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const appointmentUpdateSchema = z
    .object({
        doctor_id: z.number().int().positive("Please select a valid doctor"),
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
        reason: z.string().trim().max(300, "Reason must be under 300 characters").nullable(),
        status: z.enum(["Completed", "Cancelled", "Booked"], {
            message: "Status must be Completed, Cancelled, or Booked",
        }),
    })
    .partial();

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const appointmentId = parseAppointmentId(id);

        if (!appointmentId) {
            return NextResponse.json({ error: "Invalid appointment ID" }, { status: 400 });
        }

        const existing = await fetchFormattedAppointment(appointmentId);

        if (!existing) {
            return NextResponse.json({ message: "Appointment not found" }, { status: 404 });
        }

        const body = await request.json();
        const newdata = appointmentUpdateSchema.safeParse(body);

        if (!newdata.success) {
            return NextResponse.json(
                { error: "Validation failed", details: newdata.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const data = newdata.data;
        const nextDate = data.date ?? existing.date;
        const nextStartStr = data.start_time ?? existing.start_time;
        const nextDuration = data.duration ?? existing.duration;
        const nextDoctorId: number = data.doctor_id ?? existing.doctor_id;
        const nextUiStatus = data.status ?? existing.status;
        const nextDbStatus = UI_TO_DB_STATUS[nextUiStatus] ?? "booked";
        const nextReason = data.reason !== undefined ? data.reason || null : existing.reason;

        const isReactivating =
            existing.status === "Cancelled" &&
            data.status !== undefined &&
            data.status !== "Cancelled";

        const startTime = new Date(`${nextDate}T${nextStartStr}:00+05:00`);
        const endTime = new Date(startTime.getTime() + nextDuration * 60 * 1000);

        if (data.start_time || data.doctor_id || data.date || data.duration || isReactivating) {
            if (startTime.getDay() === 0) {
                return NextResponse.json({ error: "The clinic is closed on Sundays." }, { status: 400 });
            }

            const clinicOpen = new Date(`${nextDate}T09:00:00+05:00`);
            const clinicClose = new Date(`${nextDate}T17:00:00+05:00`);

            if (startTime < clinicOpen || endTime > clinicClose) {
                return NextResponse.json(
                    { error: "Appointments must start at or after 9:00 AM and end by 5:00 PM." },
                    { status: 400 }
                );
            }

            if (nextDoctorId) {
                const conflicts = await sql`
                    SELECT a.id
                    FROM appointments a
                    JOIN appointment_participants ap
                        ON ap.appointment_id = a.id
                       AND ap.actor_type = 'Practitioner'
                       AND ap.actor_id = ${nextDoctorId}
                    WHERE a.status != 'cancelled'
                      AND a.start_time < ${endTime}
                      AND a.end_time > ${startTime}
                      AND a.id != ${appointmentId}
                `;

                if (conflicts.length > 0) {
                    return NextResponse.json(
                        { error: `Selected doctor already has an appointment during this slot on ${nextDate}` },
                        { status: 409 }
                    );
                }
            }
        }

        let doctorDisplay = existing.doctor;
        if (data.doctor_id && data.doctor_id !== existing.doctor_id) {
            const [doc] = await sql`
                SELECT id, first_name, middle_name, last_name
                FROM staff
                WHERE id = ${data.doctor_id} AND deleted_at IS NULL
            `;
            if (!doc) {
                return NextResponse.json({ error: "Selected doctor not found." }, { status: 404 });
            }
            doctorDisplay = [doc.first_name, doc.middle_name, doc.last_name].filter(Boolean).join(" ");
        }

        const fhirResource = {
            resourceType: "Appointment",
            id: existing.fhir_id,
            status: nextDbStatus,
            description: nextReason,
            start: startTime.toISOString(),
            end: endTime.toISOString(),
            minutesDuration: nextDuration,
            participant: [
                {
                    actor: { reference: `Patient/${existing.patient_fhir_id}`, display: existing.patient_name },
                    required: "required",
                    status: "accepted",
                },
                {
                    actor: { reference: `Practitioner/${nextDoctorId}`, display: doctorDisplay },
                    required: "required",
                    status: "accepted",
                },
            ],
        };

        const queries = [
            sql`
                UPDATE appointments
                SET
                    status = ${nextDbStatus},
                    description = ${nextReason},
                    start_time = ${startTime},
                    end_time = ${endTime},
                    minutes_duration = ${nextDuration},
                    fhir_resource = ${JSON.stringify(fhirResource)}::jsonb,
                    version_id = version_id + 1
                WHERE id = ${appointmentId}
            `,
        ];

        if (data.doctor_id && data.doctor_id !== existing.doctor_id) {
            queries.push(sql`
                UPDATE appointment_participants
                SET actor_id = ${data.doctor_id}
                WHERE appointment_id = ${appointmentId} AND actor_type = 'Practitioner'
            `);
        }

        await sql.transaction(queries);

        const updated = await fetchFormattedAppointment(appointmentId);
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        if ((error as { code?: string })?.code === "23P01") {
            return NextResponse.json(
                { error: "This time slot was just booked by another user. Please choose another slot." },
                { status: 409 }
            );
        }

        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to update appointment" }, { status: 400 });
    }
}
