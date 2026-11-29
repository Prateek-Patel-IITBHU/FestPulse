
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Megaphone,
  ListTodo,
  Bot,
  Settings,
  ChartNoAxesCombined,
  Zap
} from "lucide-react";

const links = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Campaigns", path: "/campaigns", icon: Megaphone },
  { name: "Tasks", path: "/tasks", icon: ListTodo },
  { name: "AI Growth Analyst", path: "/ai-analyst", icon: Bot },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex h-20 items-center gap-3 border-b px-6">
        <div className="rounded-xl bg-indigo-600 p-2 text-white">
          <ChartNoAxesCombined size={24} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            FestPulse
          </h1>
          <p className="text-xs text-slate-500">
            Growth Command Center
          </p>
        </div>
      </div>

      <div className="px-4 py-6">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t p-4">
        <div className="flex items-center gap-3 rounded-xl p-3 hover:bg-slate-50">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            PP
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Prateek Patel
            </p>
            <p className="text-xs text-slate-500">
              Growth Admin
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
