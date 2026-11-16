/** Shimmer skeletons in division colours (#34). */
export default function Loading() {
  const divisions = ["glow", "sound", "craft", "trades", "glow", "sound"];
  return (
    <div role="status" aria-label="Loading" className="space-y-6">
      <div className="space-y-3">
        <div className="skeleton h-10 w-2/3 max-w-md" data-division="glow" />
        <div className="skeleton h-4 w-1/2 max-w-sm" data-division="sound" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {divisions.map((d, i) => (
          <div key={i} data-division={d} className="card overflow-hidden">
            <div className="skeleton h-20 !rounded-none" />
            <div className="space-y-3 p-4">
              <div className="flex gap-2"><div className="skeleton h-5 w-24" /><div className="skeleton h-5 w-20" /></div>
              <div className="skeleton h-6 w-3/4" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-10 w-full !rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
