import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CATEGORIES, SEVERITIES, SEVERITY_COLORS } from "../../constants/appConfig";

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-xl dark:border-slate-700 dark:bg-slate-900"><p className="font-semibold text-slate-900 dark:text-white">{label || payload[0].name}</p><p className="mt-1 text-slate-600 dark:text-slate-300">{payload[0].value} finding{payload[0].value === 1 ? "" : "s"}</p></div>;
}

export default function AnalyticsCharts({ issues }) {
  const severityData = SEVERITIES.map((name) => ({ name, value: issues.filter((issue) => issue.severity === name).length }));
  const categoryData = CATEGORIES.map((name) => ({ name, value: issues.filter((issue) => issue.category === name).length }));
  return (
    <section className="grid gap-3 lg:grid-cols-2">
      <article className="surface rounded-2xl p-5">
        <div className="mb-3"><p className="eyebrow">Risk profile</p><h2 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">Severity distribution</h2></div>
        {issues.length ? <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={severityData.filter((item) => item.value > 0)} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={4} stroke="none">
                {severityData.filter((item) => item.value > 0).map((item) => <Cell key={item.name} fill={SEVERITY_COLORS[item.name]} />)}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="-mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">{severityData.map((item) => <span key={item.name} className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400"><i className="h-2 w-2 rounded-sm" style={{ backgroundColor: SEVERITY_COLORS[item.name] }} />{item.name} <b className="text-slate-700 dark:text-slate-200">{item.value}</b></span>)}</div>
        </div> : <div className="grid h-56 place-items-center text-sm text-emerald-600 dark:text-emerald-400">No findings in this review</div>}
      </article>
      <article className="surface rounded-2xl p-5">
        <div className="mb-3"><p className="eyebrow">Where to focus</p><h2 className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">Category breakdown</h2></div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 20, bottom: 4, left: 8 }}>
              <CartesianGrid horizontal={false} stroke="#334155" strokeOpacity={0.2} />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(99,102,241,.08)" }} />
              <Bar dataKey="value" name="Findings" radius={[0, 5, 5, 0]} barSize={20}>
                {categoryData.map((item, index) => <Cell key={item.name} fill={["#6366f1", "#06b6d4", "#8b5cf6", "#10b981"][index]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}
