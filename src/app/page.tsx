export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-24 text-center font-sans text-foreground">
      <div className="max-w-xl space-y-4">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          The Cloud Pundit
        </h1>
        <p className="text-lg text-zinc-600 dark:text-zinc-400">
          Hitchhiker&apos;s guide to the Cloud and AI
        </p>
        <p className="pt-2 text-sm text-zinc-500 dark:text-zinc-500">
          Coming soon — building in public, one small PR at a time.
        </p>
      </div>
    </main>
  );
}
