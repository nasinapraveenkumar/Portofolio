import { GraduationCap } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { resolveAssetUrl } from "@/services/api";

export const Education = ({ education = [] }) => {
  if (education.length === 0) return null;

  return (
    <section id="education" className="py-24 border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl space-y-3 mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
            05 / Academic Background
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Education &amp;{" "}
            <span className="text-muted-foreground font-normal">
              foundations.
            </span>
          </h2>
        </div>

        {/* Swiss Bordered Grid */}
        <div className="grid md:grid-cols-2 border border-border rounded-lg overflow-hidden bg-card divide-y md:divide-y-0 md:divide-x divide-border">
          {education.map((edu, idx) => (
            <div key={edu._id || idx} className="p-6 sm:p-8 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {edu.institutionLogo ? (
                    <img
                      src={resolveAssetUrl(edu.institutionLogo)}
                      alt={edu.institutionName}
                      className="w-11 h-11 rounded-md object-cover border border-border flex-shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-md bg-surface border border-border flex items-center justify-center flex-shrink-0">
                      <GraduationCap className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <div>
                    <span className="font-mono-tech text-xs text-primary">
                      {edu.startYear} — {edu.endYear || "Present"}
                    </span>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-foreground mt-0.5">
                      {edu.degree}
                      {edu.branch ? ` · ${edu.branch}` : ""}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {edu.institutionName}
                    </p>
                  </div>
                </div>

                {edu.grade && (
                  <span className="font-mono-tech px-2.5 py-1 rounded bg-surface border border-border text-xs font-medium text-primary flex-shrink-0">
                    {edu.grade}
                  </span>
                )}
              </div>

              {edu.description && (
                <div className="text-sm text-muted-foreground leading-relaxed">
                  <RichTextContent html={edu.description} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
