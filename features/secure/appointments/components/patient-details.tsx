"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import {
    CalendarDays,
    Calendar as CalendarIcon,
    Check,
    ChevronsUpDown,
    Clock3,
    Hash,
    Lock,
    Search,
    Stethoscope,
    UserRound,
    X,
} from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { useEffect, useState } from "react"
import { z } from "zod"

import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar"
import { Button } from "@/shared/components/ui/button"
import { Calendar } from "@/shared/components/ui/calendar"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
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
import { useGetStaff } from "@/features/secure/staff/hooks/staff-hook"
import { StaffMember } from "@/features/secure/staff/types/staff-types"
import {
    useGetAppointmentsTime,
    useUpdateAppointment,
    useUpdateStatus,
    useUserDetail,
} from "../hooks/use-appointments"
import { toast } from "react-toastify"
import { convertTo12Hour, convertTo24Hour } from "../services/convert-time"
import type { AppointmentStatus, PatientDetailsProps } from "../types/appointments-types"
import { cn } from "cn"
import { EditAppointmentSkeleton } from "./patient-details-skeleton"

const appointmentForm = z.object({
    patient_name: z.string().trim().min(1, "Name is required"),
    patient_phone: z.string().trim().optional(),
    doctor_id: z.number({ message: "Please select a doctor" }).int().positive("Please select a doctor"),
    doctor: z.string().trim().min(1, "Please select a doctor"),
    date: z.date({ message: "Please select a date" }),
    start_time: z.string({ message: "Please select the Starting Time" }).min(1, "Please select a time slot"),
    duration: z.number({ message: "Please Enter the Duration" }).min(15, { message: "Appointment duration must be at least 15 minutes" }).int().positive("Duration must be greater than zero"),
    reason: z.string().trim().max(300, "Reason must be under 300 characters").optional(),
})

type AppointmentFormValues = z.infer<typeof appointmentForm>

const formatStaffName = (person: { first_name: string; middle_name?: string | null; last_name: string }) =>
    [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(" ")

const getNameInitials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] ?? "")
        .join("")
        .toUpperCase() || "?"

export default function PatientDetails({ id, onClose }: PatientDetailsProps) {
    const [doctorPopoverOpen, setDoctorPopoverOpen] = useState(false)
    const [doctorSearch, setDoctorSearch] = useState("")
    const [debouncedDoctorSearch, setDebouncedDoctorSearch] = useState("")

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedDoctorSearch(doctorSearch.trim()), 250)
        return () => clearTimeout(timer)
    }, [doctorSearch])

    const { data: patient, isLoading } = useUserDetail(id!)
    const { data: practitionersData, isFetching: isFetchingDoctors } = useGetStaff({
        page: 1,
        limit: 10,
        role: "Practitioner",
        search: debouncedDoctorSearch || undefined,
    })

    const { control, register, handleSubmit, reset, setValue, clearErrors, formState: { errors } } = useForm<AppointmentFormValues>({
        resolver: zodResolver(appointmentForm),
        defaultValues: {
            patient_name: "",
            patient_phone: "",
            doctor: "",
            duration: 30,
            reason: "",
        },
        mode: "onBlur"
    })

    useEffect(() => {
        if (patient) {
            const parsedDate = patient.date
                ? new Date(patient.date.includes("T") ? patient.date : `${patient.date}T00:00:00`)
                : undefined
            reset({
                patient_name: patient.patient_name ?? "",
                patient_phone: patient.patient_phone ?? "",
                doctor_id: patient.doctor_id,
                doctor: patient.doctor ?? "",
                date: parsedDate,
                start_time: patient.start_time ? convertTo12Hour(patient.start_time) : "",
                duration: patient.duration ?? 30,
                reason: patient.reason ?? "",
            })
        }
    }, [patient, reset])

    const doctorId = useWatch({ control, name: "doctor_id" })
    const doctor = useWatch({ control, name: "doctor" })
    const date = useWatch({ control, name: "date" })

    const formattedDate = date ? format(new Date(date), "yyyy-MM-dd") : undefined

    const { data: availableSlots, isFetching } = useGetAppointmentsTime({
        doctor_id: doctorId || patient?.doctor_id,
        date: formattedDate,
        appointment_id: id ?? undefined,
    })

    const { mutate: updateAppointment, isPending: isUpdating } = useUpdateAppointment()
    const { mutate: updateStatus, isPending: isStatusUpdating } = useUpdateStatus()

    const isPending = isUpdating || isStatusUpdating

    // Available slots + current appointment slot if doctor and date match
    const currentSlot12 = patient?.start_time ? convertTo12Hour(patient.start_time) : null
    const patientDateStr = patient?.date
        ? format(new Date(patient.date.includes("T") ? patient.date : `${patient.date}T00:00:00`), "yyyy-MM-dd")
        : null
    const isCurrentDocAndDate = patient && (doctorId ?? patient.doctor_id) === patient.doctor_id && formattedDate === patientDateStr
    const slots = (availableSlots?.available_slots ?? []).map(convertTo12Hour)
    if (isCurrentDocAndDate && currentSlot12 && !slots.includes(currentSlot12)) {
        slots.push(currentSlot12)
        slots.sort((a, b) => convertTo24Hour(a).localeCompare(convertTo24Hour(b)))
    }

    const handleSelectDoctor = (member: StaffMember) => {
        setValue("doctor_id", member.id, { shouldValidate: true })
        setValue("doctor", formatStaffName(member), { shouldValidate: true })
        clearErrors(["doctor_id", "doctor"])
        setDoctorPopoverOpen(false)
    }

    const handleUpdate = (data: AppointmentFormValues) => {
        if (!id) return

        const app_data = {
            ...data,
            date: format(data.date, "yyyy-MM-dd"),
            start_time: convertTo24Hour(data.start_time),
        }

        updateAppointment(
            { id, data: app_data },
            {
                onSuccess: () => {
                    toast.success("Appointment updated successfully")
                    onClose()
                },
                onError: (error) => {
                    const message =
                        error.response?.data?.error ||
                        error.message ||
                        "Failed to update appointment"
                    toast.error(message)
                },
            }
        )
    }

    const handleStatusChange = (status: AppointmentStatus) => {
        if (!id) return

        updateStatus(
            { id, status },
            {
                onSuccess: () => {
                    toast.success(`Appointment marked as ${status}`)
                    onClose()
                },
                onError: () => toast.error("Could not update appointment status"),
            }
        )
    }

    return (
        <Dialog
            open={id !== null}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    reset()
                    onClose()
                }
            }}
        >
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
                {isLoading ? (
                    <EditAppointmentSkeleton />
                ) : patient ? (
                    <form onSubmit={handleSubmit(handleUpdate)}>
                        <DialogHeader className="px-6 pt-5">
                            <div className="flex items-start gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                    <CalendarDays className="size-5" aria-hidden="true" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                                        Edit appointment
                                    </DialogTitle>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Update patient details and choose an appointment time.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span
                                        className={cn(
                                            "inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium",
                                            patient.status === "Completed" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
                                            patient.status === "Cancelled" && "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
                                            patient.status === "Booked" && "bg-sky-50 text-sky-700 ring-1 ring-sky-200"
                                        )}
                                    >
                                        {patient.status}
                                    </span>
                                    <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                        <Hash className="size-3" aria-hidden="true" />
                                        {id ?? "—"}
                                    </div>
                                </div>
                            </div>
                        </DialogHeader>

                        <div className="space-y-6 px-6 py-5">
                            <section aria-labelledby="appointment-patient-heading">
                                <div className="mb-3 flex items-center gap-2">
                                    <UserRound className="size-4 text-sky-700" aria-hidden="true" />
                                    <h3 id="appointment-patient-heading" className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                                        Patient &amp; doctor
                                    </h3>
                                </div>
                                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                    {/* Locked Patient Display (not editable) */}
                                    <Field className="sm:col-span-2">
                                        <label className="text-sm font-medium text-slate-700">
                                            Patient
                                        </label>
                                        <div className="flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <Avatar className="size-6 shrink-0">
                                                    <AvatarFallback className="text-[11px] bg-sky-50 text-sky-700">
                                                        {getNameInitials(patient.patient_name || "")}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-wrap items-center gap-x-2 min-w-0">
                                                    <span className="text-sm font-medium text-slate-900 truncate">
                                                        {patient.patient_name}
                                                    </span>
                                                    {/* {patient.patient_phone && (
                                                        <span className="text-xs text-slate-500">
                                                            {patient.patient_phone}
                                                        </span>
                                                    )} */}
                                                </div>
                                            </div>
                                            <Lock className="size-3.5 shrink-0 text-slate-400" aria-label="Patient cannot be changed" />
                                        </div>
                                    </Field>

                                    {/* Searchable Doctor Picker */}
                                    <Field className="sm:col-span-2">
                                        <label className="text-sm font-medium text-slate-700" htmlFor="edit-find-doctor">
                                            Doctor <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        <Popover open={doctorPopoverOpen} onOpenChange={setDoctorPopoverOpen}>
                                            <PopoverTrigger
                                                render={
                                                    <Button
                                                        id="edit-find-doctor"
                                                        type="button"
                                                        variant="outline"
                                                        className="h-auto min-h-10 w-full justify-between gap-2 rounded-lg border-slate-200 bg-white px-3 py-2 text-left font-normal hover:bg-white cursor-pointer"
                                                    >
                                                        {doctor ? (
                                                            <div className="flex items-center gap-2.5 min-w-0">
                                                                <Avatar className="size-6 shrink-0">
                                                                    <AvatarFallback className="text-[11px] bg-sky-50 text-sky-700">
                                                                        {getNameInitials(doctor)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <span className="font-medium text-slate-900 truncate">
                                                                    {doctor}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400">Search doctor by name or email...</span>
                                                        )}
                                                        <ChevronsUpDown className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
                                                    </Button>
                                                }
                                            />
                                            <PopoverContent align="start" className="w-(--anchor-width) p-2 gap-2">
                                                <div className="relative flex items-center">
                                                    <Search className="pointer-events-none absolute left-2.5 size-4 text-slate-400" />
                                                    <Input
                                                        value={doctorSearch}
                                                        onChange={(e) => setDoctorSearch(e.target.value)}
                                                        placeholder="Type doctor name, email, or phone..."
                                                        className="h-9 pl-8 text-sm border-slate-200"
                                                        autoFocus
                                                    />
                                                </div>
                                                <div className="max-h-52 overflow-y-auto flex flex-col gap-0.5">
                                                    {isFetchingDoctors ? (
                                                        <p className="py-4 text-center text-xs text-slate-500">Searching doctors...</p>
                                                    ) : (practitionersData?.data?.length ?? 0) > 0 ? (
                                                        practitionersData?.data.map((member) => {
                                                            const memberName = formatStaffName(member)
                                                            const isSelected = doctorId === member.id
                                                            return (
                                                                <button
                                                                    key={member.id}
                                                                    type="button"
                                                                    onClick={() => handleSelectDoctor(member)}
                                                                    className={cn(
                                                                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer",
                                                                        isSelected ? "bg-sky-50 text-sky-900" : "hover:bg-slate-100/80"
                                                                    )}
                                                                >
                                                                    <Avatar className="size-7 shrink-0">
                                                                        <AvatarFallback className="text-xs bg-slate-100 text-slate-700">
                                                                            {getNameInitials(memberName)}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <div className="flex flex-1 flex-col min-w-0">
                                                                        <span className="text-sm font-medium truncate">
                                                                            {memberName}
                                                                        </span>
                                                                        <span className="text-xs text-slate-500 truncate">
                                                                            {member.email}
                                                                            {member.phone ? ` · ${member.phone}` : ""}
                                                                        </span>
                                                                    </div>
                                                                    {isSelected && <Check className="size-4 shrink-0 text-sky-700" />}
                                                                </button>
                                                            )
                                                        })
                                                    ) : (
                                                        <p className="py-4 text-center text-xs text-slate-500">
                                                            No practitioners found.
                                                        </p>
                                                    )}
                                                </div>
                                            </PopoverContent>
                                        </Popover>
                                        {(errors.doctor_id || errors.doctor) && (
                                            <FieldError errors={[errors.doctor_id || errors.doctor]} />
                                        )}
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
                                                                // disabled={patient.status !== "Booked"}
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
                                                <Select
                                                    value={field.value ?? null}
                                                    onValueChange={field.onChange}
                                                // disabled={patient.status !== "Booked"}
                                                >
                                                    <SelectTrigger id="start-time" className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white">
                                                        <SelectValue placeholder="Choose a time" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectGroup>
                                                            <SelectLabel className="flex items-center gap-2">
                                                                <Clock3 className="size-3.5" aria-hidden="true" />
                                                                Available times
                                                            </SelectLabel>
                                                            {slots.length > 0 ? (
                                                                slots.map((time) => (
                                                                    <SelectItem key={time} value={time}>
                                                                        {time}
                                                                    </SelectItem>
                                                                ))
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
                                            <Input
                                                id="duration"
                                                type="number"
                                                min={15}
                                                step={1}
                                                // disabled={patient.status !== "Booked"}
                                                className="h-10 rounded-lg border-slate-200 bg-white pr-20 focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                                {...register("duration", { valueAsNumber: true })}
                                            />
                                            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-400">minutes</span>
                                        </div>
                                        {errors.duration && <FieldError errors={[errors.duration]} />}
                                    </Field>
                                    <Field className="sm:col-span-2">
                                        <label className="text-sm font-medium text-slate-700" htmlFor="edit-reason">Reason for visit</label>
                                        <Textarea
                                            id="edit-reason"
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

                        <DialogFooter className="border-t border-slate-100 bg-slate-50/80 px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-2 mx-1 my-2">
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                {/* {patient.status === "Booked" && ( */}
                                <>
                                    {patient.status !== "Booked" && <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isPending}
                                        className="gap-2 rounded-lg border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 hover:text-sky-800"
                                        onClick={() => handleStatusChange("Booked")}
                                    >

                                        <Lock className="size-4" aria-hidden="true" />
                                        Booked
                                    </Button>
                                    }

                                    {patient.status !== "Completed" &&
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={isPending}
                                            className="gap-2 rounded-lg border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800"
                                            onClick={() => handleStatusChange("Completed")}
                                        >
                                            <Check className="size-4" aria-hidden="true" />
                                            Completed
                                        </Button>
                                    }
                                    {patient.status !== "Cancelled" &&
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={isPending}
                                            className="gap-2 rounded-lg border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 hover:text-rose-800"
                                            onClick={() => handleStatusChange("Cancelled")}
                                        >
                                            <X className="size-4" aria-hidden="true" />
                                            Cancelled
                                        </Button>
                                    }
                                </>
                                {/* )} */}
                            </div>
                            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                <Button type="button" variant="outline" className="rounded-lg" onClick={onClose}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isPending}
                                    className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800"
                                >
                                    {isUpdating ? "Saving…" : "Save changes"}
                                </Button>
                            </div>
                        </DialogFooter>
                    </form>
                ) : null}
            </DialogContent>
        </Dialog>
    )
}
