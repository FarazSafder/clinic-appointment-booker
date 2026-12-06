"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import {
    CalendarDays,
    Calendar as CalendarIcon,
    Clock3,
    Plus,
    Stethoscope,
    UserRound,
} from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useState } from "react"
import { z } from "zod"

import { Button } from "@/shared/components/ui/button"
import { Calendar } from "@/shared/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/shared/components/ui/dialog"
import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Textarea } from "@/shared/components/ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import { doctors } from "../constants/appointment-constant"
import { useCreateAppointment, useGetAppointmentsTime } from "../hooks/use-appointments"
import { toast } from "react-toastify"
import { convertTo12Hour, convertTo24Hour } from "../services/convert-time"

const appointmentForm = z.object({
    patient_name: z.string().regex(/^[a-zA-Z '-]+$/, { message: "Must contain only letters (a-z)" }).trim().min(1, "Name is required"),
    patient_phone: z.string().trim().min(10, "Enter a valid phone number(minimum 10 digits)").max(13, "Phone number must not exceed 13 digits").regex(/^\+?\d+$/, "Enter a valid phone number"),
    doctor: z.enum(doctors.map((doctor) => doctor.label) as [string, ...string[]], { message: "Please select a doctor" }),
    date: z.date({ message: "Please select a date" }),
    start_time: z.string({ message: "Please select the Starting Time" }).min(1, "Please select a time slot"),
    duration: z.number({ message: "Please Enter the Duration" }).min(15, { message: "Appointment duration must be at least 15 minutes" }).int().positive("Duration must be greater than zero"),
    reason: z.string().trim().max(300, "Reason must be under 300 characters").optional(),

})

type AppointmentFormValues = z.infer<typeof appointmentForm>

export function NewAppointment() {
    const [open, setOpen] = useState(false)
    const { control, register, handleSubmit, reset, trigger, formState: { errors } } = useForm<AppointmentFormValues>({
        resolver: zodResolver(appointmentForm),
        defaultValues: {
            patient_name: "",
            patient_phone: "",
            duration: 30,
            reason: "",
        },
        mode: "onBlur"
    })

    const doctor = useWatch({ control, name: "doctor" })
    const date = useWatch({ control, name: "date" })

    const formattedDate = date ? format(new Date(date), "yyyy-MM-dd") : undefined

    const { data: availableSlots, isFetching } = useGetAppointmentsTime({ doc: doctor, date: formattedDate })

    const { mutate: appointment, isPending } = useCreateAppointment()
    const handleCreate = (data: AppointmentFormValues) => {

        const app_data = {
            ...data,
            date: format(data.date, "yyyy-MM-dd"),
            start_time: convertTo24Hour(data.start_time)
        }

        appointment(app_data, {
            onSuccess: (response) => {
                setOpen(false)
                toast.success('Appointment Created')
                reset()
            },
            onError: (error) => {
                const errData = error.response?.data;
                const message =
                    (typeof errData?.error === "string" ? errData.error : errData?.error?.[0]) ||
                    error.message ||
                    "Failed to create appointment";
                toast.error(message);
            }
        })
        // reset()

    }

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => { setOpen(nextOpen); if (!nextOpen) { reset() } }}>
            <DialogTrigger
                render={
                    <Button type="button" className="gap-2 rounded-lg bg-sky-700 px-4 text-white shadow-sm hover:bg-sky-800 h-10">
                        <Plus className="size-4" aria-hidden="true" />
                        New Appointment
                    </Button>
                }
            />
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
                {/* <div className="h-1.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-400" /> */}
                <form onSubmit={handleSubmit(handleCreate)}>
                    <DialogHeader className="px-6 pt-5">
                        <div className="flex items-start gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                <CalendarDays className="size-5" aria-hidden="true" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                                    Create appointment
                                </DialogTitle>
                                <p className="mt-1 text-sm text-slate-500">
                                    Add patient details and choose an appointment time.
                                </p>
                            </div>
                        </div>
                    </DialogHeader>
                    <div className="space-y-6 px-6 py-5">
                        <section aria-labelledby="appointment-patient-heading">
                            <div className="mb-3 flex items-center gap-2">
                                <UserRound className="size-4 text-sky-700" aria-hidden="true" />
                                <h3 id="appointment-patient-heading" className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    Patient information
                                </h3>
                            </div>
                            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-name">Patient name <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <Input id="patient-name" autoComplete="name" placeholder="Enter patient name" className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20" {...register("patient_name")} />
                                    {errors.patient_name && <p className="text-sm text-red-600">{errors.patient_name.message}</p>}
                                </Field>
                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="patient-phone">Phone number <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <Input id="patient-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Enter phone number" className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20" {...register("patient_phone", { onBlur: () => trigger("patient_phone") })} />
                                    {errors.patient_phone && <p className="text-sm text-red-600">{errors.patient_phone.message}</p>}
                                </Field>
                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="doctor">Doctor <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <Controller
                                        control={control}
                                        name="doctor"
                                        render={({ field }) => (
                                            <Select value={field.value ?? null} onValueChange={field.onChange}>
                                                <SelectTrigger id="doctor" className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white">
                                                    <SelectValue placeholder="Choose a doctor" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        {doctors.slice(1).map((doctor) => (
                                                            <SelectItem key={doctor.value} value={doctor.label}>
                                                                {doctor.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />

                                    {errors.doctor && <FieldError errors={[errors.doctor]} />}
                                </Field>
                            </FieldGroup>
                        </section>

                        <section aria-labelledby="appointment-schedule-heading">
                            <div className="mb-3 flex items-center gap-2">
                                <Stethoscope className="size-4 text-sky-700" aria-hidden="true" />
                                <h3 id="appointment-schedule-heading" className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                    Appointment schedule
                                </h3>
                            </div>
                            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="appointment-date">Date <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <Controller
                                        control={control}
                                        name="date"
                                        render={({ field }) => (
                                            <Popover>
                                                <PopoverTrigger
                                                    render={
                                                        <Button
                                                            id="appointment-date"
                                                            type="button"
                                                            variant="outline"
                                                            data-empty={!field.value}
                                                            className="h-10 w-full justify-between rounded-lg border-slate-200 bg-white text-left font-normal data-[empty=true]:text-slate-400"
                                                        >
                                                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                            <CalendarIcon className="size-4 text-slate-500" aria-hidden="true" />
                                                        </Button>
                                                    }
                                                />
                                                <PopoverContent className="w-auto p-0" align="start">
                                                    <Calendar
                                                        mode="single"
                                                        selected={field.value}
                                                        onSelect={field.onChange}
                                                        defaultMonth={field.value}
                                                        disabled={{ dayOfWeek: [0] }}
                                                    />
                                                </PopoverContent>
                                            </Popover>
                                        )}
                                    />
                                    {errors.date && <FieldError errors={[errors.date]} />}
                                </Field>
                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="start-time">Start time <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <Controller
                                        control={control}
                                        name="start_time"
                                        render={({ field }) => (
                                            <Select value={field.value ?? null} onValueChange={field.onChange}>
                                                <SelectTrigger id="start-time" className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white">
                                                    <SelectValue placeholder="Choose a time" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectGroup>
                                                        <SelectLabel className="flex items-center gap-2">
                                                            <Clock3 className="size-3.5" aria-hidden="true" />
                                                            Available times
                                                        </SelectLabel>
                                                        {(availableSlots?.available_slots?.length ?? 0) > 0 ? (
                                                            availableSlots?.available_slots.map((time) => {
                                                                const time12hour = convertTo12Hour(time);
                                                                return (
                                                                    <SelectItem key={time} value={time12hour}>
                                                                        {time12hour}
                                                                    </SelectItem>
                                                                );
                                                            })
                                                        ) : (
                                                            <SelectItem value="no-slots" disabled>
                                                                {!date || !doctor
                                                                    ? "Please select a doctor and date"
                                                                    : isFetching
                                                                        ? "Loading available slots..."
                                                                        : "No slots available"}
                                                            </SelectItem>
                                                        )}
                                                    </SelectGroup>
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                    {errors.start_time && <FieldError errors={[errors.start_time]} />}
                                </Field>
                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="duration">Duration <span className="text-red-500" aria-hidden="true">*</span></label>
                                    <div className="relative">
                                        <Input id="duration" type="number" min={1} step={1} className="h-10 rounded-lg border-slate-200 bg-white pr-20 focus-visible:border-sky-500 focus-visible:ring-sky-500/20" {...register("duration", { valueAsNumber: true })} />
                                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-400">minutes</span>
                                    </div>
                                    {errors.duration && <FieldError errors={[errors.duration]} />}
                                </Field>
                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="reason">Reason for visit</label>
                                    <Textarea
                                        id="reason"
                                        rows={1}
                                        placeholder="Briefly describe symptoms or purpose of the visit..."
                                        className="min-h-10 resize-none rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                        {...register("reason")}
                                    />
                                    {errors.reason && <FieldError errors={[errors.reason]} />}
                                </Field>
                            </FieldGroup>
                        </section>
                    </div>

                    <DialogFooter className="border-t border-slate-100 bg-slate-50/80 mx-2 my-2">
                        <Button type="button" variant="outline" className="rounded-lg" onClick={() => { setOpen(false); reset() }}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending} className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800">
                            {isPending ? "Booking…" : "Book appointment"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
