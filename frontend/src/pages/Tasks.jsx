
import { useEffect, useState } from "react";

import {
  ClipboardList,
  Plus,
  CheckCircle2,
  Clock,
  ListTodo,
  CalendarDays,
  User,
  RefreshCw,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STATUSES = ["Todo", "In Progress", "Completed"];

const statusStyles = {
  Todo: "bg-slate-100 text-slate-700",
  "In Progress": "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    owner: "",
    dueDate: "",
    status: "Todo",
    campaign: "",
  });

  // FETCH TASKS
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/tasks`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load tasks");
      }

      setTasks(result.tasks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // CREATE TASK
  const handleCreateTask = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        dueDate: form.dueDate || null,
      };

      const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to create task");
      }

      setForm({
        title: "",
        description: "",
        owner: "",
        dueDate: "",
        status: "Todo",
        campaign: "",
      });

      setShowForm(false);
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // UPDATE TASK STATUS
  const handleStatusChange = async (taskId, status) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update task");
      }

      setTasks((previous) =>
        previous.map((task) =>
          task._id === taskId
            ? { ...task, ...result.task }
            : task
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // TASK COUNTS
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Todo"
  ).length;

  const completionRate = totalTasks
    ? (completedTasks / totalTasks) * 100
    : 0;

  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              Task Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage growth activities and team responsibilities
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchTasks}
              className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <Plus size={17} />
              Create Task
            </button>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* TASK FORM */}
        {showForm && (
          <section className="rounded-2xl border bg-white p-6">
            <h3 className="mb-5 text-lg font-semibold text-slate-900">
              Create New Task
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Task Title *
                </label>

                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Contact college partners"
                  className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>

                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the task..."
                  className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Assigned Owner
                  </label>

                  <input
                    type="text"
                    value={form.owner}
                    onChange={(e) =>
                      setForm({ ...form, owner: e.target.value })
                    }
                    placeholder="Enter owner name"
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Due Date
                  </label>

                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) =>
                      setForm({ ...form, dueDate: e.target.value })
                    }
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Related Campaign
                  </label>

                  <input
                    type="text"
                    value={form.campaign}
                    onChange={(e) =>
                      setForm({ ...form, campaign: e.target.value })
                    }
                    placeholder="e.g. Paid Social"
                    className="w-full rounded-lg border px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Save Task"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>

            </form>
          </section>
        )}

        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <SummaryCard
            title="Total Tasks"
            value={totalTasks}
            icon={ClipboardList}
            color="indigo"
          />

          <SummaryCard
            title="To Do"
            value={pendingTasks}
            icon={ListTodo}
            color="orange"
          />

          <SummaryCard
            title="In Progress"
            value={inProgressTasks}
            icon={Clock}
            color="blue"
          />

          <SummaryCard
            title="Completed"
            value={completedTasks}
            icon={CheckCircle2}
            color="green"
          />

        </section>

        {/* COMPLETION PROGRESS */}
        <section className="rounded-2xl border bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">
                Overall Task Completion
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Completed tasks out of total tasks
              </p>
            </div>

            <span className="text-2xl font-bold text-indigo-600">
              {completionRate.toFixed(1)}%
            </span>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </section>

        {/* TASK LIST */}
        <section className="overflow-hidden rounded-2xl border bg-white">

          <div className="border-b p-6">
            <h3 className="text-lg font-semibold text-slate-900">
              All Tasks
            </h3>

            <p className="text-sm text-slate-500">
              Track task ownership, deadlines, and progress
            </p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center">
              <ClipboardList
                size={38}
                className="mx-auto mb-3 text-slate-300"
              />

              <h4 className="font-semibold text-slate-800">
                No tasks yet
              </h4>

              <p className="mt-1 text-sm text-slate-500">
                Create your first task to start managing growth activities.
              </p>
            </div>
          ) : (
            <div className="divide-y">

              {tasks.map((task) => (
                <div
                  key={task._id}
                  className="flex flex-col justify-between gap-4 p-5 transition hover:bg-slate-50 md:flex-row md:items-center"
                >

                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-slate-900">
                      {task.title}
                    </h4>

                    {task.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {task.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">

                      <span className="flex items-center gap-1">
                        <User size={14} />
                        {task.owner || "Unassigned"}
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays size={14} />
                        {formatDate(task.dueDate)}
                      </span>

                      {task.campaign && (
                        <span>
                          Campaign: {task.campaign}
                        </span>
                      )}

                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                        statusStyles[task.status] || statusStyles.Todo
                      }`}
                    >
                      {task.status}
                    </span>

                    <select
                      value={task.status}
                      onChange={(e) =>
                        handleStatusChange(task._id, e.target.value)
                      }
                      className="rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                      aria-label={`Change status for ${task.title}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>
    </DashboardLayout>
  );
}

// SUMMARY CARD
function SummaryCard({ title, value, icon: Icon, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    orange: "bg-orange-50 text-orange-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-slate-900">
        {formatCount(value)}
      </h3>
    </div>
  );
}

function formatCount(value) {
  return Number(value || 0).toLocaleString("en-IN");
}
