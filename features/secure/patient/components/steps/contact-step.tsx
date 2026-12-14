"use client"

import { Phone } from "lucide-react"
import { useFormContext } from "react-hook-form"

import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { PatientFormValues } from "../../schemas/patient-schema"

export function ContactStep() {
    const {
        register,
        trigger,
        formState: { errors },
    } = useFormContext<PatientFormValues>()

    return (
        <section aria-labelledby="patient-contact-heading">
            <div className="mb-3 flex items-center gap-2">
                <Phone className="size-4 text-sky-700" aria-hidden="true" />
                <h3
                    id="patient-contact-heading"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                >
                    Contact details
                </h3>
            </div>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-phone">
                        Phone number <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="+923001234567"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("phone", { onBlur: () => trigger("phone") })}
                    />
                    {errors.phone && <FieldError errors={[errors.phone]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-email">
                        Email address <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-email"
                        type="email"
                        autoComplete="email"
                        placeholder="ayesha@example.com"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("email")}
                    />
                    {errors.email && <FieldError errors={[errors.email]} />}
                </Field>
            </FieldGroup>
        </section>
    )
}
