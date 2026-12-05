import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Github,
  Layers,
  X,
} from "lucide-react";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import { RichTextContent } from "@/components/RichTextContent";
import { resolveAssetUrl } from "@/services/api";

export const Projects = ({ projects = [] }) => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [showAll, setShowAll] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const categories = useMemo(() => {
    const cats = new Set(projects.map((p) => p.category).filter(Boolean));
    return ["All", ...Array.from(cats)];
  }, [projects]);

  const filtered = useMemo(() => {
    const byCat =
      selectedCategory === "All"
        ? projects
        : projects.filter((p) => p.category === selectedCategory);
    if (showAll) return byCat;
    const featuredOrTop = byCat.filter((p) => p.featured);
    if (featuredOrTop.length >= 2) return featuredOrTop.slice(0, 4);
    return byCat.slice(0, 4);
  }, [projects, selectedCategory, showAll]);

  const hasMoreToShow =
    !showAll &&
    (selectedCategory === "All"
      ? projects.length > filtered.length
      : projects.filter((p) => p.category === selectedCategory).length >
        filtered.length);

  const openModal = (project) => {
    setActiveProject(project);
    setActiveImgIdx(0);
  };

  const modalImages = useMemo(() => {
    if (!activeProject) return [];
    const list = [
      activeProject.thumbnail,
      ...(Array.isArray(activeProject.images) ? activeProject.images : []),
    ].filter(Boolean);
    return Array.from(new Set(list));
  }, [activeProject]);

  if (projects.length === 0) return null;

  return (
    <section id="projects" className="py-24 border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-6">
        {/* Swiss Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div className="space-y-3 max-w-2xl">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
              03 / Selected Work
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
              Projects &amp;{" "}
              <span className="text-muted-foreground font-normal">
                case studies.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              Full-stack applications, engineering systems, and tools designed to solve real problems cleanly.
            </p>
          </div>

          {categories.length > 2 && (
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
          )}
        </div>

        {/* Case Study Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {filtered.map((project, idx) => {
            const cover = resolveAssetUrl(
              project.thumbnail || project.images?.[0] || "/projects/praveen1.png"
            );
            const indexNum = String(idx + 1).padStart(2, "0");

            return (
              <article
                key={project._id || idx}
                className="group border border-border bg-card rounded-lg overflow-hidden flex flex-col hover:border-muted-foreground/60 transition-colors"
              >
                {/* Clean Screenshot Presentation */}
                <button
                  type="button"
                  onClick={() => openModal(project)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-surface border-b border-border text-left block"
                >
                  <img
                    src={cover}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Case Study Body */}
                <div className="p-6 flex-1 flex flex-col gap-4">
                  {/* Monospace Meta Row */}
                  <div className="flex items-center justify-between gap-3 font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground">
                    <span>
                      <span className="text-primary">{indexNum}</span> /{" "}
                      {project.category || "Project"}
                    </span>
                    <div className="flex items-center gap-3">
                      {(project.startDate || project.completionDate) && (
                        <span>
                          {project.startDate}
                          {project.completionDate
                            ? ` — ${project.completionDate}`
                            : ""}
                        </span>
                      )}
                      {project.projectStatus && (
                        <span className="px-2 py-0.5 rounded border border-border bg-surface text-foreground">
                          {project.projectStatus}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Rich Description */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="text-left"
                    >
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                    </button>

                    <div className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                      <RichTextContent html={project.description} />
                    </div>
                  </div>

                  {/* Tech Stack Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(project.technologies || []).map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="font-mono-tech text-[11px] px-2.5 py-1 rounded bg-surface border border-border text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Action Footer */}
                  <div className="mt-auto pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:text-primary transition-colors"
                    >
                      <Layers className="w-3.5 h-3.5 text-primary" />
                      View case study
                    </button>

                    <div className="flex items-center gap-4">
                      {project.githubUrl && project.githubUrl !== "#" && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                          Code
                        </a>
                      )}
                      {project.liveUrl && project.liveUrl !== "#" && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-mono-tech text-primary hover:underline"
                        >
                          Live <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {(hasMoreToShow || showAll) && (
          <div className="mt-12 flex justify-center">
            <AnimatedBorderButton onClick={() => setShowAll((prev) => !prev)}>
              {showAll ? "Show featured projects" : "Explore all projects"}
              <ArrowUpRight className="w-4 h-4" />
            </AnimatedBorderButton>
          </div>
        )}
      </div>

      {/* Case Study Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="bg-card rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface sticky top-0 z-10">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {activeProject.title}
                </h3>
                <p className="font-mono-tech text-[11px] text-muted-foreground uppercase tracking-wider">
                  {activeProject.category} · {activeProject.projectStatus}
                </p>
              </div>
              <button
                onClick={() => setActiveProject(null)}
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-card"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {modalImages.length > 0 && (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-md overflow-hidden border border-border bg-background">
                    <img
                      src={resolveAssetUrl(modalImages[activeImgIdx])}
                      alt={activeProject.title}
                      className="w-full h-full object-cover"
                    />
                    {modalImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx(
                              (prev) =>
                                (prev - 1 + modalImages.length) %
                                modalImages.length
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-md bg-card/90 border border-border hover:border-primary"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx(
                              (prev) => (prev + 1) % modalImages.length
                            )
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-md bg-card/90 border border-border hover:border-primary"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {modalImages.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {modalImages.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveImgIdx(i)}
                          className={`w-20 h-14 rounded overflow-hidden border flex-shrink-0 ${
                            i === activeImgIdx
                              ? "border-primary"
                              : "border-border opacity-60 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={resolveAssetUrl(img)}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="text-sm text-muted-foreground leading-relaxed">
                <RichTextContent html={activeProject.description} />
              </div>

              {(activeProject.startDate || activeProject.completionDate) && (
                <div className="font-mono-tech text-xs text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {activeProject.startDate || "N/A"} —{" "}
                    {activeProject.completionDate || "Ongoing"}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {(activeProject.technologies || []).map((tech, idx) => (
                  <span
                    key={idx}
                    className="font-mono-tech px-2.5 py-1 rounded bg-surface text-[11px] border border-border text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-3 border-t border-border">
                {activeProject.liveUrl && activeProject.liveUrl !== "#" && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-primary text-primary-foreground text-xs font-semibold"
                  >
                    Live Demo <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                {activeProject.githubUrl && activeProject.githubUrl !== "#" && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-border bg-surface text-xs font-medium hover:border-primary"
                  >
                    <Github className="w-3.5 h-3.5" /> Source Code
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
