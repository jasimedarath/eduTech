export function PageLoader({
  title = "Loading EquipAI",
  message = "Fetching the latest data for you...",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <main className="page-shell flex min-h-screen items-center justify-center">
      <section className="card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-soft)]">
          <div className="loader-spinner h-8 w-8 rounded-full border-4 border-[var(--primary)] border-t-[var(--primary-dark)]" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold">{title}</h1>
        <p className="mt-2 text-sm text-stone-500">{message}</p>
      </section>
    </main>
  );
}
