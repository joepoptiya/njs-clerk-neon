import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-50 text-center">
      <div className="max-w-md space-y-4">
        <span className="text-xs font-mono font-semibold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200 px-2.5 py-1 rounded-full">
          404 - Not Found
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Workspace Unavailable
        </h1>
        <p className="text-sm text-zinc-600">
          The requested organization could not be found, or you do not have permission to access it.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard/select-org"
            className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 transition"
          >
            Go to Workspaces
          </Link>
        </div>
      </div>
    </div>
  );
}
 