'use client'

import { Button } from "@/shared/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useLogin, useVerifyCurrentUser } from "../hooks/auth-hooks";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { currentUser, removeCurrentUser } from "@/store/userSlice";
import { AppDispatch, RootState } from "@/store/store";
import Image from "next/image";

const loginFormSchema = z.object({
    email: z.email("Email is required").trim().toLowerCase().min(1, "Please enter a valid email"),
    password: z.string().min(1, "Password is required"),
});

type LoginFormTypes = z.infer<typeof loginFormSchema>;

export default function LoginForm() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const token = useSelector((state: RootState) => state.user.access_token);
    const rehydrated = useSelector((state: RootState) => state.user._persist?.rehydrated);
    const { mutate: loginUser, isPending } = useLogin();
    const { mutate: VerifyCurrentUser, isPending: isVerifying } = useVerifyCurrentUser();
    const [isRedirecting, setIsRedirecting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const hasVerifiedRef = useRef(false);

    useEffect(() => {
        if (!rehydrated) return;

        if (!token) {
            hasVerifiedRef.current = false;
            // setIsRedirecting(false);
            return;
        }

        if (hasVerifiedRef.current) return;
        hasVerifiedRef.current = true;

        VerifyCurrentUser(token, {
            onSuccess: (res) => {
                if (res.valid) {
                    setIsRedirecting(true);
                    router.replace("/appointments");
                } else {
                    dispatch(removeCurrentUser());
                }
            },
            onError: () => {
                dispatch(removeCurrentUser());
            },
        });
    }, [rehydrated, token, useVerifyCurrentUser, router, dispatch]);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormTypes>({
        resolver: zodResolver(loginFormSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const loginFormSubmit = (data: LoginFormTypes) => {
        loginUser(data, {
            onSuccess: (response) => {
                hasVerifiedRef.current = true;
                dispatch(currentUser(response.user));
                router.replace("/appointments");
            },
            onError: (error: unknown) => {
                const status = (error as { response?: { status?: number } })?.response?.status;
                if (status === 401) {
                    toast.error("Invalid email or password");
                } else {
                    toast.error("Something went wrong. Please try again.");
                }
            },
        });
    };

    return (
        <div className="min-h-screen w-full bg-sky-700 relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
            {/* Decorative Sky Background Shapes */}
            <div className="pointer-events-none absolute -top-24 -left-24 w-130 h-130 rounded-full bg-sky-900/55" />
            <div className="pointer-events-none absolute -bottom-32 -left-20 w-110 h-110 rounded-full bg-sky-500/45" />
            <div className="pointer-events-none absolute -bottom-28 -right-20 w-105 h-105 rounded-full bg-sky-800/75" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="relative z-10 w-full max-w-230"
            >
                <Card className="w-full rounded-[24px] border-0 py-0 gap-0 shadow-[0_20px_50px_rgba(0,0,0,0.2)] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-135 bg-white">
                    <div className="hidden md:flex md:col-span-6 relative bg-sky-100 overflow-hidden flex-col justify-between">
                        <div
                            className="absolute inset-0 opacity-60"
                            style={{
                                backgroundImage: `linear-gradient(to right, #bae6fd 1px, transparent 1px), linear-gradient(to bottom, #bae6fd 1px, transparent 1px)`,
                                backgroundSize: "52px 52px",
                            }}
                        />

                        <div className="z-10 ml-auto w-[55%] pt-8 pr-5 text-left select-none absolute -right-3">
                            <svg
                                viewBox="0 0 32 24"
                                className="w-7 h-7 fill-sky-950 mb-2"
                                aria-hidden="true"
                            >
                                <path d="M0 24V13.6C0 5.4 4.5 1.1 12.2 0l1.4 3.4C9.1 4.4 6.9 7.1 6.6 11.4H12V24H0zm18.4 0V13.6C18.4 5.4 22.9 1.1 30.6 0L32 3.4c-4.5 1-6.7 3.7-7 8h5.4V24H18.4z" />
                            </svg>
                            <h2 className="font-black uppercase text-sky-950 text-[25px] leading-[1.3] tracking-tight">
                                PUTTING
                                <br />
                                PEOPLE FIRST IN
                                <br />
                                EVERY
                                <br />
                                HEALTHCARE
                                <br />
                                MOMENT
                            </h2>
                        </div>

                        <svg
                            viewBox="0 0 120 540"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute top-0 right-0 h-full w-24 z-10"
                        >
                            <path
                                d="M120,0 L120,540 L0,540 C65,470 95,380 95,250 C95,120 112,45 120,0 Z"
                                fill="#FFFFFF"
                            />
                        </svg>

                        <Image
                            src={`/doctor.png`}
                            alt="Healthcare professional"
                            width={1000}
                            height={500}
                            className="relative z-20 w-[86%] max-w-90 object-contain object-bottom mt-auto -ml-2 select-none pointer-events-none"
                        />
                    </div>

                    <div className="relative md:col-span-6 bg-white flex flex-col justify-center px-8 py-10 sm:px-12">
                        {(!rehydrated || isVerifying || (isRedirecting && Boolean(token))) && (
                            <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/80 backdrop-blur-[1px]">
                                <Spinner className="size-8 text-sky-700" />
                            </div>
                        )}
                        <div className="w-full max-w-85 mx-auto">
                            <CardHeader className="p-0 text-center space-y-1 mb-7">
                                <CardTitle className="text-[28px] font-extrabold text-neutral-900 tracking-tight">
                                    Welcome Back!
                                </CardTitle>
                                <CardDescription className="text-xs text-neutral-500">
                                    Enter your email and password.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="p-0">
                                <form
                                    onSubmit={handleSubmit(loginFormSubmit)}
                                    className="space-y-4"
                                    noValidate
                                >
                                    {/* Email Field */}
                                    <div className="space-y-1">
                                        <div className="relative flex items-center">
                                            <Mail className="absolute left-4 w-4 h-4 text-neutral-400 pointer-events-none" />
                                            <Input
                                                id="email"
                                                type="email"
                                                placeholder="Email address"
                                                aria-invalid={!!errors.email}
                                                className="h-11 rounded-full bg-[#F2F2F2] border-transparent pl-11 pr-4 text-sm text-neutral-800 placeholder:text-neutral-400 shadow-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:bg-white"
                                                {...register("email")}
                                            />
                                        </div>
                                        {errors.email && (
                                            <p className="pl-4 text-xs text-red-500">
                                                {errors.email.message}
                                            </p>
                                        )}
                                    </div>


                                    <div className="space-y-1">
                                        <div className="relative flex items-center">
                                            <Lock className="absolute left-4 w-4 h-4 text-neutral-400 pointer-events-none" />
                                            <Input
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Enter Password"
                                                aria-invalid={!!errors.password}
                                                className="h-11 rounded-full bg-[#F2F2F2] border-transparent pl-11 pr-11 text-sm text-neutral-800 placeholder:text-neutral-400 shadow-none focus-visible:ring-2 focus-visible:ring-sky-700 focus-visible:bg-white"
                                                {...register("password")}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                                className="absolute right-4 text-neutral-400 hover:text-neutral-600 cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="w-4 h-4" />
                                                ) : (
                                                    <Eye className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                        {errors.password && (
                                            <p className="pl-4 text-xs text-red-500">
                                                {errors.password.message}
                                            </p>
                                        )}
                                    </div>


                                    <Button
                                        type="submit"
                                        disabled={isPending}
                                        className="w-full h-11 rounded-full bg-sky-700 hover:bg-sky-800 text-white font-semibold text-sm shadow-sm cursor-pointer"
                                    >
                                        {isPending ? (
                                            <>
                                                <Spinner />
                                                <span>Signing In...</span>
                                            </>
                                        ) : (
                                            "Login"
                                        )}
                                    </Button>
                                </form>
                            </CardContent>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </div>
    );
}