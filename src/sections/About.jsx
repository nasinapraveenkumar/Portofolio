import { Code2 } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { getIconComponent } from "@/utils/iconMap";
import { resolveAssetUrl } from "@/services/api";

export const About = ({ profile }) => {
  const about = profile?.about || {};
  const highlights = about.highlights || [];
  const statistics = about.statistics || [];
  const customFields = about.customFields || [];

  return (
    <section id="about" className="py-24 border-t border-border bg-background">
      <div className="max-w-6xl mx-auto px-6">
        {/* Swiss Section Header */}
        <div className="grid lg:grid-cols-12 gap-6 items-end mb-14">
          <div className="lg:col-span-4">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
              01 / {about.sectionTag || "About Me"}
            </span>
          </div>
          <div className="lg:col-span-8">
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-foreground">
              {about.heading || "Building the future,"}{" "}
              <span className="text-muted-foreground font-normal">
                {about.headingAccent || "one component at a time."}
              </span>
            </h2>
          </div>
        </div>

        {/* Editorial Two-Column Body */}
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          {/* Left: Narrative & Pull-Quote */}
          <div className="lg:col-span-7 space-y-6">
            {about.personalIntroduction && (
              <div className="text-base sm:text-lg font-medium text-foreground leading-relaxed">
                <RichTextContent html={about.personalIntroduction} />
              </div>
            )}

            <div className="text-sm sm:text-base text-muted-foreground leading-relaxed space-y-4">
              <RichTextContent html={about.description} />
            </div>

            {about.careerObjective && (
              <blockquote className="border-l-2 border-primary pl-5 py-1 text-base sm:text-lg font-display text-foreground leading-snug">
                "{about.careerObjective}"
              </blockquote>
            )}

            {/* Key Metrics & Metadata Strip */}
            {(statistics.length > 0 || customFields.length > 0) && (
              <div className="pt-4 border-t border-border grid sm:grid-cols-2 gap-6">
                {statistics.length > 0 && (
                  <div className="flex flex-wrap gap-6">
                    {statistics.map((stat, idx) => (
                      <div key={idx}>
                        <div className="font-display text-2xl sm:text-3xl font-semibold text-foreground tabular-nums">
                          {stat.value}
                        </div>
                        <div className="font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground mt-0.5">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {customFields.length > 0 && (
                  <dl className="space-y-2">
                    {customFields.map((field, idx) => (
                      <div
                        key={idx}
                        className="flex items-baseline justify-between gap-4 text-xs border-b border-border/60 pb-1.5"
                      >
                        <dt className="font-mono-tech uppercase tracking-wider text-muted-foreground">
                          {field.label}
                        </dt>
                        <dd className="font-medium text-foreground text-right">
                          {field.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )}
          </div>

          {/* Right: Numbered Principles List */}
          <div className="lg:col-span-5 space-y-6">
            {about.profileImage &&
              about.profileImage !== profile?.hero?.profileImage && (
                <div className="border border-border bg-card p-2 rounded-lg">
                  <img
                    src={resolveAssetUrl(about.profileImage)}
                    alt="About portrait"
                    className="w-full h-56 object-cover rounded-[4px]"
                  />
                </div>
              )}

            <div className="border-t border-border divide-y divide-border">
              {highlights.map((item, idx) => {
                const Icon = getIconComponent(item.icon, Code2);
                return (
                  <div
                    key={idx}
                    className="py-5 flex items-start gap-4 group"
                  >
                    <span className="font-mono-tech text-xs text-primary pt-1">
                      0{idx + 1}
                    </span>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-medium text-foreground group-hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                        <Icon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
