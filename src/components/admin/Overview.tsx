import { motion } from "framer-motion";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StatNumber } from "@/components/pf/StatNumber";
import { TYPES } from "@/data/thinkingTypes";
import { roleById } from "@/data/roles";
import { languageShare, needsAttention, overviewStats, rolePopularity, typeDistribution, weeklyActive, type MockStudent } from "@/lib/admin";
import { listContainer, listItem } from "@/lib/motion";
import { axisProps, CHART, FallingBadge, Panel, relDays, tooltipStyle } from "./AdminBits";

const LANG_COLORS = [CHART.ember, CHART.xp, CHART.info, CHART.success];

export function Overview({ students, onOpen }: { students: MockStudent[]; onOpen: (s: MockStudent) => void }) {
  const st = overviewStats(students);
  const weekly = weeklyActive(students);
  const roles = rolePopularity(students);
  const langs = languageShare(students);
  const types = typeDistribution(students).map((t) => ({ ...t, name: TYPES[t.id].name, color: TYPES[t.id].color }));
  const attention = needsAttention(students);
  const stats = [
    { v: st.total, s: "", c: "Total students" }, { v: st.activeThisWeek, s: "", c: "Active this week" },
    { v: st.avgProgress, s: "%", c: "Average progress" }, { v: st.avgReadiness, s: "%", c: "Average job readiness" },
  ];
  return (
    <div className="space-y-4">
      <motion.ul variants={listContainer} initial="hidden" animate="show" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((x, i) => (
          <motion.li key={x.c} variants={listItem} className={i === 3 ? "rounded-[20px] border border-ember/40 bg-surface p-5 shadow-ember edge-highlight" : "rounded-[20px] border border-border bg-surface p-5 edge-highlight"}>
            <StatNumber value={x.v} suffix={x.s} caption={x.c} numberClassName="text-[40px] lg:text-[52px]" delay={i * 0.08} />
          </motion.li>
        ))}
      </motion.ul>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel label="Weekly active students">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weekly} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="week" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip {...tooltipStyle} />
                <Line type="monotone" dataKey="active" name="Active" stroke={CHART.ember} strokeWidth={2.5} dot={{ r: 3, fill: CHART.ember }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel label="Video language (1st choice)">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={langs} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="85%" paddingAngle={3} stroke="none">
                  {langs.map((l, i) => <Cell key={l.id} fill={LANG_COLORS[i % LANG_COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      <Panel label="Role popularity · 1st vs 2nd choice">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={roles} layout="vertical" margin={{ left: 0, right: 12 }}>
              <CartesianGrid stroke={CHART.grid} horizontal={false} />
              <XAxis type="number" allowDecimals={false} {...axisProps} />
              <YAxis type="category" dataKey="name" width={130} {...axisProps} tickFormatter={(v: string) => (v.length > 18 ? `${v.slice(0, 17)}…` : v)} />
              <Tooltip {...tooltipStyle} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="first" name="1st choice" stackId="a" fill={CHART.ember} radius={[0, 0, 0, 0]} />
              <Bar dataKey="second" name="2nd choice" stackId="a" fill={CHART.ember2} fillOpacity={0.45} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel label="Thinking types">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={types} margin={{ left: -20, right: 8 }}>
                <CartesianGrid stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="name" {...axisProps} />
                <YAxis allowDecimals={false} {...axisProps} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="value" name="Students" radius={[8, 8, 0, 0]}>{types.map((t) => <Cell key={t.id} fill={t.color} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel label={`Needs attention · ${attention.length}`}>
          {attention.length ? (
            <ul className="divide-y divide-border">
              {attention.slice(0, 8).map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => onOpen(s)} className="grid min-h-14 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-left">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-semibold">{s.name}</span>
                      <span className="block truncate text-[12px] text-muted-foreground">{roleById(s.role1)?.name} · last active {relDays(s.daysInactive).toLowerCase()}</span>
                    </span>
                    <FallingBadge />
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-[14px] text-muted-foreground">Everyone is on track.</p>}
        </Panel>
      </div>
    </div>
  );
}
