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

function combineDateAndTime(baseDate: Date, timeStr: string): Date {
    const [hours = 0, minutes = 0] = timeStr.split(':').map(Number);
    return new Date(
        baseDate.getFullYear(),
        baseDate.getMonth(),
        baseDate.getDate(),
        hours,
        minutes,
        0,
        0
    );
}

function formatTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = request.nextUrl;
        const doctor = searchParams.get("doctor");
        const dateStr = searchParams.get("date");

        if (!doctor || !dateStr) {
            return NextResponse.json(
                { error: "doctor and date query params are required." },
                { status: 400 }
            );
        }


        const date = parseLocalDate(dateStr);
        if (!date) {
            return NextResponse.json({ error: "Invalid date format. Use YYYY-MM-DD." }, { status: 400 })
        }

        if (date.getDay() === 0) {
            return NextResponse.json({ message: "close on Sunday" })
        }

        const SLOT_DURATION_MS = 15 * 60 * 1000; //minimum slot time 15mins(must be in milliseconds)

        const startTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 9, 0); //clinic opening time
        let currentTime = new Date(startTime);
        const endTime = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 17, 0); //clinic closing time

        const activeAppts = (await sql`SELECT start_time, duration FROM appointments WHERE doctor = ${doctor} AND date = ${dateStr}::date AND status IN ('Booked', 'Completed')`);
        const available: string[] = [];

        while (currentTime.getTime() + SLOT_DURATION_MS <= endTime.getTime()) {
            const slotEnd = new Date(currentTime.getTime() + SLOT_DURATION_MS);
            let conflictEnd: Date | null = null;

            for (const appt of activeAppts) {
                const apptStart = combineDateAndTime(date, appt.start_time);
                const apptEnd = new Date(apptStart.getTime() + appt.duration * 60 * 1000);

                if (currentTime < apptEnd && slotEnd > apptStart) {
                    conflictEnd = apptEnd;
                    break;
                }
            }

            if (conflictEnd) {
                currentTime = conflictEnd;
            } else {
                available.push(formatTime(currentTime));
                const nextGridMs =
                    startTime.getTime() +
                    (Math.floor((currentTime.getTime() - startTime.getTime()) / SLOT_DURATION_MS) + 1) *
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