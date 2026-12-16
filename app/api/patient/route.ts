import { patientFormSchema } from "@/features/secure/patient/schemas/patient-schema";
import { sql } from "@/shared/lib/db";
import { NeonDbError } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";



export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        const page = Math.max(1, Number(searchParams.get('page')) || 1);
        const rawLimit = parseInt(searchParams.get('limit') || '10', 10) || 10;
        const limit = Math.min(Math.max(rawLimit, 1), 100);
        const search = searchParams.get('search')?.trim();
        const gender = searchParams.get('gender')?.trim();


        const conditions: string[] = ['p.deleted_at IS NULL'];
        const values: unknown[] = [];

        if (search) {
            values.push(`%${search}%`);
            conditions.push(
                `(CONCAT_WS(' ', p.first_name, p.middle_name, p.last_name) ILIKE $${values.length} OR p.phone ILIKE $${values.length} OR p.email ILIKE $${values.length} OR p.mrn ILIKE $${values.length})`
            );
        }

        if (gender && gender !== 'All') {
            values.push(gender);
            conditions.push(`p.gender = $${values.length}`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const offset = (page - 1) * limit;

        const [patients, [{ total }]] = await sql.transaction([
            sql.query(
                `SELECT
                    p.id,
                    p.mrn,
                    p.fhir_id,
                    p.active,
                    p.first_name,
                    p.middle_name,
                    p.last_name,
                    p.birth_date,
                    p.gender,
                    p.phone,
                    p.email,
                    p.address_line,
                    p.city,
                    p.state,
                    p.postal_code,
                    p.country,
                    p.marital_status,
                    p.deceased,
                    p.deceased_datetime,
                    p.created_at,
                    p.updated_at
                 FROM patients p
                 ${whereClause}
                 ORDER BY p.id DESC
                 LIMIT $${values.length + 1} OFFSET $${values.length + 2}`,
                [...values, limit, offset]
            ),
            sql.query(
                `SELECT COUNT(*)::int AS total FROM patients p ${whereClause}`,
                values
            ),
        ]);

        const totalpages = Math.ceil(total / limit);
        const currentpage = page;
        const nextpage = page < totalpages ? page + 1 : totalpages;
        const prevpage = page > 1 ? page - 1 : 1;

        return NextResponse.json(
            { data: patients, pagination: { totalrecords: total, totalpages, currentpage, nextpage, prevpage, limit } },
            { status: 200 }
        );

    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json(error, { status: 400 });
    }
}

export async function POST(request: NextRequest) {
    try {

        const body = await request.json()

        const patientpayload = patientFormSchema.safeParse({
            ...body,
            dob: body?.dob ? new Date(body.dob) : body?.dob,
        });

        if (!patientpayload.success) {
            return NextResponse.json({ error: "Validation failed", details: patientpayload.error.flatten().fieldErrors }, { status: 400 })
        }

        const [inserted] = await sql`
    INSERT INTO patients (
        first_name, middle_name, last_name, birth_date, gender,
        phone, email, address_line, city, state, postal_code, country,
        marital_status, deceased, deceased_datetime
    )
    VALUES (
        ${patientpayload.data.first_name},
        ${patientpayload.data.middle_name || null},
        ${patientpayload.data.last_name},
        ${patientpayload.data.dob},
        ${patientpayload.data.gender},
        ${patientpayload.data.phone},
        ${patientpayload.data.email},
        ${patientpayload.data.address_line},
        ${patientpayload.data.city},
        ${patientpayload.data.state},
        ${patientpayload.data.postal_code},
        ${patientpayload.data.country},
        ${patientpayload.data.marital_status ?? null},
        ${patientpayload.data.deceased},
        ${patientpayload.data.deceased ? patientpayload.data.deceasedDateTime : null}
    )
    RETURNING id, mrn, fhir_id, active, first_name, middle_name, last_name,
              birth_date, gender, phone, email, address_line, city, state,
              postal_code, country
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
    WHERE id = ${inserted.id}
    RETURNING *
`;

        // return NextResponse.json({ message: "Patient created", patient }, { status: 201 });


        if (patient) {
            return NextResponse.json({ message: "User created", user: patient }, { status: 201 })
        }

    } catch (error) {
        if (error instanceof NeonDbError) {
            if (error.code === "23505") {
                return NextResponse.json(
                    { error: "A patient with this email already exists." },
                    { status: 409 }
                );
            }
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        return NextResponse.json(error, { status: 400 });
    }
}