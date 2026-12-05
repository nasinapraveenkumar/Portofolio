import { MapPin } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { resolveAssetUrl } from "@/services/api";

export const Experience = ({ experience = [] }) => {
  if (experience.length === 0) return null;

  return (
    <section id="experience" className="py-24 border-t border-border bg-card/40">
      <div className="max-w-6xl mx-auto px-6">
        {/* Swiss Header */}
        <div className="max-w-2xl space-y-3 mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
            04 / Career Ledger
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Work{" "}
            <span className="text-muted-foreground font-normal">
              experience.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            Internships, full-stack engineering work, and continuous algorithmic problem solving.
          </p>
        </div>

        {/* Architectural Ledger Rows */}
        <div className="border-t border-border divide-y divide-border">
          {experience.map((exp, idx) => {
            const period = `${exp.startDate || ""}${
              exp.currentlyWorking
                ? " — Present"
                : exp.endDate
                ? ` — ${exp.endDate}`
                : ""
            }`;

            return (
              <div
                key={exp._id || idx}
                className="py-8 grid md:grid-cols-[260px_1fr] gap-6 items-start"
              >
                {/* Left Meta Column */}
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 font-mono-tech text-xs text-foreground">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        exp.currentlyWorking ? "bg-primary" : "bg-muted-foreground"
                      }`}
                    />
                    <span>{period}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {exp.employmentType && (
                      <span className="font-mono-tech text-[11px] px-2 py-0.5 rounded border border-border bg-card text-muted-foreground">
                        {exp.employmentType}
                      </span>
                    )}
                  </div>

                  {exp.location && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="w-3.5 h-3.5 text-primary" />
                      <span>{exp.location}</span>
                    </div>
                  )}
                </div>

                {/* Right Role Details */}
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    {exp.companyLogo && (
                      <img
                        src={resolveAssetUrl(exp.companyLogo)}
                        alt={exp.companyName}
                        className="w-10 h-10 rounded-md object-cover border border-border bg-card flex-shrink-0"
                      />
                    )}
                    <div>
                      <h3 className="font-display text-xl font-semibold text-foreground">
                        {exp.position}
                      </h3>
                      <p className="text-sm text-primary font-medium">
                        {exp.companyName}
                      </p>
                    </div>
                  </div>

                  {exp.description && (
                    <div className="text-sm text-muted-foreground leading-relaxed">
                      <RichTextContent html={exp.description} />
                    </div>
                  )}

                  {Array.isArray(exp.responsibilities) &&
                    exp.responsibilities.length > 0 && (
                      <ul className="space-y-1.5 text-xs sm:text-sm text-muted-foreground list-disc list-inside">
                        {exp.responsibilities.map((item, rIdx) => (
                          <li key={rIdx}>{item}</li>
                        ))}
                      </ul>
                    )}

                  {Array.isArray(exp.technologies) &&
                    exp.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exp.technologies.map((tech, techIdx) => (
                          <span
                            key={techIdx}
                            className="font-mono-tech text-[11px] px-2.5 py-1 rounded bg-surface border border-border text-muted-foreground"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
