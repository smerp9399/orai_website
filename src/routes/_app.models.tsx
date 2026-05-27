import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { MODELS, gradeColorClass, formatDownloads, type Grade } from "@/lib/models-data";

export const Route = createFileRoute("/_app/models")({
  head: () => ({
    meta: [
      { title: "Audited models — ORAI" },
      { name: "description", content: "Browse responsibly-audited AI models. Filter by task, grade, and risk dimension." },
      { property: "og:title", content: "Audited models — ORAI" },
      { property: "og:description", content: "Browse responsibly-audited AI models with public scorecards." },
    ],
  }),
  component: ModelsPage,
});

const TASKS = ["All", "Text generation", "Image classification", "Code generation", "Tabular · finance", "Tabular · HR", "Medical imaging", "Recommendation", "Speech recognition"];
const GRADES: ("All" | Grade)[] = ["All", "A", "B", "C", "D"];

function ModelsPage() {
  const [q, setQ] = useState("");
  const [task, setTask] = useState<string>("All");
  const [grade, setGrade] = useState<"All" | Grade>("All");
  const [sort, setSort] = useState<"score" | "recent" | "downloads">("score");

  const items = useMemo(() => {
    let list = MODELS.filter((m) =>
      (q ? (m.name + m.org).toLowerCase().includes(q.toLowerCase()) : true) &&
      (task === "All" || m.task === task) &&
      (grade === "All" || m.grade === grade)
    );
    list = [...list].sort((a, b) => {
      if (sort === "score") return b.score - a.score;
      if (sort === "downloads") return b.downloads - a.downloads;
      return b.audited.localeCompare(a.audited);
    });
    return list;
  }, [q, task, grade, sort]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col gap-1">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Catalog</p>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Audited models</h1>
        <p className="mt-2 text-muted-foreground">
          {items.length} of {MODELS.length} models · public scorecards
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="space-y-7">
          <FilterGroup label="Task">
            <div className="flex flex-col">
              {TASKS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTask(t)}
                  className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${task === t ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </FilterGroup>

          <FilterGroup label="Grade">
            <div className="flex flex-wrap gap-1.5">
              {GRADES.map((g) => (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`rounded-md border px-3 py-1.5 font-mono text-sm font-semibold transition-colors ${grade === g ? "border-foreground bg-foreground text-background" : "border-border text-muted-foreground hover:border-foreground/40"}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </FilterGroup>
        </aside>

        {/* Main */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search models or organizations…"
                className="w-full rounded-md border border-border bg-card py-2.5 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground/40"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="rounded-md border border-border bg-card px-3 py-2.5 text-sm outline-none focus:border-foreground/40"
            >
              <option value="score">Sort: Highest score</option>
              <option value="recent">Sort: Recently audited</option>
              <option value="downloads">Sort: Most downloads</option>
            </select>
          </div>

          {/* Table */}
          <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card">
            <div className="hidden grid-cols-12 gap-3 border-b border-border bg-muted/40 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:grid">
              <div className="col-span-5">Model</div>
              <div className="col-span-2">Task</div>
              <div className="col-span-1 text-center">Grade</div>
              <div className="col-span-2 text-right">Score</div>
              <div className="col-span-2 text-right">Audited</div>
            </div>
            <ul>
              {items.map((m) => (
                <li key={m.id} className="border-b border-border last:border-b-0">
                  <Link
                    to="/models/$id"
                    params={{ id: m.id }}
                    className="grid grid-cols-12 items-center gap-3 px-5 py-4 transition-colors hover:bg-muted/40"
                  >
                    <div className="col-span-12 md:col-span-5">
                      <div className="text-xs text-muted-foreground">{m.org}</div>
                      <div className="font-mono text-sm font-semibold">{m.name}</div>
                      <div className="mt-0.5 text-xs text-muted-foreground md:hidden">{m.task} · {m.params}</div>
                    </div>
                    <div className="col-span-2 hidden text-sm text-muted-foreground md:block">{m.task}</div>
                    <div className="col-span-1 hidden text-center md:block">
                      <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md border font-mono text-xs font-bold ${gradeColorClass(m.grade)}`}>
                        {m.grade}
                      </span>
                    </div>
                    <div className="col-span-2 hidden text-right font-mono text-sm md:block">
                      <span className="font-semibold">{m.score}</span>
                      <span className="text-muted-foreground">/100</span>
                    </div>
                    <div className="col-span-2 hidden text-right text-xs text-muted-foreground md:block">
                      {m.audited}
                      <div>{formatDownloads(m.downloads)} ↓</div>
                    </div>
                  </Link>
                </li>
              ))}
              {items.length === 0 && (
                <li className="px-5 py-12 text-center text-sm text-muted-foreground">No models match your filters.</li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</h3>
      {children}
    </div>
  );
}
