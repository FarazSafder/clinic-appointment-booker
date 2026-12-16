import { z } from "zod"

export const GENDERS = ["Male", "Female", "Other"] as const
export const MARITAL_STATUSES = [
    "Single",
    "Married",
    "Divorced",
    "Widowed",
    "Separated",
    "Unknown",
] as const
export const STATES = [
    "Punjab",
    "Sindh",
    "Khyber Pakhtunkhwa",
    "Balochistan",
    "Islamabad Capital Territory",
    "Gilgit-Baltistan",
    "Azad Jammu & Kashmir",
] as const

const namePattern = /^[a-zA-Z '-]+$/
const phonePattern = /^\+?\d{10,13}$/

export const patientFormSchema = z
    .object({
        first_name: z
            .string()
            .trim()
            .min(1, "First name is required")
            .regex(namePattern, { message: "Must contain only letters" }),
        middle_name: z
            .string()
            .trim()
            .refine((val) => val === "" || namePattern.test(val), {
                message: "Must contain only letters",
            })
            .optional(),
        last_name: z
            .string()
            .trim()
            .min(1, "Last name is required")
            .regex(namePattern, { message: "Must contain only letters" }),
        dob: z.date({ message: "Date of birth is required" }),
        gender: z.enum(GENDERS, { message: "Please select a gender" }),

        phone: z
            .string()
            .trim()
            .min(10, "Enter a valid phone number (minimum 10 digits)")
            .max(13, "Phone number must not exceed 13 digits")
            .regex(phonePattern, "Enter a valid phone number"),
        email: z
            .string()
            .trim()
            .min(1, "Email is required")
            .email("Enter a valid email address")
            .toLowerCase(),

        address_line: z
            .string()
            .trim()
            .min(1, "Address line is required")
            .max(250, "Address must be under 250 characters"),
        city: z.string().trim().min(2, "City name must be at least 2 characters").max(100, "City name must be 100 characters or fewer").regex(
            /^[\p{L}\p{M}]+(?:[\s.'’-][\p{L}\p{M}]+)*$/u,
            "Enter a valid city name"
        ),
        state: z.string().trim().min(1, "Please select a state"),
        postal_code: z
            .string()
            .trim()
            .min(1, "Postal code is required")
            .max(20, "Enter a valid postal code"),
        country: z.string().trim().min(2, "Country name must be at least 2 characters").max(60, "Country name must be 60 characters or fewer").regex(
            /^[\p{L}\p{M}]+(?:[\s.,'’()-]+[\p{L}\p{M}]+)*\)?$/u,
            "Enter a valid country name"
        ),

        marital_status: z.enum(MARITAL_STATUSES).optional(),
        deceased: z.boolean(),
        deceasedDateTime: z.string().optional(),
    })
    .superRefine((data, ctx) => {
        if (data.deceased && (!data.deceasedDateTime || data.deceasedDateTime.trim() === "")) {
            ctx.addIssue({
                code: "custom",
                path: ["deceasedDateTime"],
                message: "Deceased date is required",
            })
        }
    })

export type PatientFormValues = z.infer<typeof patientFormSchema>

export const PATIENT_STEPS: { title: string; fields: (keyof PatientFormValues)[] }[] = [
    { title: "Basic Info", fields: ["first_name", "middle_name", "last_name", "dob", "gender"] },
    { title: "Contact", fields: ["phone", "email"] },
    { title: "Address", fields: ["address_line", "city", "state", "postal_code", "country"] },
    { title: "Additional Info", fields: ["marital_status", "deceased", "deceasedDateTime"] },
]
