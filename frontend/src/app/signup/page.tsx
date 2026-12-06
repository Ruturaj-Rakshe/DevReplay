"use client"
import { SignUpForm, SignUpValues } from "@/components/motion/signup-form";
import { useAnimatedNavigation } from "@/components/ui/page-transition";

import { useState } from "react";

export default function SignUpPage() {
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const navigate = useAnimatedNavigation();


    async function handleSubmit(values: SignUpValues): Promise<void> {
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/register`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        username: values.name,
                        email: values.email,
                        password: values.password
                    })
                }
            )

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.errors?.[0]?.message ??
                    result.message ??
                    "Could not create your account.",
                );
            }
            setSuccessMessage(`Account created for ${result.username}. You can now log in.`)
            navigate("/sessions", { replace: true });
            
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Could not create your account.",);
            throw error;
        }
    }
    return (
        <main className="grid min-h-dvh place-items-center bg-linear-to-br from-indigo-50 via-white to-sky-50 dark:from-zinc-950 dark:via-neutral-950 dark:to-slate-950 px-4 py-6">
            <SignUpForm
                mode="signup"
                strengthMeter
                title="Create your DevReplay account"
                description="Sign up to save your coding sessions."
                submitLabel="Sign up"
                labels={{
                    nameLabel: "Username",
                    namePlaceholder: "e.g. ada_dev",
                    strength: "Password strength: {level}",
                    strengthTooShort: "Too short",
                    strengthWeak: "Needs work",
                    strengthFair: "Fair",
                    strengthGood: "Good",
                    strengthStrong: "Excellent",
                }}
                classNames={{
                    root: "gap-3 border-indigo-100 bg-white p-4 text-black shadow-xl shadow-indigo-950/10 [--foreground:#000] [--destructive:#b91c1c] dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:[--foreground:#fafafa] dark:[--destructive:#fca5a5] sm:p-5",
                    strength: "rounded-lg bg-indigo-50 dark:bg-zinc-800 px-2 py-1.5",
                    submit:
                        "bg-indigo-600 text-white transition-[background-color,box-shadow] duration-200 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 focus-visible:ring-indigo-500",
                }}
                onSubmit={handleSubmit}
                errorMessage={errorMessage}
                footer={successMessage ? <p role="status">{successMessage}</p> : undefined}
            />
        </main>
    )
}
