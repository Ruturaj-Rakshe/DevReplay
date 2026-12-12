"use client";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-svh content-center justify-items-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Couldn’t load this page</h1>
      <button type="button" onClick={retry} className="rounded-lg border px-4 py-2 hover:bg-muted">
        Try again
      </button>
    </main>
  );
}
