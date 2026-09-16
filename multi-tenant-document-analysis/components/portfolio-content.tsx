"use client";

// Design-system sample data (fp-design-system/v3 ui_kits/flippositive-app/PortfolioScreen.jsx).
// Placeholder until this screen reads real project data — see the design
// system's canonical deal (2808 Edison St) used consistently across the app.
import { Panel } from "@/components/fp/panel";
import { StatCard } from "@/components/fp/stat-card";
import { ProgressBar } from "@/components/fp/progress-bar";
import { MetricRow } from "@/components/fp/metric-row";
import { DataTable, type DataTableColumn } from "@/components/fp/data-table";
import { Tag } from "@/components/fp/tag";

const money = (n: number) => "$" + n.toLocaleString();

const SCHEDULE_TONE = {
  up: "var(--status-ontrack-fg)",
  down: "var(--status-risk-fg)",
  warn: "var(--status-pending-fg)",
} as const;

const PROJECTS = [
  { address: "2808 Edison St", location: "South Bend, IN · Fix & flip", phase: "Rehab", budgetUsed: 26830, budget: 40000, schedule: "4d ahead", scheduleTone: "up", arv: "$280,000", roi: "17.84%", status: "On track", statusTone: "ontrack" },
  { address: "1425 Riverside Dr", location: "Elkhart, IN · Fix & flip", phase: "Listed", budgetUsed: 61200, budget: 62000, schedule: "on time", scheduleTone: "up", arv: "$319,000", roi: "19.10%", status: "On track", statusTone: "ontrack" },
  { address: "740 Portage Ave", location: "South Bend, IN · New construction", phase: "Framing", budgetUsed: 148900, budget: 132000, schedule: "11d late", scheduleTone: "down", arv: "$412,000", roi: "9.60%", status: "At risk", statusTone: "risk" },
  { address: "512 Sycamore Ln", location: "Mishawaka, IN · Fix & flip", phase: "Punch list", budgetUsed: 38400, budget: 41000, schedule: "2d late", scheduleTone: "warn", arv: "$246,000", roi: "16.20%", status: "Pending", statusTone: "pending" },
  { address: "3301 Lincolnway W", location: "South Bend, IN · New construction", phase: "Permitting", budgetUsed: 9800, budget: 214000, schedule: "on time", scheduleTone: "up", arv: "$389,000", roi: "21.40%", status: "On track", statusTone: "ontrack" },
] as const;

const BURNDOWN = [
  { month: "Jan", value: 62 },
  { month: "Feb", value: 88 },
  { month: "Mar", value: 130 },
  { month: "Apr", value: 176 },
  { month: "May", value: 208 },
  { month: "Jun", value: 240 },
  { month: "Jul", value: 260 },
  { month: "Aug", value: 186 },
];

const columns: DataTableColumn[] = [
  { key: "property", header: "PROPERTY", width: "2.1fr", primary: true },
  { key: "phase", header: "PHASE", width: ".9fr" },
  { key: "used", header: "BUDGET USED", width: "1.5fr", foldFull: true },
  { key: "sched", header: "SCHEDULE", width: "1fr" },
  { key: "arv", header: "ARV", width: ".8fr", mono: true },
  { key: "roi", header: "NET ROI", width: ".8fr" },
  { key: "status", header: "STATUS", width: ".9fr" },
];

export function PortfolioContent() {
  const rows = PROJECTS.map((p) => ({
    property: (
      <div>
        <div className="text-[13px] font-semibold text-fp-text-primary">{p.address}</div>
        <div className="mt-px text-[11px] text-fp-text-muted">{p.location}</div>
      </div>
    ),
    phase: <span className="text-[11.5px] text-fp-text-secondary">{p.phase}</span>,
    used: (
      <div>
        <ProgressBar value={(p.budgetUsed / p.budget) * 100} tone={p.budgetUsed > p.budget ? "over" : "accent"} />
        <div className="mt-[5px] font-mono text-[10.5px] text-fp-text-muted">
          {money(p.budgetUsed)} / {money(p.budget)}
        </div>
      </div>
    ),
    sched: (
      <span className="font-mono text-[11.5px]" style={{ color: SCHEDULE_TONE[p.scheduleTone] }}>
        {p.schedule}
      </span>
    ),
    arv: p.arv,
    roi: <span className="font-mono font-bold text-fp-status-ontrack-fg">{p.roi}</span>,
    status: <Tag tone={p.statusTone}>{p.status}</Tag>,
  }));

  const maxBurndown = Math.max(...BURNDOWN.map((b) => b.value));

  return (
    <div>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Capital deployed" value="$1.42M" delta="+$186K this month" />
        <StatCard label="Projected net profit" value="$312,400" delta="across 5 projects" />
        <StatCard label="Blended net ROI" value="17.2%" delta="▲ 1.4 pts vs Q1" deltaTone="up" />
        <StatCard label="Holding cost / day" value="$284" delta="$8,520 / month" deltaTone="warn" />
        <StatCard label="Draws outstanding" value="$86,300" delta="1 awaiting approval" deltaTone="warn" />
        <StatCard label="Days on schedule" value="+4" delta="portfolio-weighted" deltaTone="up" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Panel
          title="Active projects"
          action={<span className="text-[11px] text-fp-text-muted">Budget vs actual · schedule variance · net ROI</span>}
        >
          <DataTable columns={columns} rows={rows} />
        </Panel>

        <div className="flex flex-col gap-4">
          <Panel title="Capital burndown" subtitle="Committed vs drawn, all projects" padded>
            <div className="flex h-[120px] items-end gap-[7px]">
              {BURNDOWN.map((b) => (
                <div key={b.month} className="flex h-full flex-1 flex-col justify-end gap-[3px]">
                  <div
                    className="rounded-t-[3px]"
                    style={{
                      height: `${(b.value / maxBurndown) * 100}%`,
                      background: b.month === "Aug" ? "var(--fp-orange-500)" : "#2E4468",
                    }}
                  />
                  <div className="text-center text-[9px] text-fp-text-faint">{b.month}</div>
                </div>
              ))}
            </div>
          </Panel>
          <Panel title="Cost of financing" padded>
            <MetricRow label="Monthly interest" value="$8,940" divider={false} />
            <MetricRow label="Total to date" value="$41,220" divider={false} />
            <MetricRow label="Blended rate" value="11.4%" />
            <MetricRow label="Holding cost / day" value="$284" emphasis divider={false} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
