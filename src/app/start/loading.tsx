export default function StartLoading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-4 py-12">
      <div role="status" className="w-full max-w-lg rounded-[24px] border border-[var(--line)] bg-white p-8 text-center">
        <Loader />
        <h1 className="mt-5 text-2xl font-black">Loading the demo household</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
          Retrieving the fictional household details for your check.
        </p>
      </div>
    </main>
  );
}

function Loader() {
  return (
    <span aria-hidden="true" className="mx-auto block size-10 animate-pulse rounded-full bg-[var(--mint)]" />
  );
}
