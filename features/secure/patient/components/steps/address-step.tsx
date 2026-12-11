"use client"

import { MapPin } from "lucide-react"
import { Controller, useFormContext } from "react-hook-form"

import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import { PatientFormValues, STATES } from "../../schemas/patient-schema"

export function AddressStep() {
    const {
        control,
        register,
        formState: { errors },
    } = useFormContext<PatientFormValues>()

    return (
        <section aria-labelledby="patient-address-heading">
            <div className="mb-3 flex items-center gap-2">
                <MapPin className="size-4 text-sky-700" aria-hidden="true" />
                <h3
                    id="patient-address-heading"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                >
                    Address details
                </h3>
            </div>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-address-line">
                        Address Line <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-address-line"
                        autoComplete="street-address"
                        placeholder="Test address"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("address_line")}
                    />
                    <p className="text-xs text-slate-500">Street address, apt, suite, etc.</p>
                    {errors.address_line && <FieldError errors={[errors.address_line]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-city">
                        City <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-city"
                        autoComplete="address-level2"
                        placeholder="Lahore"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("city")}
                    />
                    <p className="text-xs text-slate-500">City or town name</p>
                    {errors.city && <FieldError errors={[errors.city]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-state">
                        State <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Controller
                        control={control}
                        name="state"
                        render={({ field }) => (
                            <Select value={field.value || null} onValueChange={field.onChange}>
                                <SelectTrigger
                                    id="patient-state"
                                    className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white"
                                >
                                    <SelectValue placeholder="Select state" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {STATES.map((st) => (
                                            <SelectItem key={st} value={st}>
                                                {st}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    <p className="text-xs text-slate-500">State or province</p>
                    {errors.state && <FieldError errors={[errors.state]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-postal-code">
                        Postal Code <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-postal-code"
                        autoComplete="postal-code"
                        placeholder="54950"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("postal_code")}
                    />
                    <p className="text-xs text-slate-500">ZIP or postal code</p>
                    {errors.postal_code && <FieldError errors={[errors.postal_code]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-country">
                        Country <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Input
                        id="patient-country"
                        autoComplete="country-name"
                        placeholder="Pakistan"
                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                        {...register("country")}
                    />
                    <p className="text-xs text-slate-500">Country of residence</p>
                    {errors.country && <FieldError errors={[errors.country]} />}
                </Field>
            </FieldGroup>
        </section>
    )
}
