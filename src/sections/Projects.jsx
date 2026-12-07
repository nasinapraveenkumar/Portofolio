import { memo, useCallback, useMemo, useState } from "react";
import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight, Github, Layers, X } from "lucide-react";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import { RichTextContent } from "@/components/RichTextContent";
import { OptimizedImage } from "@/components/OptimizedImage";

export const Projects = memo(function Projects({ projects = [] }) {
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
      : projects.filter((p) => p.category === selectedCategory).length > filtered.length);

  const openModal = useCallback((project) => {
    setActiveProject(project);
    setActiveImgIdx(0);
  }, []);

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
    <section id="projects" className="py-32 relative overflow-hidden">
      {/* Bg glows */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-highlight/5 rounded-full blur-3xl" />
      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mx-auto max-w-3xl mb-12">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            Featured Work
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            Projects that
            <span className="font-serif italic font-normal text-white">
              {" "}
              make an impact.
            </span>
          </h2>
          <p className="text-muted-foreground animate-fade-in animation-delay-200">
            A selection of my recent work, from complex web applications to
            innovative tools that solve real-world problems.
          </p>
        </div>

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                    : "glass text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Projects Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {filtered.map((project, idx) => {
            const rawCover =
              project.thumbnail || project.images?.[0] || "/projects/praveen1.png";
            return (
              <div
                key={project._id || idx}
                className="group glass rounded-2xl overflow-hidden animate-fade-in md:row-span-1 flex flex-col"
                style={{ animationDelay: `${(idx + 1) * 100}ms` }}
              >
                {/* Image */}
                <div className="relative overflow-hidden aspect-video">
                  <OptimizedImage
                    src={rawCover}
                    alt={project.title}
                    width={1200}
                    height={675}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div
                    className="absolute inset-0 
                  bg-gradient-to-t from-card via-card/50
                   to-transparent opacity-60"
                  />

                  {/* Status / Category Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    {project.category && (
                      <span className="px-3 py-1 rounded-full glass-strong text-xs font-medium text-primary">
                        {project.category}
                      </span>
                    )}
                    {project.projectStatus && project.projectStatus !== "Completed" && (
                      <span className="px-3 py-1 rounded-full glass-strong text-xs font-medium text-highlight">
                        {project.projectStatus}
                      </span>
                    )}
                  </div>

                  {/* Overlay Links */}
                  <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {project.liveUrl && project.liveUrl !== "#" && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all"
                        title="Live Demo"
                      >
                        <ArrowUpRight className="w-5 h-5" />
                      </a>
                    )}
                    {project.githubUrl && project.githubUrl !== "#" && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all"
                        title="GitHub Repository"
                      >
                        <Github className="w-5 h-5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="p-3 rounded-full glass hover:bg-primary hover:text-primary-foreground transition-all"
                      title="Project Details"
                    >
                      <Layers className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      className="text-left"
                    >
                      <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                        {project.title}
                      </h3>
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal(project)}
                      aria-label={`Inspect ${project.title}`}
                    >
                      <ArrowUpRight
                        className="w-5 h-5 
                      text-muted-foreground group-hover:text-primary
                       group-hover:translate-x-1 
                       group-hover:-translate-y-1 transition-all"
                      />
                    </button>
                  </div>

                  <div className="text-muted-foreground text-sm line-clamp-3">
                    <RichTextContent html={project.description} />
                  </div>

                  {(project.startDate || project.completionDate) && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5 text-primary" />
                      <span>
                        {project.startDate}
                        {project.completionDate ? ` — ${project.completionDate}` : ""}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mt-auto pt-2">
                    {(project.technologies || []).map((tag, tagIdx) => (
                      <span
                        key={tagIdx}
                        className="px-4 py-1.5 rounded-full bg-surface text-xs font-medium border border-border/50 text-muted-foreground hover:border-primary/50 hover:text-primary transition-all duration-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All CTA */}
        {(hasMoreToShow || showAll) && (
          <div className="text-center mt-12 animate-fade-in animation-delay-500">
            <AnimatedBorderButton onClick={() => setShowAll((prev) => !prev)}>
              {showAll ? "Show Featured Only" : "View All Projects"}
              <ArrowUpRight className="w-5 h-5" />
            </AnimatedBorderButton>
          </div>
        )}
      </div>

      {/* Project Details & Gallery Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="glass-strong rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 glass-strong z-10">
              <div>
                <h3 className="text-xl font-bold">{activeProject.title}</h3>
                <p className="text-xs text-muted-foreground">
                  {activeProject.category} · {activeProject.projectStatus}
                </p>
              </div>
              <button
                onClick={() => setActiveProject(null)}
                className="p-2 rounded-full hover:bg-surface"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {modalImages.length > 0 && (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-surface">
                    <OptimizedImage
                      src={modalImages[activeImgIdx]}
                      alt={activeProject.title}
                      width={1200}
                      height={675}
                      loading="eager"
                      className="w-full h-full object-cover"
                    />
                    {modalImages.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx(
                              (prev) => (prev - 1 + modalImages.length) % modalImages.length
                            )
                          }
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full glass-strong hover:bg-primary hover:text-primary-foreground"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImgIdx((prev) => (prev + 1) % modalImages.length)
                          }
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full glass-strong hover:bg-primary hover:text-primary-foreground"
                        >
                          <ChevronRight className="w-5 h-5" />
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
                          className={`w-20 h-14 rounded-lg overflow-hidden border-2 flex-shrink-0 ${
                            i === activeImgIdx ? "border-primary" : "border-transparent opacity-60"
                          }`}
                        >
                          <OptimizedImage
                            src={img}
                            alt=""
                            width={80}
                            height={56}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="text-muted-foreground leading-relaxed">
                <RichTextContent html={activeProject.description} />
              </div>

              {(activeProject.startDate || activeProject.completionDate) && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>
                    Timeline: {activeProject.startDate || "N/A"} —{" "}
                    {activeProject.completionDate || "Ongoing"}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {(activeProject.technologies || []).map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-surface text-xs border border-border text-muted-foreground"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                {activeProject.liveUrl && activeProject.liveUrl !== "#" && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
                  >
                    Live Demo <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
                {activeProject.githubUrl && activeProject.githubUrl !== "#" && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass text-sm font-medium hover:border-primary/50"
                  >
                    <Github className="w-4 h-4" /> Source Code
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
