export default function HouseholdLoading() {
  return (
    <main className="min-h-screen bg-[#f8faf7]" aria-busy="true" aria-label="Loading household information">
      <div className="h-18 border-b border-[var(--line)] bg-white" />
      <div className="page-shell animate-pulse py-8 sm:py-12">
        <div className="h-4 w-32 rounded bg-[#e4ece7]" />
        <div className="mt-4 h-11 w-3/4 max-w-xl rounded-xl bg-[#e4ece7]" />
        <div className="mt-4 h-5 w-full max-w-lg rounded bg-[#edf2ee]" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => <div key={item} className="h-24 rounded-2xl bg-white" />)}
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-64 rounded-[22px] bg-white" />)}
        </div>
      </div>
    </main>
  );
}
