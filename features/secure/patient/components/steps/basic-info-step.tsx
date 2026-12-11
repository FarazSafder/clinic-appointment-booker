"use client"

import { format } from "date-fns"
import { Calendar as CalendarIcon, UserRound } from "lucide-react"
import { useState } from "react"
import { Controller, useFormContext } from "react-hook-form"

import { Button } from "@/shared/components/ui/button"
import { Calendar } from "@/shared/components/ui/calendar"
import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import { GENDERS, PatientFormValues } from "../../schemas/patient-schema"

export function BasicInfoStep() {
    const [dobOpen, setDobOpen] = useState(false)
    const {
        control,
        register,
        formState: { errors },
    } = useFormContext<PatientFormValues>()

    return (
        <section aria-labelledby="patient-basic-heading">
            <div className="mb-3 flex items-center gap-2">
                <UserRound className="size-4 text-sky-700" aria-hidden="true" />
                <h3
                    id="patient-basic-heading"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                >
                    Personal information
                </h3>
            </div>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
                    <Field>
                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-first-name">
                            First name <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <Input
                            id="patient-first-name"
                            autoComplete="given-name"
                            placeholder="Ayesha"
                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                            {...register("first_name")}
                        />
                        {errors.first_name && <FieldError errors={[errors.first_name]} />}
                    </Field>

                    <Field>
                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-middle-name">
                            Middle name
                        </label>
                        <Input
                            id="patient-middle-name"
                            autoComplete="additional-name"
                            placeholder="Optional"
                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                            {...register("middle_name")}
                        />
                        {errors.middle_name && <FieldError errors={[errors.middle_name]} />}
                    </Field>

                    <Field>
                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-last-name">
                            Last name <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <Input
                            id="patient-last-name"
                            autoComplete="family-name"
                            placeholder="Khan"
                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                            {...register("last_name")}
                        />
                        {errors.last_name && <FieldError errors={[errors.last_name]} />}
                    </Field>
                </div>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-dob">
                        Date of birth <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Controller
                        control={control}
                        name="dob"
                        render={({ field }) => (
                            <Popover open={dobOpen} onOpenChange={setDobOpen}>
                                <PopoverTrigger
                                    render={
                                        <Button
                                            id="patient-dob"
                                            type="button"
                                            variant="outline"
                                            data-empty={!field.value}
                                            className="h-10 w-full justify-between rounded-lg border-slate-200 bg-white text-left font-normal data-[empty=true]:text-slate-400 cursor-pointer"
                                        >
                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                            <CalendarIcon className="size-4 text-slate-500" aria-hidden="true" />
                                        </Button>
                                    }
                                />
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        captionLayout="dropdown"
                                        selected={field.value}
                                        onSelect={(date) => {
                                            field.onChange(date)
                                            if (date) setDobOpen(false)
                                        }}
                                        defaultMonth={field.value}
                                        startMonth={new Date(1900, 0)}
                                        endMonth={new Date()}
                                        disabled={{ after: new Date() }}
                                    />
                                </PopoverContent>
                            </Popover>
                        )}
                    />
                    {errors.dob && <FieldError errors={[errors.dob]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-gender">
                        Gender <span className="text-red-500" aria-hidden="true">*</span>
                    </label>
                    <Controller
                        control={control}
                        name="gender"
                        render={({ field }) => (
                            <Select value={field.value ?? null} onValueChange={field.onChange}>
                                <SelectTrigger
                                    id="patient-gender"
                                    className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white"
                                >
                                    <SelectValue placeholder="Select gender" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {GENDERS.map((g) => (
                                            <SelectItem key={g} value={g}>
                                                {g}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.gender && <FieldError errors={[errors.gender]} />}
                </Field>
            </FieldGroup>
        </section>
    )
}
