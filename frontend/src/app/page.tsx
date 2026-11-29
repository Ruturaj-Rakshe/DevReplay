import Link from "next/dist/client/link";


export default function Home() {
    return (
        <main className="min-h-screen p-8">
            <h1 className="text-3xl font-bold">
                DevReplay
            </h1>

            <p className="mt-4 text-xl">
                Your Coding Journey, Remembered.
            </p>

            <p className="mt-3 text-gray-500">
                Record your coding sessions, document
                your solutions, and rediscover what
                you've learned.
            </p>

            <Link
                href="/sessions"
                className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-white"
            >
                View My Sessions
            </Link>
        </main>
    );
}

