export default function DeviceDetailLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-3/4 max-w-lg rounded bg-slate-200" />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="h-80 rounded-xl bg-slate-200 lg:col-span-1" />
        <div className="h-96 rounded-xl bg-slate-200 lg:col-span-2" />
      </div>
    </div>
  );
}
