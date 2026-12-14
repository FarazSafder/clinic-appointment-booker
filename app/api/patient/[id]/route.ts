import { patientFormSchema } from "@/features/secure/patient/schemas/patient-schema";
import { sql } from "@/shared/lib/db";
import { NextRequest, NextResponse } from "next/server";

function parsePatientId(rawId: string): number | null {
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
        const patientId = parsePatientId(id);

        if (!patientId) {
            return NextResponse.json({ error: "Invalid patient ID" }, { status: 400 });
        }

        const [[patient], appointments] = await sql.transaction([
            sql`
                SELECT
                    id, mrn, fhir_id, active, first_name, middle_name, last_name,
                    birth_date, gender, phone, email, address_line, city, state,
                    postal_code, country, marital_status, deceased, deceased_datetime,
                    created_at, updated_at
                FROM patients
                WHERE id = ${patientId} AND deleted_at IS NULL
            `,
            sql`
                SELECT
                    a.id,
                    a.status,
                    a.description AS reason,
                    a.minutes_duration AS duration,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD') AS date,
                    to_char(a.start_time AT TIME ZONE 'Asia/Karachi', 'HH24:MI') AS start_time,
                    CONCAT_WS(' ', s.first_name, s.middle_name, s.last_name) AS doctor
                FROM appointments a
                JOIN appointment_participants ap_pat
                    ON ap_pat.appointment_id = a.id
                   AND ap_pat.actor_type = 'Patient'
                   AND ap_pat.actor_id = ${patientId}
                LEFT JOIN appointment_participants ap_doc
                    ON ap_doc.appointment_id = a.id
                   AND ap_doc.actor_type = 'Practitioner'
                LEFT JOIN staff s ON s.id = ap_doc.actor_id
                ORDER BY a.start_time DESC
            `,
        ]);

        if (!patient) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        const formattedAppointments = appointments.map((row) => ({
            ...row,
            id: String(row.id),
            status: DB_TO_UI_STATUS[row.status] ?? "Booked",
        }));

        return NextResponse.json(
            {
                ...patient,
                appointments: formattedAppointments,
            },
            { status: 200 }
        );
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to fetch patient" }, { status: 400 });
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const patientId = parsePatientId(id);

        if (!patientId) {
            return NextResponse.json({ error: "Invalid patient ID" }, { status: 400 });
        }

        const [existing] = await sql`
            SELECT id FROM patients WHERE id = ${patientId} AND deleted_at IS NULL
        `;

        if (!existing) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        const body = await request.json();
        const rawDob = body?.dob ?? body?.birth_date;

        const parsed = patientFormSchema.safeParse({
            ...body,
            dob: rawDob ? new Date(rawDob) : rawDob,
        });

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const d = parsed.data;

        const [updated] = await sql`
            UPDATE patients
            SET
                first_name = ${d.first_name},
                middle_name = ${d.middle_name || null},
                last_name = ${d.last_name},
                birth_date = ${d.dob},
                gender = ${d.gender},
                phone = ${d.phone},
                email = ${d.email},
                address_line = ${d.address_line},
                city = ${d.city},
                state = ${d.state},
                postal_code = ${d.postal_code},
                country = ${d.country},
                marital_status = ${d.marital_status ?? null},
                deceased = ${d.deceased},
                deceased_datetime = ${d.deceased ? d.deceasedDateTime || null : null}
            WHERE id = ${patientId} AND deleted_at IS NULL
            RETURNING id
        `;

        const [patient] = await sql`
            UPDATE patients
            SET fhir_resource = jsonb_build_object(
                'resourceType', 'Patient',
                'id',           fhir_id,
                'active',       active,
                'identifier',   jsonb_build_array(jsonb_build_object('system', 'urn:clinic:mrn', 'value', mrn)),
                'name',         jsonb_build_array(jsonb_build_object(
                                    'use',    'official',
                                    'family', last_name,
                                    'given',  array_remove(ARRAY[first_name, middle_name], NULL)
                                )),
                'telecom',      jsonb_build_array(
                                    jsonb_build_object('system', 'phone', 'value', phone, 'use', 'mobile'),
                                    jsonb_build_object('system', 'email', 'value', email)
                                ),
                'gender',       LOWER(gender),
                'birthDate',    to_char(birth_date, 'YYYY-MM-DD'),
                'address',      jsonb_build_array(jsonb_build_object(
                                    'line',       jsonb_build_array(address_line),
                                    'city',       city,
                                    'state',      state,
                                    'postalCode', postal_code,
                                    'country',    country
                                ))
            )
            WHERE id = ${updated.id}
            RETURNING
                id, mrn, fhir_id, active, first_name, middle_name, last_name,
                birth_date, gender, phone, email, address_line, city, state,
                postal_code, country, marital_status, deceased, deceased_datetime,
                created_at, updated_at
        `;

        return NextResponse.json(patient, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to update patient" }, { status: 400 });
    }
}

export async function DELETE(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const patientId = parsePatientId(id);

        if (!patientId) {
            return NextResponse.json({ error: "Invalid patient ID" }, { status: 400 });
        }

        const [deleted] = await sql`
            UPDATE patients
            SET deleted_at = NOW(), active = false
            WHERE id = ${patientId} AND deleted_at IS NULL
            RETURNING id
        `;

        if (!deleted) {
            return NextResponse.json({ error: "Patient not found" }, { status: 404 });
        }

        return NextResponse.json({ message: "Patient deleted", id: deleted.id }, { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json({ error: "Failed to delete patient" }, { status: 400 });
    }
}
