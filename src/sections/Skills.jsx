import { useMemo, useState } from "react";
import { Code2 } from "lucide-react";
import { getIconComponent } from "@/utils/iconMap";

export const Skills = ({ skills = [] }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const visibleSkills = useMemo(
    () => skills.filter((s) => s.isVisible !== false),
    [skills]
  );

  const categories = useMemo(() => {
    const set = new Set(visibleSkills.map((s) => s.category || "General"));
    return ["All", ...Array.from(set)];
  }, [visibleSkills]);

  const grouped = useMemo(() => {
    const list =
      selectedCategory === "All"
        ? visibleSkills
        : visibleSkills.filter(
            (s) => (s.category || "General") === selectedCategory
          );

    const map = new Map();
    for (const sk of list) {
      const cat = sk.category || "General";
      if (!map.has(cat)) map.set(cat, []);
      map.get(cat).push(sk);
    }
    return Array.from(map.entries());
  }, [visibleSkills, selectedCategory]);

  if (visibleSkills.length === 0) return null;

  return (
    <section id="skills" className="py-24 border-t border-border bg-card/40">
      <div className="max-w-6xl mx-auto px-6">
        {/* Swiss Header + Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="space-y-3">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
              02 / Technical Matrix
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
              Skills &amp;{" "}
              <span className="text-muted-foreground font-normal">
                technologies.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-md font-mono-tech text-xs transition-colors border ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground border-primary font-semibold"
                    : "bg-card text-muted-foreground border-border hover:border-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Categorized Technical Ledger */}
        <div className="border-t border-border divide-y divide-border">
          {grouped.map(([categoryName, categorySkills]) => (
            <div
              key={categoryName}
              className="py-8 grid lg:grid-cols-12 gap-6 items-start"
            >
              <div className="lg:col-span-3 space-y-1">
                <h3 className="font-display text-base font-semibold text-foreground">
                  {categoryName}
                </h3>
                <p className="font-mono-tech text-[11px] text-muted-foreground">
                  {categorySkills.length}{" "}
                  {categorySkills.length === 1 ? "skill" : "skills"}
                </p>
              </div>

              <div className="lg:col-span-9 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categorySkills.map((skill, idx) => {
                  const Icon = getIconComponent(skill.icon, Code2);
                  const pct = Math.min(
                    100,
                    Math.max(0, Number(skill.proficiency) || 0)
                  );
                  return (
                    <div
                      key={skill._id || idx}
                      className="p-4 rounded-md border border-border bg-card hover:border-primary/60 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="font-medium text-sm text-foreground truncate">
                            {skill.name}
                          </span>
                        </div>
                        {skill.experienceLevel && (
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-muted-foreground flex-shrink-0">
                            {skill.experienceLevel}
                          </span>
                        )}
                      </div>

                      {skill.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {skill.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1 bg-surface overflow-hidden rounded-full">
                          <div
                            className="h-full bg-primary transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="font-mono-tech text-[11px] tabular-nums text-muted-foreground">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
