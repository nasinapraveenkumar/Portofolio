import { memo, useState } from "react";
import { ChevronDown, ChevronUp, MapPin } from "lucide-react";
import { AnimatedBorderButton } from "@/components/AnimatedBorderButton";
import { RichTextContent } from "@/components/RichTextContent";
import { OptimizedImage } from "@/components/OptimizedImage";

const INITIAL_VISIBLE_EXPERIENCE = 3;

export const Experience = memo(function Experience({ experience = [] }) {
  const [showAll, setShowAll] = useState(false);

  if (experience.length === 0) return null;

  const hasMore = experience.length > INITIAL_VISIBLE_EXPERIENCE;
  const visibleExperiences =
    showAll || !hasMore
      ? experience
      : experience.slice(0, INITIAL_VISIBLE_EXPERIENCE);

  return (
    <section id="experience" className="py-32 relative overflow-hidden">
      <div
        className="absolute top-1/2 left-1/4 w-96
       h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2"
      />

      <div className="container mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="max-w-3xl mb-16">
          <span
            className="text-secondary-foreground text-sm
           font-medium tracking-wider uppercase animate-fade-in"
          >
            Career Journey
          </span>
          <h2
            className="text-4xl md:text-5xl font-bold
           mt-4 mb-6 animate-fade-in animation-delay-100
            text-secondary-foreground"
          >
            Experience that{" "}
            <span className="font-serif italic font-normal text-white">
              {" "}
              speaks volumes.
            </span>
          </h2>

          <p
            className="text-muted-foreground
           animate-fade-in animation-delay-200"
          >
            A timeline of my professional growth, internships, projects, and
            continuous engineering development.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          <div className="timeline-glow absolute left-0 md:left-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/70 via-primary/30 to-transparent md:-translate-x-1/2 shadow-[0_0_20px_rgba(228,228,231,0.35)]" />

          {/* Experience Items */}
          <div className="space-y-12">
            {visibleExperiences.map((exp, idx) => {
              const period = `${exp.startDate || ""}${
                exp.currentlyWorking
                  ? " — Present"
                  : exp.endDate
                  ? ` — ${exp.endDate}`
                  : ""
              }`;
              const isLeft = idx % 2 === 0;

              return (
                <div
                  key={exp._id || idx}
                  className="relative grid md:grid-cols-2 gap-8 animate-fade-in"
                  style={{ animationDelay: `${(idx + 1) * 150}ms` }}
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-0 md:left-1/2 top-0 w-3 h-3 bg-primary rounded-full -translate-x-1/2 ring-4 ring-background z-10">
                    {exp.currentlyWorking && (
                      <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75" />
                    )}
                  </div>

                  {/* Content */}
                  <div
                    className={`pl-8 md:pl-0 ${
                      isLeft ? "md:pr-16 md:text-right" : "md:col-start-2 md:pl-16"
                    }`}
                  >
                    <div className="glass p-6 rounded-2xl border border-primary/30 hover:border-primary/50 transition-all duration-500">
                      <div
                        className={`flex items-center gap-3 flex-wrap ${
                          isLeft ? "md:justify-end" : ""
                        }`}
                      >
                        <span className="text-sm text-primary font-medium">
                          {period}
                        </span>
                        {exp.employmentType && (
                          <span className="px-2.5 py-0.5 rounded-full bg-surface text-xs text-muted-foreground border border-border">
                            {exp.employmentType}
                          </span>
                        )}
                      </div>

                      <div
                        className={`flex items-center gap-3 mt-2 ${
                          isLeft ? "md:flex-row-reverse" : ""
                        }`}
                      >
                        {exp.companyLogo && (
                          <OptimizedImage
                            src={exp.companyLogo}
                            alt={exp.companyName}
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-lg object-cover border border-border flex-shrink-0"
                          />
                        )}
                        <div>
                          <h3 className="text-xl font-semibold">{exp.position}</h3>
                          <p className="text-muted-foreground">{exp.companyName}</p>
                        </div>
                      </div>

                      {exp.location && (
                        <div
                          className={`flex items-center gap-1.5 text-xs text-muted-foreground mt-2 ${
                            isLeft ? "md:justify-end" : ""
                          }`}
                        >
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          <span>{exp.location}</span>
                        </div>
                      )}

                      {exp.description && (
                        <div className="text-sm text-muted-foreground mt-4 text-left">
                          <RichTextContent html={exp.description} />
                        </div>
                      )}

                      {Array.isArray(exp.responsibilities) &&
                        exp.responsibilities.length > 0 && (
                          <ul className="mt-3 space-y-1 text-xs text-muted-foreground text-left list-disc list-inside">
                            {exp.responsibilities.map((item, rIdx) => (
                              <li key={rIdx}>{item}</li>
                            ))}
                          </ul>
                        )}

                      {Array.isArray(exp.technologies) &&
                        exp.technologies.length > 0 && (
                          <div
                            className={`flex flex-wrap gap-2 mt-4 ${
                              isLeft ? "md:justify-end" : ""
                            }`}
                          >
                            {exp.technologies.map((tech, techIdx) => (
                              <span
                                key={techIdx}
                                className="px-3 py-1 bg-surface text-xs rounded-full text-muted-foreground"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {hasMore && (
          <div className="text-center mt-12">
            <AnimatedBorderButton onClick={() => setShowAll((prev) => !prev)}>
              {showAll
                ? "Show Fewer Experiences"
                : `View All Experiences (${experience.length})`}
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
