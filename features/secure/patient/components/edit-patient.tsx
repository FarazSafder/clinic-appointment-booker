"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { Check, UserPen } from "lucide-react"
import { useEffect, useState } from "react"
import { FormProvider, useForm } from "react-hook-form"
import { toast } from "react-toastify"

import { Button } from "@/shared/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog"
import { cn } from "cn"
import { useUpdatePatient } from "../hooks/patient-hooks"
import {
    MARITAL_STATUSES,
    PATIENT_STEPS,
    patientFormSchema,
    PatientFormValues,
} from "../schemas/patient-schema"
import { Patient, UpdatePatientPayload } from "../types/patient-types"
import { AddressStep } from "./steps/address-step"
import { BasicInfoStep } from "./steps/basic-info-step"
import { ContactStep } from "./steps/contact-step"
import { MedicalInfoStep } from "./steps/medical-info-step"

interface EditPatientProps {
    patient: Patient | null
    onClose: () => void
}

function toDate(value: string | Date | undefined | null): Date | undefined {
    if (!value) return undefined
    const d = value instanceof Date ? value : new Date(value.includes("T") ? value : `${value}T00:00:00`)
    return Number.isNaN(d.getTime()) ? undefined : d
}

function toDateString(value: string | Date | undefined | null): string {
    const d = toDate(value)
    return d ? format(d, "yyyy-MM-dd") : ""
}

function isValidMaritalStatus(
    value: string | null | undefined
): value is (typeof MARITAL_STATUSES)[number] {
    return !!value && (MARITAL_STATUSES as readonly string[]).includes(value)
}

export function EditPatient({ patient, onClose }: EditPatientProps) {
    const [step, setStep] = useState(0)

    const form = useForm<PatientFormValues>({
        resolver: zodResolver(patientFormSchema),
        defaultValues: {
            first_name: "",
            middle_name: "",
            last_name: "",
            phone: "",
            email: "",
            address_line: "",
            city: "",
            state: "",
            postal_code: "",
            country: "Pakistan",
            deceased: false,
            deceasedDateTime: "",
        },
        mode: "onBlur",
    })

    const { handleSubmit, reset, trigger } = form
    const isLastStep = step === PATIENT_STEPS.length - 1

    useEffect(() => {
        if (patient) {
            reset({
                first_name: patient.first_name ?? "",
                middle_name: patient.middle_name ?? "",
                last_name: patient.last_name ?? "",
                dob: toDate(patient.birth_date),
                gender: patient.gender,
                phone: patient.phone ?? "",
                email: patient.email ?? "",
                address_line: patient.address_line ?? "",
                city: patient.city ?? "",
                state: patient.state ?? "",
                postal_code: patient.postal_code ?? "",
                country: patient.country ?? "Pakistan",
                marital_status: isValidMaritalStatus(patient.marital_status)
                    ? patient.marital_status
                    : undefined,
                deceased: Boolean(patient.deceased),
                deceasedDateTime: patient.deceased ? toDateString(patient.deceased_datetime) : "",
            })
            // setStep(0)
        }
    }, [patient, reset])

    const { mutate: updatePatient, isPending } = useUpdatePatient()

    const handleClose = () => {
        setStep(0)
        onClose()
    }

    const handleNext = async (e?: React.MouseEvent<HTMLButtonElement>) => {
        e?.preventDefault()
        const valid = await trigger(PATIENT_STEPS[step].fields)
        if (valid) {
            setStep((prev) => Math.min(PATIENT_STEPS.length - 1, prev + 1))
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
        const fieldsToValidate = PATIENT_STEPS.slice(step, targetStep).flatMap((s) => s.fields)
        const valid = await trigger(fieldsToValidate)
        if (valid) {
            setStep(targetStep)
        }
    }

    const handleUpdate = (data: PatientFormValues) => {
        if (!patient) return

        const payload: UpdatePatientPayload = {
            first_name: data.first_name,
            middle_name: data.middle_name || "",
            last_name: data.last_name,
            dob: format(data.dob, "yyyy-MM-dd"),
            gender: data.gender,
            phone: data.phone,
            email: data.email,
            address_line: data.address_line,
            city: data.city,
            state: data.state,
            postal_code: data.postal_code,
            country: data.country,
            marital_status: data.marital_status ?? null,
            deceased: data.deceased,
            deceasedDateTime: data.deceased ? data.deceasedDateTime || undefined : undefined,
        }

        updatePatient(
            { id: patient.id, payload },
            {
                onSuccess: () => {
                    toast.success("Patient updated")
                    handleClose()
                },
                onError: (error) => {
                    const errData = error.response?.data
                    const message =
                        (typeof errData?.error === "string" ? errData.error : errData?.error?.[0]) ||
                        error.message ||
                        "Failed to update patient"
                    toast.error(message)
                },
            }
        )
    }

    return (
        <Dialog
            open={!!patient}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    handleClose()
                }
            }}
        >
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
                <FormProvider {...form}>
                    <form
                        onSubmit={(e) => {
                            if (!isLastStep) {
                                e.preventDefault()
                                void handleNext()
                                return
                            }
                            void handleSubmit(handleUpdate)(e)
                        }}
                    >
                        <DialogHeader className="px-6 pt-5 pb-4">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                        <UserPen className="size-5" aria-hidden="true" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                                            Edit patient
                                        </DialogTitle>
                                        <p className="mt-1 text-sm text-slate-500">
                                            {patient?.mrn ? `MRN: ${patient.mrn}` : "Update patient details across the 4 steps."}
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 mr-6">
                                    Step {step + 1} of {PATIENT_STEPS.length}
                                </span>
                            </div>
                        </DialogHeader>

                        {/* Stepper Bar */}
                        <div className="border-y border-slate-100 bg-slate-50/70 px-6 py-3">
                            <div className="flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap">
                                {PATIENT_STEPS.map((s, idx) => {
                                    const isDone = idx < step
                                    const isActive = idx === step
                                    return (
                                        <div
                                            key={s.title}
                                            className={cn(
                                                "flex items-center gap-2",
                                                idx < PATIENT_STEPS.length - 1 && "flex-1"
                                            )}
                                        >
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
                                            {idx < PATIENT_STEPS.length - 1 && (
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
                            {step === 0 && <BasicInfoStep />}
                            {step === 1 && <ContactStep />}
                            {step === 2 && <AddressStep />}
                            {step === 3 && <MedicalInfoStep />}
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
                                    key="edit-next-step"
                                    type="button"
                                    className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                                    onClick={handleNext}
                                >
                                    Next →
                                </Button>
                            ) : (
                                <Button
                                    key="edit-submit-patient"
                                    type="submit"
                                    disabled={isPending}
                                    className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                                >
                                    {isPending ? "Saving…" : "Save changes"}
                                </Button>
                            )}
                        </DialogFooter>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    )
}
