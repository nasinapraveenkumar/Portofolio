import { memo } from "react";
import { Check, Code2 } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { getIconComponent } from "@/utils/iconMap";

export const Services = memo(function Services({ services = [] }) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="py-28 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            What I Offer
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            Services &amp;{" "}
            <span className="font-serif italic font-normal text-white">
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
                className="glass p-7 rounded-2xl border border-border hover:border-primary/40 transition-all flex flex-col"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">{service.title}</h3>
                {service.description && (
                  <div className="text-sm text-muted-foreground mb-5">
                    <RichTextContent html={service.description} />
                  </div>
                )}

                {Array.isArray(service.features) && service.features.length > 0 && (
                  <ul className="space-y-2 mt-auto pt-4 border-t border-border/60">
                    {service.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className="flex items-center gap-2 text-sm text-foreground/90"
                      >
                        <Check className="w-4 h-4 text-primary flex-shrink-0" />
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
});
