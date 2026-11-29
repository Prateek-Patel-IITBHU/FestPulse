
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

export default function AttendanceChart({ data = [] }) {
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
      }
    );
  };

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN")}`;

  return (
    <div className="rounded-2xl border bg-white p-6">
      <h3 className="text-lg font-semibold text-slate-900">
        Net Daily Marketing Spend
      </h3>

      <p className="mb-6 text-sm text-slate-500">
        Daily posted debits less credits
      </p>

      <div className="h-72 w-full">
        {data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            No marketing data available
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: 10,
                bottom: 5,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatDate}
                minTickGap={30}
              />

              <YAxis
                domain={["auto", "auto"]}
                tickFormatter={formatCurrency}
              />

              <ReferenceLine y={0} stroke="#64748b" />

              <Tooltip
                labelFormatter={formatDate}
                formatter={(value) => [
                  formatCurrency(value),
                  "Net Marketing Spend",
                ]}
              />

              <Line
                type="linear"
                dataKey="spend"
                name="Net Marketing Spend"
                stroke="#6366f1"
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
