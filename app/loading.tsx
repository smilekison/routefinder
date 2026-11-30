export default function Loading() {
  return (
    <main className="system-loading" aria-label="Loading RouteFinder" aria-busy="true">
      <div className="system-loading-brand" aria-hidden="true">✈ RouteFinder</div>
      <p className="loading-announcement" role="status">Preparing your travel workspace…</p>
      <div className="system-loading-line" />
      <div className="system-loading-card" />
      <div className="system-loading-card short" />
    </main>
  );
}
