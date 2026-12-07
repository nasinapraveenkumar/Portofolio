import { memo } from "react";
import { Code2 } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { OptimizedImage } from "@/components/OptimizedImage";
import { getIconComponent } from "@/utils/iconMap";

export const About = memo(function About({ profile }) {
  const about = profile?.about || {};
  const highlights = about.highlights || [];
  const statistics = about.statistics || [];
  const customFields = about.customFields || [];

  return (
    <section id="about" className="py-32 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Column */}
          <div className="space-y-8">
            <div className="animate-fade-in">
              <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase">
                {about.sectionTag || "About Me"}
              </span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold leading-tight animate-fade-in animation-delay-100 text-secondary-foreground">
              {about.heading || "Building the future,"}
              <span className="font-serif italic font-normal text-white">
                {" "}
                {about.headingAccent || "one component at a time."}
              </span>
            </h2>

            {about.personalIntroduction && (
              <div className="text-base font-medium text-foreground/90 animate-fade-in animation-delay-150">
                <RichTextContent html={about.personalIntroduction} />
              </div>
            )}

            <div className="space-y-4 text-muted-foreground animate-fade-in animation-delay-200 text-justify">
              <RichTextContent html={about.description} />
            </div>

            {about.careerObjective && (
              <div className="glass rounded-2xl p-6 glow-border animate-fade-in animation-delay-300">
                <p className="text-lg font-medium italic text-foreground">
                  "{about.careerObjective}"
                </p>
              </div>
            )}

            {/* Dynamic Statistics */}
            {statistics.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                {statistics.map((stat, idx) => (
                  <div key={idx} className="glass rounded-xl p-4">
                    <div className="text-2xl font-bold text-primary">
                      {stat.value}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Custom Information Fields */}
            {customFields.length > 0 && (
              <div className="grid sm:grid-cols-2 gap-3.5">
                {customFields.map((field, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col gap-1 px-4 py-3.5 rounded-xl glass border border-border/50 text-sm"
                  >
                    <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {field.label}
                    </span>
                    <span className="font-medium text-foreground leading-snug break-words">
                      {field.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column - Highlights & Optional About Image */}
          <div className="space-y-6">
            {about.profileImage && about.profileImage !== profile?.hero?.profileImage && (
              <div className="glass rounded-2xl p-2 glow-border max-w-sm mx-auto lg:mx-0">
                <OptimizedImage
                  src={about.profileImage}
                  alt="About profile"
                  width={384}
                  height={224}
                  className="w-full h-56 object-cover rounded-xl"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-6">
              {highlights.map((item, idx) => {
                const Icon = getIconComponent(item.icon, Code2);
                return (
                  <div
                    key={idx}
                    className="glass p-6 rounded-2xl animate-fade-in"
                    style={{ animationDelay: `${(idx + 1) * 100}ms` }}
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 hover:bg-primary/20">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
