import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";
import z from "zod"

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get('page')) || 1);
    const rawLimit = parseInt(searchParams.get('limit') || '10', 10) || 10;
    const limit = Math.min(Math.max(rawLimit, 1), 100);

    const status = searchParams.get('status')
    const doctor = searchParams.get('doctor')
    const date = searchParams.get('date')
    const search = searchParams.get('search')


    const conditions = []
    const values = []

    if (status) {
        values.push(status)
        conditions.push(`status = $${values.length}`)
    }

    if (doctor) {
        values.push(doctor)
        conditions.push(`doctor = $${values.length}`)
    }

    if (date) {
        values.push(date)
        conditions.push(`date::date = $${values.length}::date`)
    }
    if (search) {
        values.push(`%${search}%`)
        conditions.push(`(patient_name ILIKE $${values.length} OR patient_phone ILIKE $${values.length})`)
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const offset = (page - 1) * limit;

    try {
        // const app = await sql`SELECT * FROM appointments`

        const [appointments, [{ total }]] = await sql.transaction([
            sql.query(
                `SELECT * FROM appointments ${whereClause} ORDER BY id DESC LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
                [...values, limit, offset]
            ),
            sql.query(
                `SELECT COUNT(*)::int AS total FROM appointments ${whereClause}`,
                values
            ),
        ])

        const totalpages = Math.ceil(total / limit)
        const currentpage = page
        const nextpage = page < totalpages ? page + 1 : totalpages
        const prevpage = page > 1 ? page - 1 : 1

        const appointmentswithage = appointments.map((appointment) => ({ ...appointment, age: ((Number(appointment.id) * 37) % 70) + 18 }))

        return NextResponse.json({ data: appointmentswithage, pagination: { totalrecords: total, totalpages, currentpage, nextpage, prevpage, limit } }, { status: 200 })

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
    reason: z.string().trim().max(300, "Reason must be under 300 characters").optional().nullable(),
});

export async function POST(request: NextRequest) {



    try {
        const body = await request.json()
        const appdata = appointmentSchema.safeParse(body)

        if (!appdata.success) {
            return NextResponse.json({ error: "Validation failed", details: appdata.error.flatten().fieldErrors }, { status: 400 })
        }

        const { date, start_time, duration, doctor, patient_name, patient_phone, reason } = appdata.data
        // Past date check
        // const appointmentDateTime = new Date(`${appdata.data.date}T${appdata.data.start_time}:00+05:00`);

        // if (appointmentDateTime.getTime() <= Date.now()) {
        //     return NextResponse.json({ error: "Appointments cannot be booked in the past." }, { status: 400 })
        // }

        const startTime = new Date(`${date}T${start_time}:00+05:00`);
        const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

        if (startTime.getDay() === 0) {
            return NextResponse.json({ error: "The clinic is closed on Sundays." }, { status: 400 });
        }

        const clinicOpen = new Date(`${date}T09:00:00+05:00`);
        const clinicClose = new Date(`${date}T17:00:00+05:00`);

        if (startTime < clinicOpen || endTime > clinicClose) {
            return NextResponse.json({ error: "Appointments must start at or after 9:00 AM and end by 5:00 PM." }, { status: 400 });
        }

        // check current appoinment if have doc

        const conflicts = await sql`SELECT doctor,start_time,duration,status FROM appointments WHERE date=${date} AND doctor=${doctor} AND status != 'Cancelled' AND ((date + start_time) AT TIME ZONE 'Asia/Karachi') < ${endTime} AND (((date + start_time) + (duration || ' minutes')::interval) AT TIME ZONE 'Asia/Karachi') > ${startTime}`

        if (conflicts.length > 0) {
            return NextResponse.json({ error: `${doctor} already has an appointment during this slot on ${date}` }, { status: 409 });
        }


        const createAppointment = await sql`INSERT INTO appointments VALUES(DEFAULT,${patient_name},${patient_phone},${date},${start_time},${duration},${reason || null},${doctor},'Booked')`

        return NextResponse.json({ message: "Appointment created", appointment: createAppointment[0] }, { status: 201 })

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


