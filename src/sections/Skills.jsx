import { memo, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Code2 } from "lucide-react";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import { getIconComponent } from "@/utils/iconMap";

const INITIAL_VISIBLE_SKILLS = 6;

export const Skills = memo(function Skills({ skills = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showAll, setShowAll] = useState(false);

  const visibleSkills = useMemo(
    () => skills.filter((s) => s.isVisible !== false),
    [skills]
  );

  const categories = useMemo(() => {
    const set = new Set(visibleSkills.map((s) => s.category || "General"));
    return ["All", ...Array.from(set)];
  }, [visibleSkills]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return visibleSkills;
    return visibleSkills.filter((s) => (s.category || "General") === selectedCategory);
  }, [visibleSkills, selectedCategory]);

  const isCollapsed =
    selectedCategory === "All" && !showAll && filtered.length > INITIAL_VISIBLE_SKILLS;
  const displayedSkills = isCollapsed
    ? filtered.slice(0, INITIAL_VISIBLE_SKILLS)
    : filtered;
  const canToggle =
    selectedCategory === "All" && filtered.length > INITIAL_VISIBLE_SKILLS;

  if (visibleSkills.length === 0) return null;

  return (
    <section id="skills" className="py-24 relative overflow-hidden">
      <div className="absolute top-1/3 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            Technical Arsenal
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-3 mb-4 animate-fade-in animation-delay-100 text-secondary-foreground">
            Skills &amp;{" "}
            <span className="font-serif italic font-normal text-white">
              expertise.
            </span>
          </h2>
          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            Technologies, frameworks, and tools I use to architect and ship
            reliable software.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setShowAll(false);
              }}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedSkills.map((skill, idx) => {
            const Icon = getIconComponent(skill.icon, Code2);
            const pct = Math.min(100, Math.max(0, Number(skill.proficiency) || 0));
            return (
              <div
                key={skill._id || idx}
                className="glass p-4 rounded-2xl border border-border/60 hover:border-primary/40 transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${(idx % 6) * 70}ms` }}
              >
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{skill.name}</h3>
                      <span className="text-xs text-muted-foreground">
                        {skill.category}
                      </span>
                    </div>
                  </div>
                  {skill.experienceLevel && (
                    <span className="px-2.5 py-0.5 rounded-full bg-surface text-[11px] text-primary border border-primary/20">
                      {skill.experienceLevel}
                    </span>
                  )}
                </div>

                {skill.description && (
                  <p className="text-xs text-muted-foreground mb-2.5 line-clamp-2">
                    {skill.description}
                  </p>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Proficiency</span>
                    <span className="text-foreground font-medium">{pct}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface overflow-hidden">
                    <div
                      className="h-full w-full origin-left rounded-full bg-gradient-to-r from-primary to-highlight transition-transform duration-700"
                      style={{ transform: `scaleX(${pct / 100})` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {canToggle && (
          <div className="text-center mt-10">
            <AnimatedBorderButton onClick={() => setShowAll((prev) => !prev)}>
              {showAll
                ? "Show Core Skills"
                : `View All Skills (${filtered.length})`}
              {showAll ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </AnimatedBorderButton>
          </div>
        )}
      </div>
    </section>
  );
});
