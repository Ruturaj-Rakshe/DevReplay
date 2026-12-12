export default function Loading() {
  return (
    <main className="grid min-h-svh place-items-center p-6">
      <p role="status" className="flex items-center gap-3 text-sm text-muted-foreground">
        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" />
        Loading page…
      </p>
    </main>
  );
}
