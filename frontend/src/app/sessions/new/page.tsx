import ScreenRecorder from "@/componentsMade/recorder/ScreenRecorder";

export default function NewSessionPage() {
    return (
        <main className="mx-auto max-w-4xl p-6">
            <h1 className="mb-2 text-2xl font-bold">
                Record a Coding Session
            </h1>

            <p className="mb-6 text-gray-500">
                Capture your screen and explain what you're working on.
            </p>

            <ScreenRecorder />
        </main>
    );
}