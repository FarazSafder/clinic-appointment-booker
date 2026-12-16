import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";

function parseLocalDate(dateStr: string): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(year, month - 1, day);
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}

function formatKarachiTime(date: Date): string {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Karachi",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).formatToParts(date);

    const hour = parts.find((p) => p.type === "hour")?.value ?? "00";
    const minute = parts.find((p) => p.type === "minute")?.value ?? "00";
    return `${hour}:${minute}`;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = request.nextUrl;
        const doctorIdParam = searchParams.get("doctor_id") ?? searchParams.get("doctor");
        const dateStr = searchParams.get("date");
        const appointmentIdParam = searchParams.get("appointment_id");

        if (!doctorIdParam || !dateStr) {
            return NextResponse.json(
                { error: "doctor_id and date query params are required." },
                { status: 400 }
            );
        }

        const doctorId = Number(doctorIdParam);
        if (!Number.isInteger(doctorId) || doctorId <= 0) {
            return NextResponse.json(
                { error: "doctor_id must be a valid positive integer." },
                { status: 400 }
            );
        }

        let excludeAppointmentId: number | null = null;
        if (appointmentIdParam !== null && appointmentIdParam !== "") {
            const parsedAppointmentId = Number(appointmentIdParam);
            if (!Number.isInteger(parsedAppointmentId) || parsedAppointmentId <= 0) {
                return NextResponse.json(
                    { error: "appointment_id must be a valid positive integer." },
                    { status: 400 }
                );
            }
            excludeAppointmentId = parsedAppointmentId;
        }

        const date = parseLocalDate(dateStr);
        if (!date) {
            return NextResponse.json(
                { error: "Invalid date format. Use YYYY-MM-DD." },
                { status: 400 }
            );
        }

        if (date.getDay() === 0) {
            return NextResponse.json({ message: "Closed on Sunday", available_slots: [] });
        }

        const SLOT_DURATION_MS = 15 * 60 * 1000;
        const clinicOpen = new Date(`${dateStr}T09:00:00+05:00`);
        const clinicClose = new Date(`${dateStr}T17:00:00+05:00`);

        const activeAppts = await sql`
            SELECT a.start_time, a.end_time
            FROM appointments a
            JOIN appointment_participants ap
                ON ap.appointment_id = a.id
               AND ap.actor_type = 'Practitioner'
               AND ap.actor_id = ${doctorId}
            WHERE a.status != 'cancelled'
              AND (${excludeAppointmentId}::int IS NULL OR a.id != ${excludeAppointmentId})
              AND a.start_time < ${clinicClose}
              AND a.end_time > ${clinicOpen}
            ORDER BY a.start_time ASC
        `;

        const available: string[] = [];
        let currentTime = new Date(clinicOpen);

        while (currentTime.getTime() + SLOT_DURATION_MS <= clinicClose.getTime()) {
            const slotEnd = new Date(currentTime.getTime() + SLOT_DURATION_MS);
            let conflictEnd: Date | null = null;

            for (const appt of activeAppts) {
                const apptStart = new Date(appt.start_time);
                const apptEnd = new Date(appt.end_time);

                if (currentTime < apptEnd && slotEnd > apptStart) {
                    conflictEnd = apptEnd;
                    break;
                }
            }

            if (conflictEnd) {
                currentTime = conflictEnd;
            } else {
                available.push(formatKarachiTime(currentTime));
                const nextGridMs =
                    clinicOpen.getTime() +
                    (Math.floor((currentTime.getTime() - clinicOpen.getTime()) / SLOT_DURATION_MS) + 1) *
                        SLOT_DURATION_MS;
                currentTime = new Date(nextGridMs);
            }
        }

        return NextResponse.json({ available_slots: available });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Internal server error";

        return NextResponse.json({ error: message }, { status: 500 });
    }
}
