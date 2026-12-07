import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const MARKETPLACE_COLORS = {
  MEESHO: "#ec4899",
  FLIPKART: "#4f46e5",
  OTHER: "#94a3b8",
};

function formatShortDate(dateStr) {
  if (!dateStr) return "";
  const date = new Date(`${dateStr}T00:00:00`);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

export default function DashboardCharts({ analytics }) {
  const dailyData = (analytics?.dailyTrend || []).map((item) => ({
    label: formatShortDate(item.date),
    units: Number(item.unitsDispatched ?? 0),
    orders: Number(item.ordersDispatched ?? 0),
  }));

  const marketplaceData = (analytics?.marketplaceBreakdown || [])
    .map((item) => {
      const name = item.marketplace || "OTHER";
      const value = Number(
        item.totalUnitsDeducted ??
          item.unitsDeducted ??
          item.totalUnits ??
          item.batchCount ??
          item.totalBatches ??
          0
      );
      return { name, value };
    })
    .filter((entry) => entry.value > 0);

  const hasDispatchData = dailyData.some((d) => d.units > 0);

  return (
    <div className="charts-grid">
      {/* Chart 1: 7-Day Dispatch Trend */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h3>7-Day Dispatch Trend</h3>
            <p>Total units deducted per day across all uploaded batches</p>
          </div>
        </div>

        <div className="chart-body">
          {!hasDispatchData ? (
            <div className="chart-empty">
              Upload a shipping label PDF to populate your 7-day dispatch trend.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 12px rgba(15, 23, 42, 0.08)",
                    fontSize: "13px",
                  }}
                  formatter={(value, name) => [
                    value,
                    name === "units" ? "Units Dispatched" : "Orders",
                  ]}
                />
                <Bar dataKey="units" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={42} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Chart 2: Marketplace Split */}
      <div className="chart-card">
        <div className="chart-header">
          <div>
            <h3>Marketplace Split</h3>
            <p>Dispatched volume by e-commerce channel</p>
          </div>
        </div>

        <div className="chart-body">
          {marketplaceData.length === 0 ? (
            <div className="chart-empty">
              No marketplace breakdown available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={marketplaceData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={4}
                >
                  {marketplaceData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={MARKETPLACE_COLORS[entry.name] || MARKETPLACE_COLORS.OTHER}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "13px",
                  }}
                />
                <Legend verticalAlign="bottom" height={32} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}