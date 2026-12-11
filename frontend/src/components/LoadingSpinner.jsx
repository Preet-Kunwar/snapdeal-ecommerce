export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12" role="status">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#ffd6e2] border-t-[#e40046]" />
      <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>
    </div>
  );
}
