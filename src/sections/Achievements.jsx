import { memo } from "react";
import { Calendar, ExternalLink, Trophy } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { OptimizedImage } from "@/components/OptimizedImage";
import { resolveAssetUrl } from "@/services/api";

export const Achievements = memo(function Achievements({ achievements = [] }) {
  if (achievements.length === 0) return null;

  return (
    <section id="achievements" className="py-28 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-3xl mb-14">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            Milestones &amp; Recognition
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            Achievements &amp;{" "}
            <span className="font-serif italic font-normal text-white">
              activities.
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {achievements.map((item, idx) => (
            <div
              key={item._id || idx}
              className="glass rounded-2xl overflow-hidden border border-border hover:border-primary/40 transition-all flex flex-col"
            >
              {item.image && (
                <div className="aspect-video overflow-hidden bg-surface">
                  <OptimizedImage
                    src={item.image}
                    alt={item.title}
                    width={800}
                    height={450}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 space-y-3 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs text-primary font-medium">
                    <Trophy className="w-4 h-4" />
                    <span>{item.eventName || item.organization || "Achievement"}</span>
                  </div>
                  {item.date && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.date}
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-semibold">{item.title}</h3>
                {item.organization && item.eventName && (
                  <p className="text-xs text-muted-foreground">{item.organization}</p>
                )}

                {item.description && (
                  <div className="text-sm text-muted-foreground">
                    <RichTextContent html={item.description} />
                  </div>
                )}

                <div className="flex flex-wrap gap-3 pt-2 mt-auto">
                  {item.certificate && (
                    <a
                      href={resolveAssetUrl(item.certificate)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      View Certificate
                    </a>
                  )}
                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground ml-auto"
                    >
                      Details <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
