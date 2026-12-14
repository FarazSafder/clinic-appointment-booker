"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import {
    CalendarDays,
    Calendar as CalendarIcon,
    Check,
    ChevronsUpDown,
    Clock3,
    Plus,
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
import { cn } from "cn"
import { useGetPatient } from "@/features/secure/patient/hooks/patient-hooks"
import { Patient } from "@/features/secure/patient/types/patient-types"
import { useGetStaff } from "@/features/secure/staff/hooks/staff-hook"
import { StaffMember } from "@/features/secure/staff/types/staff-types"
import { useCreateAppointment, useGetAppointmentsTime } from "../hooks/use-appointments"
import { toast } from "react-toastify"
import { convertTo12Hour, convertTo24Hour } from "../services/convert-time"

const appointmentForm = z.object({
    patient_id: z.number({ message: "Please select a patient" }).int().positive("Please select a patient"),
    patient_name: z.string().trim().min(1, "Please select a patient"),
    patient_phone: z.string().trim().min(1, "Patient phone is required"),
    doctor_id: z.number({ message: "Please select a doctor" }).int().positive("Please select a doctor"),
    doctor: z.string({ message: "Please select a doctor" }).trim().min(1, "Please select a doctor"),
    date: z.date({ message: "Please select a date" }),
    start_time: z.string({ message: "Please select the Starting Time" }).min(1, "Please select a time slot"),
    duration: z.number({ message: "Please Enter the Duration" }).min(15, { message: "Appointment duration must be at least 15 minutes" }).int().positive("Duration must be greater than zero"),
    reason: z.string().trim().max(300, "Reason must be under 300 characters").optional(),
})

type AppointmentFormValues = z.infer<typeof appointmentForm>

const formatName = (person: { first_name: string; middle_name?: string | null; last_name: string }) =>
    [person.first_name, person.middle_name, person.last_name].filter(Boolean).join(" ")

const getInitials = (person: { first_name: string; last_name: string }) =>
    `${person.first_name?.[0] ?? ""}${person.last_name?.[0] ?? ""}`.toUpperCase()

export function NewAppointment() {
    const [open, setOpen] = useState(false)
    const [patientPopoverOpen, setPatientPopoverOpen] = useState(false)
    const [doctorPopoverOpen, setDoctorPopoverOpen] = useState(false)

    const [patientSearch, setPatientSearch] = useState("")
    const [debouncedPatientSearch, setDebouncedPatientSearch] = useState("")
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)

    const [doctorSearch, setDoctorSearch] = useState("")
    const [debouncedDoctorSearch, setDebouncedDoctorSearch] = useState("")
    const [selectedDoctor, setSelectedDoctor] = useState<StaffMember | null>(null)

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedPatientSearch(patientSearch.trim()), 250)
        return () => clearTimeout(timer)
    }, [patientSearch])

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedDoctorSearch(doctorSearch.trim()), 250)
        return () => clearTimeout(timer)
    }, [doctorSearch])

    const {
        control,
        register,
        handleSubmit,
        reset,
        setValue,
        clearErrors,
        formState: { errors },
    } = useForm<AppointmentFormValues>({
        resolver: zodResolver(appointmentForm),
        defaultValues: {
            patient_name: "",
            patient_phone: "",
            doctor: "",
            duration: 30,
            reason: "",
        },
        mode: "onBlur",
    })

    const doctorId = useWatch({ control, name: "doctor_id" })
    const doctor = useWatch({ control, name: "doctor" })
    const date = useWatch({ control, name: "date" })
    const formattedDate = date ? format(new Date(date), "yyyy-MM-dd") : undefined

    const { data: patientsData, isFetching: isFetchingPatients } = useGetPatient({
        page: 1,
        limit: 10,
        search: debouncedPatientSearch || undefined,
    })

    const { data: doctorsData, isFetching: isFetchingDoctors } = useGetStaff({
        page: 1,
        limit: 10,
        role: "Practitioner",
        search: debouncedDoctorSearch || undefined,
    })

    const { data: availableSlots, isFetching } = useGetAppointmentsTime({
        doctor_id: doctorId || undefined,
        date: formattedDate,
    })
    const { mutate: appointment, isPending } = useCreateAppointment()

    const resetAll = () => {
        reset()
        setSelectedPatient(null)
        setSelectedDoctor(null)
        setPatientSearch("")
        setDebouncedPatientSearch("")
        setDoctorSearch("")
        setDebouncedDoctorSearch("")
    }

    const handleSelectPatient = (patient: Patient) => {
        setSelectedPatient(patient)
        setValue("patient_id", patient.id, { shouldValidate: true })
        setValue("patient_name", formatName(patient), { shouldValidate: true })
        setValue("patient_phone", patient.phone, { shouldValidate: true })
        clearErrors(["patient_id", "patient_name", "patient_phone"])
        setPatientPopoverOpen(false)
    }

    const handleClearPatient = () => {
        setSelectedPatient(null)
        setValue("patient_id", 0)
        setValue("patient_name", "")
        setValue("patient_phone", "")
    }

    const handleSelectDoctor = (member: StaffMember) => {
        setSelectedDoctor(member)
        setValue("doctor_id", member.id, { shouldValidate: true })
        setValue("doctor", formatName(member), { shouldValidate: true })
        clearErrors(["doctor_id", "doctor"])
        setDoctorPopoverOpen(false)
    }

    const handleClearDoctor = () => {
        setSelectedDoctor(null)
        setValue("doctor_id", 0)
        setValue("doctor", "")
    }

    const handleCreate = (data: AppointmentFormValues) => {
        const app_data = {
            ...data,
            date: format(data.date, "yyyy-MM-dd"),
            start_time: convertTo24Hour(data.start_time),
        }

        appointment(app_data, {
            onSuccess: () => {
                setOpen(false)
                toast.success("Appointment Created")
                resetAll()
            },
            onError: (error) => {
                const errData = error.response?.data
                const message =
                    (typeof errData?.error === "string" ? errData.error : errData?.error?.[0]) ||
                    error.message ||
                    "Failed to create appointment"
                toast.error(message)
            },
        })
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen)
                if (!nextOpen) {
                    resetAll()
                }
            }}
        >
            <DialogTrigger
                render={
                    <Button type="button" className="gap-2 rounded-lg bg-sky-700 px-4 text-white shadow-sm hover:bg-sky-800 h-10 cursor-pointer">
                        <Plus className="size-4" aria-hidden="true" />
                        New Appointment
                    </Button>
                }
            />
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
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
                                    Find a patient and doctor, then choose an appointment time.
                                </p>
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
                                {/* Find Patient */}
                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="find-patient">
                                        Patient <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <Popover open={patientPopoverOpen} onOpenChange={setPatientPopoverOpen}>
                                        <PopoverTrigger
                                            render={
                                                <Button
                                                    id="find-patient"
                                                    type="button"
                                                    variant="outline"
                                                    className="h-auto min-h-10 w-full justify-between gap-2 rounded-lg border-slate-200 bg-white px-3 py-2 text-left font-normal hover:bg-white cursor-pointer"
                                                >
                                                    {selectedPatient ? (
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <Avatar className="size-6 shrink-0">
                                                                <AvatarFallback className="text-[11px] bg-sky-50 text-sky-700">
                                                                    {getInitials(selectedPatient)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex flex-wrap items-center gap-x-2 min-w-0">
                                                                <span className="font-medium text-slate-900 truncate">
                                                                    {formatName(selectedPatient)}
                                                                </span>
                                                                <span className="text-xs text-slate-500">
                                                                    {selectedPatient.mrn} · {selectedPatient.phone}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">Search patient by name, phone, or MRN...</span>
                                                    )}
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {selectedPatient && (
                                                            <span
                                                                role="button"
                                                                tabIndex={0}
                                                                aria-label="Clear selected patient"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleClearPatient()
                                                                }}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === "Enter" || e.key === " ") {
                                                                        e.preventDefault()
                                                                        e.stopPropagation()
                                                                        handleClearPatient()
                                                                    }
                                                                }}
                                                                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                                                            >
                                                                <X className="size-3.5" />
                                                            </span>
                                                        )}
                                                        <ChevronsUpDown className="size-4 text-slate-400" aria-hidden="true" />
                                                    </div>
                                                </Button>
                                            }
                                        />
                                        <PopoverContent align="start" className="w-(--anchor-width) p-2 gap-2">
                                            <div className="relative flex items-center">
                                                <Search className="pointer-events-none absolute left-2.5 size-4 text-slate-400" />
                                                <Input
                                                    value={patientSearch}
                                                    onChange={(e) => setPatientSearch(e.target.value)}
                                                    placeholder="Type name, phone, email, or MRN..."
                                                    className="h-9 pl-8 text-sm border-slate-200"
                                                    autoFocus
                                                />
                                            </div>
                                            <div className="max-h-52 overflow-y-auto flex flex-col gap-0.5">
                                                {isFetchingPatients ? (
                                                    <p className="py-4 text-center text-xs text-slate-500">Searching patients...</p>
                                                ) : (patientsData?.data?.length ?? 0) > 0 ? (
                                                    patientsData?.data.map((patient) => {
                                                        const isSelected = selectedPatient?.id === patient.id
                                                        return (
                                                            <button
                                                                key={patient.id}
                                                                type="button"
                                                                onClick={() => handleSelectPatient(patient)}
                                                                className={cn(
                                                                    "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer",
                                                                    isSelected ? "bg-sky-50 text-sky-900" : "hover:bg-slate-100/80"
                                                                )}
                                                            >
                                                                <Avatar className="size-7 shrink-0">
                                                                    <AvatarFallback className="text-xs bg-slate-100 text-slate-700">
                                                                        {getInitials(patient)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex flex-1 flex-col min-w-0">
                                                                    <span className="text-sm font-medium truncate">
                                                                        {formatName(patient)}
                                                                    </span>
                                                                    <span className="text-xs text-slate-500 truncate">
                                                                        {patient.mrn} · {patient.phone}
                                                                    </span>
                                                                </div>
                                                                {isSelected && <Check className="size-4 shrink-0 text-sky-700" />}
                                                            </button>
                                                        )
                                                    })
                                                ) : (
                                                    <p className="py-4 text-center text-xs text-slate-500">No patients found.</p>
                                                )}
                                            </div>
                                        </PopoverContent>
                                    </Popover>
                                    {(errors.patient_id || errors.patient_name) && (
                                        <FieldError errors={[errors.patient_id || errors.patient_name]} />
                                    )}
                                </Field>

                                {/* Find Doctor */}
                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="find-doctor">
                                        Doctor <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <Popover open={doctorPopoverOpen} onOpenChange={setDoctorPopoverOpen}>
                                        <PopoverTrigger
                                            render={
                                                <Button
                                                    id="find-doctor"
                                                    type="button"
                                                    variant="outline"
                                                    className="h-auto min-h-10 w-full justify-between gap-2 rounded-lg border-slate-200 bg-white px-3 py-2 text-left font-normal hover:bg-white cursor-pointer"
                                                >
                                                    {selectedDoctor ? (
                                                        <div className="flex items-center gap-2.5 min-w-0">
                                                            <Avatar className="size-6 shrink-0">
                                                                <AvatarFallback className="text-[11px] bg-sky-50 text-sky-700">
                                                                    {getInitials(selectedDoctor)}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="flex flex-wrap items-center gap-x-2 min-w-0">
                                                                <span className="font-medium text-slate-900 truncate">
                                                                    {formatName(selectedDoctor)}
                                                                </span>
                                                                <span className="text-xs text-slate-500 truncate">
                                                                    {selectedDoctor.email}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">Search doctor by name or email...</span>
                                                    )}
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {selectedDoctor && (
                                                            <span
                                                                role="button"
                                                                tabIndex={0}
                                                                aria-label="Clear selected doctor"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleClearDoctor()
                                                                }}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === "Enter" || e.key === " ") {
                                                                        e.preventDefault()
                                                                        e.stopPropagation()
                                                                        handleClearDoctor()
                                                                    }
                                                                }}
                                                                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                                                            >
                                                                <X className="size-3.5" />
                                                            </span>
                                                        )}
                                                        <ChevronsUpDown className="size-4 text-slate-400" aria-hidden="true" />
                                                    </div>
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
                                                ) : (doctorsData?.data?.length ?? 0) > 0 ? (
                                                    doctorsData?.data.map((member) => {
                                                        const isSelected = selectedDoctor?.id === member.id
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
                                                                        {getInitials(member)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex flex-1 flex-col min-w-0">
                                                                    <span className="text-sm font-medium truncate">
                                                                        {formatName(member)}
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
                                    <label className="text-sm font-medium text-slate-700" htmlFor="appointment-date">
                                        Date <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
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
                                    <label className="text-sm font-medium text-slate-700" htmlFor="start-time">
                                        Start time <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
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
                                                                const time12hour = convertTo12Hour(time)
                                                                return (
                                                                    <SelectItem key={time} value={time12hour}>
                                                                        {time12hour}
                                                                    </SelectItem>
                                                                )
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
                                    <label className="text-sm font-medium text-slate-700" htmlFor="duration">
                                        Duration <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <div className="relative">
                                        <Input
                                            id="duration"
                                            type="number"
                                            min={1}
                                            step={1}
                                            className="h-10 rounded-lg border-slate-200 bg-white pr-20 focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("duration", { valueAsNumber: true })}
                                        />
                                        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-400">
                                            minutes
                                        </span>
                                    </div>
                                    {errors.duration && <FieldError errors={[errors.duration]} />}
                                </Field>
                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="reason">
                                        Reason for visit
                                    </label>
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
                        <Button
                            type="button"
                            variant="outline"
                            className="rounded-lg cursor-pointer"
                            onClick={() => {
                                setOpen(false)
                                resetAll()
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                        >
                            {isPending ? "Booking…" : "Book appointment"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
