import { memo } from "react";
import { GraduationCap } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { OptimizedImage } from "@/components/OptimizedImage";

export const Education = memo(function Education({ education = [] }) {
  if (education.length === 0) return null;

  return (
    <section id="education" className="py-28 relative overflow-hidden">
      <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mb-14">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            Academic Background
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            Education &amp;{" "}
            <span className="font-serif italic font-normal text-white">
              foundations.
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {education.map((edu, idx) => (
            <div
              key={edu._id || idx}
              className="glass p-6 rounded-2xl border border-primary/20 hover:border-primary/50 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${(idx + 1) * 100}ms` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {edu.institutionLogo ? (
                    <OptimizedImage
                      src={edu.institutionLogo}
                      alt={edu.institutionName}
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-xl object-cover border border-border flex-shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                  )}
                  <div>
                    <span className="text-xs font-medium text-primary">
                      {edu.startYear} — {edu.endYear || "Present"}
                    </span>
                    <h3 className="text-xl font-semibold mt-0.5">
                      {edu.degree}
                      {edu.branch ? ` in ${edu.branch}` : ""}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {edu.institutionName}
                    </p>
                  </div>
                </div>

                {edu.grade && (
                  <span className="px-3 py-1 rounded-full bg-surface text-xs font-semibold text-primary border border-primary/30 flex-shrink-0">
                    {edu.grade}
                  </span>
                )}
              </div>

              {edu.description && (
                <div className="text-sm text-muted-foreground mt-4">
                  <RichTextContent html={edu.description} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
