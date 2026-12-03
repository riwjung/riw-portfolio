export default function ProjectsLoading() {
  return (
    <div aria-busy="true" className="mx-auto grid max-w-6xl gap-8 px-5 py-14">
      <output className="sr-only">Loading projects</output>
      <div aria-hidden="true" className="h-12 w-48 rounded-xl bg-panel" />
      <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {["first", "second", "third"].map((slot) => (
          <div
            key={slot}
            className="overflow-hidden rounded-2xl border border-line bg-surface motion-safe:animate-pulse"
          >
            <div className="h-44 bg-panel" />
            <div className="m-5 h-5 w-2/3 rounded bg-panel" />
            <div className="mx-5 mb-8 h-3 w-4/5 rounded bg-panel" />
          </div>
        ))}
      </div>
    </div>
  );
}
