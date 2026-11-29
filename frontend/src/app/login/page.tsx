"use client"
import { SignUpForm, SignUpValues } from "@/components/motion/signup-form";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const router = useRouter();

    async function handleSubmit(values: SignUpValues): Promise<void> {
        //need to know how it resets.. 
        setErrorMessage("");
        setSuccessMessage("");
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/auth/login`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: values.email,
                    passwordPutByTheUser: values.password
                })
            }
            )

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message ?? "Couldn't login")
            }

            setSuccessMessage(`Welcome back, ${result.username}`)
            router.replace("/sessions");
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : "Could not log in.",
            );
            throw error;
        }
    }



    return (
        <main className="grid min-h-dvh place-items-center bg-linear-to-br from-indigo-50 via-white to-sky-50 px-4 py-6">
            <SignUpForm
                mode="login"
                title="Log in"
                description={null}
                submitLabel="Log in"
                classNames={{
                    root: "gap-3 border-indigo-100 bg-white p-4 text-black shadow-xl shadow-indigo-950/10 [--foreground:#000] [--destructive:#b91c1c] sm:p-5",
                    submit:
                        "bg-indigo-600 text-white transition-[background-color,box-shadow] duration-200 hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 focus-visible:ring-indigo-500",
                }}
                onSubmit={handleSubmit}
                errorMessage={errorMessage}
                footer={successMessage ? <p role="status">{successMessage}</p> : undefined}
                labels={{ submitting: "Logging in…", submitted: "Logged in" }}
            />
        </main>
    );
}
