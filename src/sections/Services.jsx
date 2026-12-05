import { Check, Code2 } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { getIconComponent } from "@/utils/iconMap";

export const Services = ({ services = [] }) => {
  if (services.length === 0) return null;

  return (
    <section id="services" className="py-24 border-t border-border bg-card/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl space-y-3 mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
            08 / Capabilities
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Services &amp;{" "}
            <span className="text-muted-foreground font-normal">
              solutions.
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, idx) => {
            const Icon = getIconComponent(service.icon, Code2);
            return (
              <div
                key={service._id || idx}
                className="border border-border bg-card p-6 rounded-lg flex flex-col gap-4 hover:border-muted-foreground/60 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs text-primary">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>

                <h3 className="font-display text-xl font-semibold text-foreground">
                  {service.title}
                </h3>

                {service.description && (
                  <div className="text-sm text-muted-foreground leading-relaxed">
                    <RichTextContent html={service.description} />
                  </div>
                )}

                {Array.isArray(service.features) &&
                  service.features.length > 0 && (
                    <ul className="space-y-2 mt-auto pt-4 border-t border-border">
                      {service.features.map((feat, fIdx) => (
                        <li
                          key={fIdx}
                          className="flex items-center gap-2 text-xs sm:text-sm text-foreground/90"
                        >
                          <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
