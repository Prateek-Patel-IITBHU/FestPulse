
import { Bell, Search } from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Festival Growth Overview
        </h2>
        <p className="text-sm text-slate-500">
          Monitor and optimize your festival growth
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-lg border px-3 py-2 md:flex">
          <Search size={17} className="text-slate-400" />
          <input
            placeholder="Search..."
            className="w-32 text-sm outline-none"
          />
        </div>

        <button className="rounded-lg border p-2 text-slate-600 hover:bg-slate-50">
          <Bell size={19} />
        </button>
      </div>
    </header>
  );
}
