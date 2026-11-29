
import { useEffect, useMemo, useState } from "react";

import {
  Megaphone,
  Users,
  UserCheck,
  IndianRupee,
  TrendingUp,
  ArrowUpDown,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import DashboardLayout from "../components/layout/DashboardLayout";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("attendees");

  // FETCH CAMPAIGNS
  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/campaigns`);

        if (!response.ok) {
          throw new Error("Unable to fetch campaign data");
        }

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.message || "Campaign API error");
        }

        setCampaigns(result.campaigns || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  // CALCULATE CAMPAIGN METRICS
  const campaignData = useMemo(() => {
    return campaigns.map((campaign) => {
      const registrations = Number(campaign.registrations || 0);
      const attendees = Number(campaign.attendees || 0);
      const spent = Number(campaign.spent || 0);

      return {
        ...campaign,
        registrations,
        attendees,
        spent,

        conversion: registrations
          ? (attendees / registrations) * 100
          : 0,

        costPerRegistration: registrations
          ? spent / registrations
          : 0,

        costPerAttendee: attendees
          ? spent / attendees
          : 0,
      };
    });
  }, [campaigns]);

  // OVERALL METRICS
  const totals = useMemo(() => {
    return campaignData.reduce(
      (acc, campaign) => {
        acc.registrations += campaign.registrations;
        acc.attendees += campaign.attendees;
        acc.spent += campaign.spent;
        return acc;
      },
      {
        registrations: 0,
        attendees: 0,
        spent: 0,
      }
    );
  }, [campaignData]);

  const averageConversion = totals.registrations
    ? (totals.attendees / totals.registrations) * 100
    : 0;

  const costPerRegistration = totals.registrations
    ? totals.spent / totals.registrations
    : 0;

  const costPerAttendee = totals.attendees
    ? totals.spent / totals.attendees
    : 0;

  // SORT CAMPAIGNS
  const sortedCampaigns = useMemo(() => {
    return [...campaignData].sort((a, b) => {
      return Number(b[sortBy] || 0) - Number(a[sortBy] || 0);
    });
  }, [campaignData, sortBy]);

  // CHART DATA
  const chartData = campaignData
    .filter((campaign) => campaign.attendees > 0)
    .map((campaign) => ({
      name: campaign.name,
      costPerAttendee: Number(
        campaign.costPerAttendee.toFixed(2)
      ),
    }))
    .sort((a, b) => a.costPerAttendee - b.costPerAttendee);

  // INSIGHTS
  const bestConversionCampaign = [...campaignData]
    .filter((campaign) => campaign.registrations > 0)
    .sort((a, b) => b.conversion - a.conversion)[0];

  const lowestCostCampaign = [...campaignData]
    .filter(
      (campaign) =>
        campaign.attendees > 0 &&
        campaign.costPerAttendee >= 0
    )
    .sort((a, b) => a.costPerAttendee - b.costPerAttendee)[0];

  return (
    <DashboardLayout>
      <div className="space-y-8">

        {/* PAGE HEADER */}
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Campaign Performance
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Analyze acquisition performance and marketing efficiency
          </p>
        </div>

        {/* ERROR */}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* KPI CARDS */}
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <MetricCard
            title="Total Campaigns"
            value={loading ? "..." : formatNumber(campaigns.length)}
            subtitle="Active and historical campaigns"
            icon={Megaphone}
            color="indigo"
          />

          <MetricCard
            title="Registrations"
            value={loading ? "..." : formatNumber(totals.registrations)}
            subtitle="Across all campaigns"
            icon={Users}
            color="blue"
          />

          <MetricCard
            title="Verified Attendees"
            value={loading ? "..." : formatNumber(totals.attendees)}
            subtitle="Unique campaign-attributed attendees"
            icon={UserCheck}
            color="green"
          />

          <MetricCard
            title="Net Marketing Spend"
            value={loading ? "..." : formatCurrency(totals.spent)}
            subtitle="Posted debits less credits"
            icon={IndianRupee}
            color="orange"
          />

        </section>

        {/* EFFICIENCY OVERVIEW */}
        <section className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <EfficiencyCard
            title="Overall Attendance Conversion"
            value={`${averageConversion.toFixed(1)}%`}
            description="Verified attendees / registrations"
          />

          <EfficiencyCard
            title="Net Cost per Registration"
            value={formatCurrency(costPerRegistration)}
            description="Net marketing spend / registrations"
          />

          <EfficiencyCard
            title="Net Cost per Attendee"
            value={formatCurrency(costPerAttendee)}
            description="Net marketing spend / verified attendees"
          />

        </section>

        {/* CAMPAIGN COST CHART */}
        <section className="rounded-2xl border bg-white p-6">

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900">
              Cost per Verified Attendee
            </h3>

            <p className="text-sm text-slate-500">
              Compare net acquisition cost across campaigns
            </p>
          </div>

          <div className="h-80 w-full">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                Loading chart...
              </div>
            ) : chartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No campaign cost data available
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 20,
                    left: 15,
                    bottom: 35,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    angle={-20}
                    textAnchor="end"
                    interval={0}
                    height={65}
                    tick={{ fontSize: 11 }}
                  />

                  <YAxis
                    tickFormatter={(value) =>
                      `₹${Number(value).toLocaleString("en-IN")}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(value),
                      "Net Cost per Attendee",
                    ]}
                  />

                  <Bar
                    dataKey="costPerAttendee"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* CAMPAIGN INSIGHTS */}
        {!loading && campaignData.length > 0 && (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2">

            <div className="rounded-2xl border bg-white p-6">
              <div className="mb-3 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />

                <h3 className="font-semibold text-slate-900">
                  Highest Conversion
                </h3>
              </div>

              {bestConversionCampaign ? (
                <>
                  <h4 className="text-xl font-bold text-slate-900">
                    {bestConversionCampaign.name}
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    {bestConversionCampaign.conversion.toFixed(1)}%
                    {" "}attendance conversion
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  No registration data available.
                </p>
              )}
            </div>

            <div className="rounded-2xl border bg-white p-6">
              <div className="mb-3 flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-indigo-600" />

                <h3 className="font-semibold text-slate-900">
                  Lowest Non-negative Cost
                </h3>
              </div>

              {lowestCostCampaign ? (
                <>
                  <h4 className="text-xl font-bold text-slate-900">
                    {lowestCostCampaign.name}
                  </h4>

                  <p className="mt-2 text-sm text-slate-500">
                    {formatCurrency(lowestCostCampaign.costPerAttendee)}
                    {" "}net cost per verified attendee
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-500">
                  No eligible campaign cost data available.
                </p>
              )}
            </div>

          </section>
        )}

        {/* CAMPAIGN TABLE */}
        <section className="overflow-hidden rounded-2xl border bg-white">

          <div className="flex flex-col gap-4 border-b p-6 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                All Campaigns
              </h3>

              <p className="text-sm text-slate-500">
                Compare acquisition and attendance performance
              </p>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-slate-500" />

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              >
                <option value="attendees">Sort by attendees</option>
                <option value="registrations">Sort by registrations</option>
                <option value="conversion">Sort by conversion</option>
                <option value="spent">Sort by net spend</option>
                <option value="costPerAttendee">
                  Sort by cost per attendee
                </option>
              </select>
            </div>

          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Campaign</th>
                  <th className="p-4">Registrations</th>
                  <th className="p-4">Attendees</th>
                  <th className="p-4">Conversion</th>
                  <th className="p-4">Net Spend</th>
                  <th className="p-4">Cost / Attendee</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      Loading campaigns...
                    </td>
                  </tr>
                ) : sortedCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      No campaigns found
                    </td>
                  </tr>
                ) : (
                  sortedCampaigns.map((campaign) => (
                    <tr
                      key={campaign.campaignId}
                      className="border-t transition hover:bg-slate-50"
                    >
                      <td className="p-4">
                        <div className="font-medium text-slate-800">
                          {campaign.name}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {campaign.channel || "Other"}
                        </div>
                      </td>

                      <td className="p-4">
                        {formatNumber(campaign.registrations)}
                      </td>

                      <td className="p-4">
                        {formatNumber(campaign.attendees)}
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-green-50 px-3 py-1 text-green-700">
                          {campaign.conversion.toFixed(1)}%
                        </span>
                      </td>

                      <td className="p-4">
                        {formatCurrency(campaign.spent)}
                      </td>

                      <td className="p-4">
                        {campaign.attendees > 0
                          ? formatCurrency(campaign.costPerAttendee)
                          : "N/A"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        </section>

        <p className="text-xs text-slate-500">
          Historical campaign associations are descriptive, not proof of
          causal marketing impact. Net spend includes posted credits and
          adjustments.
        </p>

      </div>
    </DashboardLayout>
  );
}

// REUSABLE KPI CARD
function MetricCard({ title, value, subtitle, icon: Icon, color }) {
  const colorClasses = {
    indigo: "bg-indigo-50 text-indigo-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div
          className={`rounded-xl p-3 ${
            colorClasses[color] || colorClasses.indigo
          }`}
        >
          <Icon size={21} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold text-slate-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        {subtitle}
      </p>
    </div>
  );
}

// REUSABLE EFFICIENCY CARD
function EfficiencyCard({ title, value, description }) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <h3 className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}
