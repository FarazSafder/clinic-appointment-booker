import { sql } from "@/shared/lib/db";
import { format } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";



export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        const [appointment] = await sql`SELECT * FROM appointments WHERE id=${id}`

        if (!appointment) {
            return NextResponse.json({ message: "Appointment not found" }, { status: 404 })
        }

        return NextResponse.json({ ...appointment }, { status: 200 })
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json(error.message, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })
    }
}


const req = (msg: string) => z.string({ message: msg }).trim().min(1, msg);

const appointmentSchema = z.object({
    patient_name: req("Patient name is required").regex(/^[a-zA-Z '-]+$/, "Name can only contain letters, spaces, hyphens, and apostrophes"),
    patient_phone: req("Phone number is required").regex(/^(?=.{10,13}$)\+?\d+$/, "Phone number must be 10–13 characters (digits and optional leading '+')"),
    doctor: req("Please select a doctor"),
    date: req("Please select an appointment date").regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
    start_time: req("Please select a time slot").regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in 24-hour format (HH:mm)"),
    duration: z.number({ message: "Duration is required" }).min(15, { message: "Appointment duration must be at least 15 minutes" }).int("Duration must be a whole number").positive("Duration must be greater than 0 minutes"),
    reason: z.string().trim().max(300, "Reason must be under 300 characters").nullable(),
    status: z.enum(["Completed", "Cancelled", "Booked"], { message: "Status must be Completed or Cancelled or Booked" })
}).partial();

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await request.json();

        const [appointment] = await sql`SELECT * FROM appointments WHERE id=${id}`

        if (!appointment) {
            return NextResponse.json({ message: "Appointment not found" }, { status: 404 })
        }

        const newdata = appointmentSchema.safeParse(body)

        if (!newdata.success) {
            return NextResponse.json({ error: "Validation failed", details: newdata.error.flatten().fieldErrors }, { status: 400 })
        }

        // if (['Completed', 'Cancelled'].includes(appointment.status)) {
        //     return NextResponse.json({ error: `Sorry ${appointment.status} Appointment can't be modifiy` }, { status: 409 });
        // }

        const isReactivating = appointment.status === "Cancelled" && newdata.data.status !== undefined && newdata.data.status !== "Cancelled";

        if (newdata.data.start_time || newdata.data.doctor || newdata.data.date || newdata.data.duration || isReactivating) {

            const date = newdata.data.date ?? format(appointment.date, "yyyy-MM-dd")
            const start_time = newdata.data.start_time ?? appointment.start_time
            const duration = newdata.data.duration ?? appointment.duration
            const doctor: string = newdata.data.doctor ?? appointment.doctor

            // const appointmentDateTime = new Date(`${date}T${start_time}:00+05:00`);

            // if (appointmentDateTime.getTime() <= Date.now()) {
            //     return NextResponse.json({ error: "Appointments cannot be change to in the past days/time." }, { status: 400 })
            // }

            const startTime = new Date(`${date}T${start_time}+05:00`);
            const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

            if (startTime.getDay() === 0) {
                return NextResponse.json({ error: "The clinic is closed on Sundays." }, { status: 400 });
            }

            const clinicOpen = new Date(`${date}T09:00:00+05:00`);
            const clinicClose = new Date(`${date}T17:00:00+05:00`);

            if (startTime < clinicOpen || endTime > clinicClose) {
                return NextResponse.json({ error: "Appointments must start at or after 9:00 AM and end by 5:00 PM." }, { status: 400 });
            }

            // check current appointment if have doc

            const conflicts = await sql`SELECT doctor,start_time,duration,status FROM appointments WHERE date=${date} AND doctor=${doctor} AND status != 'Cancelled' AND ((date + start_time) AT TIME ZONE 'Asia/Karachi') < ${endTime} AND (((date + start_time) + (duration || ' minutes')::interval) AT TIME ZONE 'Asia/Karachi') > ${startTime} AND id != ${id}`

            if (conflicts.length > 0) {
                return NextResponse.json({ error: `${doctor} already has an appointment during this slot on ${date}` }, { status: 409 });
            }

        }

        const nextReason = newdata.data.reason !== undefined ? (newdata.data.reason || null) : appointment.reason;

        const [updated_appointment] = await sql`UPDATE appointments SET patient_name = COALESCE(${newdata.data.patient_name ?? null}, patient_name), patient_phone = COALESCE(${newdata.data.patient_phone ?? null}, patient_phone),doctor = COALESCE(${newdata.data.doctor ?? null}, doctor),date = COALESCE(${newdata.data.date ?? null}, date),start_time = COALESCE(${newdata.data.start_time ?? null}, start_time), duration = COALESCE(${newdata.data.duration ?? null}, duration), reason = ${nextReason}, status = COALESCE(${newdata.data.status ?? null},status)  WHERE id = ${id} RETURNING * ; `

        return NextResponse.json(updated_appointment)

    } catch (error) {
        if ((error as { code?: string })?.code === "23P01") {
            return NextResponse.json(
                { error: "This time slot was just booked by another user. Please choose another slot." },
                { status: 409 }
            );
        }

        if (error instanceof Error) {
            return NextResponse.json(error.message, { status: 400 })
        }
        return NextResponse.json(error, { status: 400 })

    }
}