"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import {
    Check,
    ChevronDown,
    Eye,
    EyeOff,
    ShieldCheck,
    UserPen,
    UserRound,
    X,
} from "lucide-react"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "react-toastify"
import { z } from "zod"

import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/shared/components/ui/dialog"
import { Field, FieldError, FieldGroup } from "@/shared/components/ui/field"
import { Input } from "@/shared/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover"
import { cn } from "cn"
import { useUpdateStaff } from "../hooks/staff-hook"
import { StaffMember, StaffRole, UpdateStaffPayload } from "../types/staff-types"

const STAFF_ROLES = [
    { value: "Admin", label: "Admin", description: "Full system & staff access" },
    { value: "Practitioner", label: "Practitioner", description: "Manage appointments & patients" },
    { value: "Frontdesk", label: "Front Desk", description: "Book & update schedules" },
] as const

const namePattern = /^[a-zA-Z '\-.]+$/;

const editStaffFormSchema = z.object({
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
    email: z.string().trim().email("Enter a valid email address"),
    phone: z
        .string()
        .trim()
        .min(10, "Enter a valid phone number (minimum 10 digits)")
        .max(13, "Phone number must not exceed 13 digits")
        .regex(/^\+?\d+$/, "Enter a valid phone number"),
    password: z
        .string()
        .refine((val) => val === "" || val.length >= 6, {
            message: "Password must be at least 6 characters",
        })
        .optional(),
    roles: z
        .array(z.enum(["Admin", "Practitioner", "Frontdesk"]))
        .min(1, "Select at least one role"),
})

type EditStaffFormValues = z.infer<typeof editStaffFormSchema>

interface EditStaffProps {
    staff: StaffMember | null
    onClose: () => void
}

export function EditStaff({ staff, onClose }: EditStaffProps) {
    const [showPassword, setShowPassword] = useState(false)

    const {
        control,
        register,
        handleSubmit,
        reset,
        trigger,
        formState: { errors },
    } = useForm<EditStaffFormValues>({
        resolver: zodResolver(editStaffFormSchema),
        defaultValues: {
            first_name: "",
            middle_name: "",
            last_name: "",
            email: "",
            phone: "",
            password: "",
            roles: [],
        },
        mode: "onBlur",
    })

    useEffect(() => {
        if (staff) {
            reset({
                first_name: staff.first_name ?? "",
                middle_name: staff.middle_name ?? "",
                last_name: staff.last_name ?? "",
                email: staff.email ?? "",
                phone: staff.phone ?? "",
                password: "",
                roles: staff.roles ?? [],
            })
            // setShowPassword(false)
        }
    }, [staff, reset])

    const { mutate: updateStaff, isPending } = useUpdateStaff()

    const handleClose = () => {
        setShowPassword(false)
        onClose()
    }

    const handleUpdate = (data: EditStaffFormValues) => {
        if (!staff) return

        const payload: UpdateStaffPayload = {
            first_name: data.first_name,
            middle_name: data.middle_name || null,
            last_name: data.last_name,
            email: data.email,
            phone: data.phone,
            roles: data.roles,
            ...(data.password ? { password: data.password } : {}),
        }

        updateStaff(
            { id: staff.id, payload },
            {
                onSuccess: () => {
                    toast.success("Staff member updated")
                    handleClose()
                },
                onError: (error) => {
                    const errData = error.response?.data
                    const message =
                        (typeof errData?.error === "string" ? errData.error : errData?.error?.[0]) ||
                        error.message ||
                        "Failed to update staff member"
                    toast.error(message)
                },
            }
        )
    }

    return (
        <Dialog
            open={!!staff}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    handleClose()
                }
            }}
        >
            <DialogContent className="overflow-hidden border-0 p-0 shadow-2xl shadow-slate-950/20 sm:max-w-2xl">
                <form onSubmit={handleSubmit(handleUpdate)}>
                    <DialogHeader className="px-6 pt-5">
                        <div className="flex items-start gap-3">
                            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 ring-1 ring-sky-100">
                                <UserPen className="size-5" aria-hidden="true" />
                            </div>
                            <div>
                                <DialogTitle className="text-lg font-semibold tracking-tight text-slate-900">
                                    Edit staff member
                                </DialogTitle>
                                <p className="mt-1 text-sm text-slate-500">
                                    Update staff details, roles, or set a new password.
                                </p>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="space-y-6 px-6 py-5">
                        <section aria-labelledby="edit-staff-info-heading">
                            <div className="mb-3 flex items-center gap-2">
                                <UserRound className="size-4 text-sky-700" aria-hidden="true" />
                                <h3
                                    id="edit-staff-info-heading"
                                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                >
                                    Staff information
                                </h3>
                            </div>
                            <FieldGroup className="grid gap-4 sm:grid-cols-2">
                                <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-first-name">
                                            First name <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        <Input
                                            id="edit-staff-first-name"
                                            autoComplete="given-name"
                                            placeholder="Sarah"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("first_name")}
                                        />
                                        {errors.first_name && <FieldError errors={[errors.first_name]} />}
                                    </Field>

                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-middle-name">
                                            Middle name
                                        </label>
                                        <Input
                                            id="edit-staff-middle-name"
                                            autoComplete="additional-name"
                                            placeholder="Marie"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("middle_name")}
                                        />
                                        {errors.middle_name && <FieldError errors={[errors.middle_name]} />}
                                    </Field>

                                    <Field>
                                        <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-last-name">
                                            Last name <span className="text-red-500" aria-hidden="true">*</span>
                                        </label>
                                        <Input
                                            id="edit-staff-last-name"
                                            autoComplete="family-name"
                                            placeholder="Jenkins"
                                            className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("last_name")}
                                        />
                                        {errors.last_name && <FieldError errors={[errors.last_name]} />}
                                    </Field>
                                </div>

                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-email">
                                        Email address <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <Input
                                        id="edit-staff-email"
                                        type="email"
                                        autoComplete="email"
                                        placeholder="sarah.jenkins@clinic.com"
                                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                        {...register("email")}
                                    />
                                    {errors.email && <FieldError errors={[errors.email]} />}
                                </Field>

                                <Field>
                                    <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-phone">
                                        Phone number <span className="text-red-500" aria-hidden="true">*</span>
                                    </label>
                                    <Input
                                        id="edit-staff-phone"
                                        type="tel"
                                        inputMode="tel"
                                        autoComplete="tel"
                                        placeholder="+15552348910"
                                        className="h-10 rounded-lg border-slate-200 bg-white focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                        {...register("phone", { onBlur: () => trigger("phone") })}
                                    />
                                    {errors.phone && <FieldError errors={[errors.phone]} />}
                                </Field>

                                <Field className="sm:col-span-2">
                                    <label className="text-sm font-medium text-slate-700" htmlFor="edit-staff-password">
                                        New password <span className="text-xs font-normal text-slate-400">(leave blank to keep current)</span>
                                    </label>
                                    <div className="relative">
                                        <Input
                                            id="edit-staff-password"
                                            type={showPassword ? "text" : "password"}
                                            autoComplete="new-password"
                                            placeholder="Leave blank to keep current password"
                                            className="h-10 rounded-lg border-slate-200 bg-white pr-10 focus-visible:border-sky-500 focus-visible:ring-sky-500/20"
                                            {...register("password")}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                            className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                                        >
                                            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                        </button>
                                    </div>
                                    {errors.password && <FieldError errors={[errors.password]} />}
                                </Field>
                            </FieldGroup>
                        </section>

                        <section aria-labelledby="edit-staff-roles-heading">
                            <div className="mb-3 flex items-center gap-2">
                                <ShieldCheck className="size-4 text-sky-700" aria-hidden="true" />
                                <h3
                                    id="edit-staff-roles-heading"
                                    className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500"
                                >
                                    Roles &amp; permissions
                                </h3>
                            </div>
                            <Field>
                                <label className="text-sm font-medium text-slate-700">
                                    Assign roles <span className="text-red-500" aria-hidden="true">*</span>
                                </label>
                                <Controller
                                    control={control}
                                    name="roles"
                                    render={({ field }) => {
                                        const toggleRole = (role: StaffRole) => {
                                            const next = field.value.includes(role)
                                                ? field.value.filter((r) => r !== role)
                                                : [...field.value, role]
                                            field.onChange(next)
                                        }

                                        return (
                                            <Popover>
                                                <PopoverTrigger
                                                    render={
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            className="h-auto min-h-10 w-full justify-between gap-2 rounded-lg border-slate-200 bg-white px-3 py-2 text-left font-normal hover:bg-white cursor-pointer"
                                                        >
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                {field.value.length > 0 ? (
                                                                    field.value.map((role) => (
                                                                        <Badge
                                                                            key={role}
                                                                            className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800 hover:bg-sky-100 h-auto inline-flex items-center gap-1"
                                                                        >
                                                                            {role}
                                                                            <span
                                                                                role="button"
                                                                                tabIndex={0}
                                                                                aria-label={`Remove ${role}`}
                                                                                onClick={(e) => {
                                                                                    e.stopPropagation()
                                                                                    toggleRole(role)
                                                                                }}
                                                                                onKeyDown={(e) => {
                                                                                    if (e.key === "Enter" || e.key === " ") {
                                                                                        e.preventDefault()
                                                                                        e.stopPropagation()
                                                                                        toggleRole(role)
                                                                                    }
                                                                                }}
                                                                                className="rounded-sm hover:bg-sky-200/70 p-0.5 cursor-pointer"
                                                                            >
                                                                                <X className="size-3" />
                                                                            </span>
                                                                        </Badge>
                                                                    ))
                                                                ) : (
                                                                    <span className="text-slate-400">Select roles</span>
                                                                )}
                                                            </div>
                                                            <ChevronDown className="size-4 shrink-0 text-slate-500" aria-hidden="true" />
                                                        </Button>
                                                    }
                                                />
                                                <PopoverContent
                                                    align="start"
                                                    className="w-(--anchor-width) p-1.5 gap-0.5"
                                                >
                                                    <div role="listbox" aria-multiselectable="true" className="flex flex-col gap-0.5">
                                                        {STAFF_ROLES.map((role) => {
                                                            const selected = field.value.includes(role.value)
                                                            return (
                                                                <button
                                                                    key={role.value}
                                                                    type="button"
                                                                    role="option"
                                                                    aria-selected={selected}
                                                                    onClick={() => toggleRole(role.value)}
                                                                    className={cn(
                                                                        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left transition-colors cursor-pointer",
                                                                        selected
                                                                            ? "bg-sky-50/80 text-sky-900"
                                                                            : "hover:bg-slate-100/80 text-slate-800"
                                                                    )}
                                                                >
                                                                    <span
                                                                        className={cn(
                                                                            "flex size-4 shrink-0 items-center justify-center rounded border transition-colors",
                                                                            selected
                                                                                ? "border-sky-700 bg-sky-700 text-white"
                                                                                : "border-slate-300 bg-white"
                                                                        )}
                                                                    >
                                                                        {selected && <Check className="size-3" />}
                                                                    </span>
                                                                    <div className="flex flex-col">
                                                                        <span className="text-sm font-medium leading-tight">
                                                                            {role.label}
                                                                        </span>
                                                                        <span className="text-xs text-slate-500">
                                                                            {role.description}
                                                                        </span>
                                                                    </div>
                                                                </button>
                                                            )
                                                        })}
                                                    </div>
                                                </PopoverContent>
                                            </Popover>
                                        )
                                    }}
                                />
                                {errors.roles && <FieldError errors={[errors.roles]} />}
                            </Field>
                        </section>
                    </div>

                    <DialogFooter className="border-t border-slate-100 bg-slate-50/80 mx-2 my-2">
                        <Button
                            type="button"
                            variant="outline"
                            className="rounded-lg cursor-pointer"
                            onClick={handleClose}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isPending}
                            className="rounded-lg bg-sky-700 text-white shadow-sm hover:bg-sky-800 cursor-pointer"
                        >
                            {isPending ? "Saving…" : "Save changes"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
