
import { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  TrendingUp,
  IndianRupee,
} from "lucide-react";

import DashboardLayout from "../components/layout/DashboardLayout";
import StatCard from "../components/dashboard/StatCard";
import AttendanceChart from "../components/dashboard/AttendanceChart";
import CampaignTable from "../components/dashboard/CampaignTable";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// TARGET PROGRESS COMPONENT
function ProgressRow({ title, actual, target, format = "number" }) {
  const current = Number(actual || 0);
  const goal = Number(target || 0);

  const percentage = goal > 0 ? (current / goal) * 100 : 0;
  const barWidth = Math.min(percentage, 100);

  const formatValue = (value) => {
    if (format === "currency") {
      return `₹${value.toLocaleString("en-IN")}`;
    }

    return value.toLocaleString("en-IN");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium text-slate-700">
          {title}
        </span>

        <span className="text-sm font-semibold text-slate-900">
          {formatValue(current)} / {formatValue(goal)}
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500"
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <p className="text-right text-xs text-slate-500">
        {percentage.toFixed(1)}% of target
      </p>
    </div>
  );
}

// ACQUISITION FUNNEL COMPONENT
function FunnelStep({ title, value, percentage, color }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <div className="mt-2 flex items-end justify-between gap-2">
        <h3 className="text-2xl font-bold text-slate-900">
          {Number(value || 0).toLocaleString("en-IN")}
        </h3>

        <span className="text-sm font-semibold text-slate-600">
          {percentage.toFixed(1)}%
        </span>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // FETCH DASHBOARD DATA FROM BACKEND
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/dashboard`);

        if (!response.ok) {
          throw new Error("Failed to fetch dashboard data");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Dashboard API error");
        }

        setDashboard(result);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const metrics = dashboard?.metrics;
  const targets = dashboard?.targets;

  // FORMATTERS
  const formatNumber = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  const formatCurrency = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN")}`;

  // FUNNEL CONVERSION CALCULATIONS
  const identifiedPeople = Number(metrics?.identifiedPeople || 0);
  const registrations = Number(metrics?.registrations || 0);
  const attendees = Number(metrics?.attendees || 0);

  const registrationConversion = identifiedPeople
    ? (registrations / identifiedPeople) * 100
    : 0;

  const attendeeConversion = identifiedPeople
    ? (attendees / identifiedPeople) * 100
    : 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* ERROR MESSAGE */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Unable to load dashboard: {error}
          </div>
        )}

        {/* KPI CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="External Registrations"
            value={
              loading ? "..." : formatNumber(metrics?.registrations)
            }
            subtitle="Unique external registrations"
            icon={Users}
            color="indigo"
          />

          <StatCard
            title="Verified Attendees"
            value={
              loading ? "..." : formatNumber(metrics?.attendees)
            }
            subtitle="Unique admitted visitors"
            icon={UserCheck}
            color="green"
          />

          <StatCard
            title="Attendance Rate"
            value={
              loading
                ? "..."
                : `${metrics?.attendanceRate ?? 0}%`
            }
            subtitle="Attendees / registrations"
            icon={TrendingUp}
            color="blue"
          />

          <StatCard
            title="Marketing Spend"
            value={
              loading
                ? "..."
                : formatCurrency(metrics?.marketingSpend)
            }
            subtitle="Net recorded marketing spend"
            icon={IndianRupee}
            color="orange"
          />

        </section>

        {/* TARGET PROGRESS */}
        <section className="rounded-2xl border bg-white p-6">

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Target Progress
            </h3>

            <p className="text-sm text-slate-500">
              Actual performance against the latest approved targets
            </p>

            {targets && (
              <p className="mt-2 text-xs font-medium text-indigo-600">
                {targets.target_version}
              </p>
            )}
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">
              Loading target progress...
            </p>
          ) : targets ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">

              <ProgressRow
                title="Identified External People"
                actual={metrics?.identifiedPeople}
                target={targets.identified_external_people_goal}
              />

              <ProgressRow
                title="External Registrations"
                actual={metrics?.registrations}
                target={targets.registration_goal}
              />

              <ProgressRow
                title="Verified External Visitors"
                actual={metrics?.attendees}
                target={targets.unique_external_visitors_goal}
              />

              <ProgressRow
                title="Marketing Budget Used"
                actual={metrics?.marketingSpend}
                target={targets.marketing_budget_inr}
                format="currency"
              />

            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No target information available.
            </p>
          )}

        </section>

        {/* ATTENDEE ACQUISITION FUNNEL */}
        <section className="rounded-2xl border bg-white p-6">

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Attendee Acquisition Funnel
            </h3>

            <p className="text-sm text-slate-500">
              Track conversion from identified people to verified attendees
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">
              Loading acquisition funnel...
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

              <FunnelStep
                title="Identified People"
                value={identifiedPeople}
                percentage={100}
                color="bg-indigo-600"
              />

              <FunnelStep
                title="Registrations"
                value={registrations}
                percentage={registrationConversion}
                color="bg-blue-600"
              />

              <FunnelStep
                title="Verified Attendees"
                value={attendees}
                percentage={attendeeConversion}
                color="bg-green-600"
              />

            </div>
          )}

          {/* CONVERSION INSIGHTS */}
          {!loading && (
            <div className="mt-5 grid grid-cols-1 gap-4 border-t pt-5 sm:grid-cols-2">

              <div>
                <p className="text-sm text-slate-500">
                  Identified people who did not register
                </p>

                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {formatNumber(
                    Math.max(0, identifiedPeople - registrations)
                  )}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Registrations without verified attendance
                </p>

                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {formatNumber(
                    Math.max(0, registrations - attendees)
                  )}
                </p>
              </div>

            </div>
          )}

        </section>

        {/* DAILY MARKETING SPEND CHART */}
        <AttendanceChart data={dashboard?.chart || []} />

        {/* CAMPAIGN PERFORMANCE TABLE */}
        <CampaignTable campaigns={dashboard?.campaigns || []} />

        {/* LOADING MESSAGE */}
        {loading && (
          <p className="text-sm text-slate-500">
            Loading festival analytics...
          </p>
        )}

      </div>
    </DashboardLayout>
  );
}
