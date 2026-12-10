"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
    Check,
    HeartPulse,
    MapPin,
    Plus,
    UserPlus,
    UserRound,
} from "lucide-react"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/shared/components/ui/button"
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
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/shared/components/ui/select"
import { Textarea } from "@/shared/components/ui/textarea"
import { cn } from "cn"

const GENDERS = ["Male", "Female", "Other"] as const
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const

const namePattern = /^[a-zA-Z '-]+$/
const phonePattern = /^\+?\d{10,13}$/

const patientFormSchema = z.object({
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
    dob: z.string().min(1, "Date of birth is required"),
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
        .refine((val) => val === "" || z.string().email().safeParse(val).success, {
            message: "Enter a valid email address",
        })
        .optional(),
    city: z.string().trim().min(1, "City is required"),
    address: z.string().trim().max(250, "Address must be under 250 characters").optional(),

    blood_group: z.enum(BLOOD_GROUPS).optional(),
    emergency_contact: z
        .string()
        .trim()
        .refine((val) => val === "" || phonePattern.test(val), {
            message: "Enter a valid phone number (10–13 digits)",
        })
        .optional(),
    notes: z.string().trim().max(300, "Notes must be under 300 characters").optional(),
})

type PatientFormValues = z.infer<typeof patientFormSchema>

const STEPS: { title: string; fields: (keyof PatientFormValues)[] }[] = [
    { title: "Basic Info", fields: ["first_name", "middle_name", "last_name", "dob", "gender"] },
    { title: "Contact", fields: ["phone", "email", "city", "address"] },
    { title: "Medical Info", fields: ["blood_group", "emergency_contact", "notes"] },
]

export function NewPatient() {
    const [open, setOpen] = useState(false)
    const [step, setStep] = useState(0)

    const {
        control,
        register,
        handleSubmit,
        reset,
        trigger,
        formState: { errors },
    } = useForm<PatientFormValues>({
        resolver: zodResolver(patientFormSchema),
        defaultValues: {
            first_name: "",
            middle_name: "",
            last_name: "",
            dob: "",
            phone: "",
            email: "",
            city: "",
            address: "",
            emergency_contact: "",
            notes: "",
        },
        mode: "onBlur",
    })

    const isLastStep = step === STEPS.length - 1
    const today = new Date().toISOString().split("T")[0]

    const handleClose = () => {
        setOpen(false)
        setStep(0)
        reset()
    }

    const handleNext = async () => {
        const valid = await trigger(STEPS[step].fields)
        if (valid) {
            setStep((prev) => Math.min(STEPS.length - 1, prev + 1))
        }
    }

    const handleBack = () => {
        setStep((prev) => Math.max(0, prev - 1))
    }

    const handleStepClick = async (targetStep: number) => {
        if (targetStep === step) return
        if (targetStep < step) {
            setStep(targetStep)
            return
        }
        const valid = await trigger(STEPS[step].fields)
        if (valid) {
            setStep(targetStep)
        }
    }

    const handleCreate = (data: PatientFormValues) => {
        console.log("New patient payload:", data)
        handleClose()
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen)
                if (!nextOpen) {
                    setStep(0)
                    reset()
                }
            }}
        >
            <DialogTrigger
                render={
                    <Button
                        type="button"
                        className="gap-2 rounded-lg bg-sky-700 px-4 text-white shadow-sm hover:bg-sky-800 h-10 cursor-pointer"
                    >
                        <Plus className="size-4" aria-hidden="true" />
                        New Patient
                    </Button>
                }
            />
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
                <form onSubmit={handleSubmit(handleCreate)}>
                    <DialogHeader className="px-6 pt-5 pb-4">
                        <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                    <UserPlus className="size-5" aria-hidden="true" />
                                </div>
                                <div>
                                    <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                                        Add new patient
                                    </DialogTitle>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Complete the 3 steps to register a patient.
                                    </p>
                                </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 mr-6">
                                Step {step + 1} of {STEPS.length}
                            </span>
                        </div>
                    </DialogHeader>

                    {/* Stepper Bar */}
                    <div className="border-y border-slate-100 bg-slate-50/70 px-6 py-3">
                        <div className="flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap">
                            {STEPS.map((s, idx) => {
                                const isDone = idx < step
                                const isActive = idx === step
                                return (
                                    <div key={s.title} className={cn("flex items-center gap-2", idx < STEPS.length - 1 && "flex-1")}>
                                        <button
                                            type="button"
                                            onClick={() => handleStepClick(idx)}
                                            className={cn(
                                                "flex items-center gap-2 text-xs font-medium transition-colors cursor-pointer",
                                                isActive && "font-semibold text-sky-700",
                                                isDone && "text-slate-800",
                                                !isActive && !isDone && "text-slate-400"
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                                                    isDone && "bg-emerald-600 text-white",
                                                    isActive && "bg-sky-700 text-white ring-2 ring-sky-500/25",
                                                    !isActive && !isDone && "border border-slate-300 bg-white text-slate-500"
                                                )}
                                            >
                                                {isDone ? <Check className="size-3.5" /> : idx + 1}
                                            </span>
                                            <span>{s.title}</span>
                                        </button>
                                        {idx < STEPS.length - 1 && (
                                            <div
                                                className={cn(
                                                    "h-px flex-1 min-w-4 transition-colors",
                                                    isDone ? "bg-emerald-500/50" : "bg-slate-200"
                                                )}
                                            />
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                    <div className="px-6 py-5">
                        {/* Step 1: Basic Info */}
                        {step === 0 && (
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
                                        <Input
                                            id="patient-dob"
                                            type="date"
                                            max={today}
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("dob")}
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
                                                    <SelectTrigger id="patient-gender" className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white">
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
                        )}

                        {/* Step 2: Contact Details */}
                        {step === 1 && (
                            <section aria-labelledby="patient-contact-heading">
                                <div className="mb-3 flex items-center gap-2">
                                    <MapPin className="size-4 text-sky-700" aria-hidden="true" />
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
                                            Email address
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

                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-city">
                                            City <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        <Input
                                            id="patient-city"
                                            autoComplete="address-level2"
                                            placeholder="Karachi"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("city")}
                                        />
                                        {errors.city && <FieldError errors={[errors.city]} />}
                                    </Field>

                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-address">
                                            Street address
                                        </label>
                                        <Input
                                            id="patient-address"
                                            autoComplete="street-address"
                                            placeholder="Block 4, Clifton"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("address")}
                                        />
                                        {errors.address && <FieldError errors={[errors.address]} />}
                                    </Field>
                                </FieldGroup>
                            </section>
                        )}

                        {/* Step 3: Medical Info */}
                        {step === 2 && (
                            <section aria-labelledby="patient-medical-heading">
                                <div className="mb-3 flex items-center gap-2">
                                    <HeartPulse className="size-4 text-sky-700" aria-hidden="true" />
                                    <h3
                                        id="patient-medical-heading"
                                        className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                    >
                                        Medical &amp; emergency info
                                    </h3>
                                </div>
                                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-blood-group">
                                            Blood group
                                        </label>
                                        <Controller
                                            control={control}
                                            name="blood_group"
                                            render={({ field }) => (
                                                <Select value={field.value ?? null} onValueChange={field.onChange}>
                                                    <SelectTrigger id="patient-blood-group" className="data-[size=default]:h-10 w-full rounded-lg border-slate-200 bg-white">
                                                        <SelectValue placeholder="Select blood group" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectGroup>
                                                            {BLOOD_GROUPS.map((bg) => (
                                                                <SelectItem key={bg} value={bg}>
                                                                    {bg}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectGroup>
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                        {errors.blood_group && <FieldError errors={[errors.blood_group]} />}
                                    </Field>

                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-emergency-contact">
                                            Emergency contact
                                        </label>
                                        <Input
                                            id="patient-emergency-contact"
                                            type="tel"
                                            inputMode="tel"
                                            placeholder="+923217654321"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("emergency_contact")}
                                        />
                                        {errors.emergency_contact && <FieldError errors={[errors.emergency_contact]} />}
                                    </Field>

                                    <Field className="sm:col-span-2">
                                        <label className="text-sm font-medium text-slate-700" htmlFor="patient-notes">
                                            Allergies / Medical notes
                                        </label>
                                        <Textarea
                                            id="patient-notes"
                                            rows={3}
                                            placeholder="Known allergies, chronic conditions, or special notes..."
                                            className="resize-none rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("notes")}
                                        />
                                        {errors.notes && <FieldError errors={[errors.notes]} />}
                                    </Field>
                                </FieldGroup>
                            </section>
                        )}
                    </div>

                    <DialogFooter className="border-t border-slate-100 bg-slate-50/80 mx-2 my-2 sm:justify-between">
                        {step === 0 ? (
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg cursor-pointer"
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg cursor-pointer"
                                onClick={handleBack}
                            >
                                ← Back
                            </Button>
                        )}

                        {!isLastStep ? (
                            <Button
                                type="button"
                                className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                                onClick={handleNext}
                            >
                                Next →
                            </Button>
                        ) : (
                            <Button
                                type="submit"
                                className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                            >
                                Create patient
                            </Button>
                        )}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
