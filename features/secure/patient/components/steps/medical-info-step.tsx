"use client"

import { format } from "date-fns"
import { Calendar as CalendarIcon, ClipboardList } from "lucide-react"
import { useState } from "react"
import { Controller, useFormContext, useWatch } from "react-hook-form"

import { Button } from "@/shared/components/ui/button"
import { Calendar } from "@/shared/components/ui/calendar"
import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import { cn } from "cn"
import { MARITAL_STATUSES, PatientFormValues } from "../../schemas/patient-schema"

export function MedicalInfoStep() {
    const [dateOpen, setDateOpen] = useState(false)
    const {
        control,
        setValue,
        clearErrors,
        formState: { errors },
    } = useFormContext<PatientFormValues>()

    const isDeceased = useWatch({ control, name: "deceased" })
    const deceasedDate = useWatch({ control, name: "deceasedDateTime" }) || ""
    const selectedDate = deceasedDate ? new Date(`${deceasedDate}T00:00:00`) : undefined

    const handleDateSelect = (date: Date | undefined) => {
        if (!date) return
        setValue("deceasedDateTime", format(date, "yyyy-MM-dd"), { shouldValidate: true })
        setDateOpen(false)
    }

    return (
        <section aria-labelledby="patient-additional-heading">
            <div className="mb-3 flex items-center gap-2">
                <ClipboardList className="size-4 text-sky-700" aria-hidden="true" />
                <h3
                    id="patient-additional-heading"
                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                >
                    Additional information
                </h3>
            </div>
            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-marital-status">
                        Marital status
                    </label>
                    <Controller
                        control={control}
                        name="marital_status"
                        render={({ field }) => (
                            <Select value={field.value ?? null} onValueChange={field.onChange}>
                                <SelectTrigger
                                    id="patient-marital-status"
                                    className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white"
                                >
                                    <SelectValue placeholder="Select marital status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {MARITAL_STATUSES.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {status}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        )}
                    />
                    {errors.marital_status && <FieldError errors={[errors.marital_status]} />}
                </Field>

                <Field>
                    <label className="text-sm font-medium text-slate-700">
                        Deceased
                    </label>
                    <Controller
                        control={control}
                        name="deceased"
                        render={({ field }) => (
                            <div className="grid h-10 grid-cols-2 gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        field.onChange(false)
                                        setValue("deceasedDateTime", "")
                                        clearErrors("deceasedDateTime")
                                    }}
                                    aria-pressed={!field.value}
                                    className={cn(
                                        "rounded-lg border text-sm font-medium transition-colors cursor-pointer",
                                        !field.value
                                            ? "border-sky-600 bg-sky-50 text-sky-800 ring-1 ring-sky-600/20"
                                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                    )}
                                >
                                    No
                                </button>
                                <button
                                    type="button"
                                    onClick={() => field.onChange(true)}
                                    aria-pressed={field.value}
                                    className={cn(
                                        "rounded-lg border text-sm font-medium transition-colors cursor-pointer",
                                        field.value
                                            ? "border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500/20"
                                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                    )}
                                >
                                    Yes
                                </button>
                            </div>
                        )}
                    />
                </Field>

                {isDeceased && (
                    <Field className="sm:col-span-2">
                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-deceased-date">
                            Deceased date <span className="text-red-500" aria-hidden="true">*</span>
                        </label>
                        <Popover open={dateOpen} onOpenChange={setDateOpen}>
                            <PopoverTrigger
                                render={
                                    <Button
                                        id="patient-deceased-date"
                                        type="button"
                                        variant="outline"
                                        data-empty={!selectedDate}
                                        className="h-10 w-full justify-between rounded-lg border-slate-200 bg-white text-left font-normal data-[empty=true]:text-slate-400 cursor-pointer"
                                    >
                                        {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                                        <CalendarIcon className="size-4 text-slate-500" aria-hidden="true" />
                                    </Button>
                                }
                            />
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    captionLayout="dropdown"
                                    selected={selectedDate}
                                    onSelect={handleDateSelect}
                                    defaultMonth={selectedDate}
                                    startMonth={new Date(1900, 0)}
                                    endMonth={new Date()}
                                    disabled={{ after: new Date() }}
                                />
                            </PopoverContent>
                        </Popover>
                        {errors.deceasedDateTime && <FieldError errors={[errors.deceasedDateTime]} />}
                    </Field>
                )}
            </FieldGroup>
        </section>
    )
}
