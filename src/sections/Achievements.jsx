import { Calendar, ExternalLink, Trophy } from "lucide-react";
import { RichTextContent } from "@/components/RichTextContent";
import { resolveAssetUrl } from "@/services/api";

export const Achievements = ({ achievements = [] }) => {
  if (achievements.length === 0) return null;

  return (
    <section
      id="achievements"
      className="py-24 border-t border-border bg-background"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl space-y-3 mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
            07 / Milestones
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Achievements &amp;{" "}
            <span className="text-muted-foreground font-normal">
              recognition.
            </span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {achievements.map((item, idx) => (
            <article
              key={item._id || idx}
              className="border border-border bg-card rounded-lg overflow-hidden flex flex-col hover:border-muted-foreground/60 transition-colors"
            >
              {item.image && (
                <div className="aspect-video overflow-hidden bg-surface border-b border-border">
                  <img
                    src={resolveAssetUrl(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 space-y-3 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] uppercase tracking-wider">
                  <div className="inline-flex items-center gap-2 text-primary">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>
                      {item.eventName || item.organization || "Achievement"}
                    </span>
                  </div>
                  {item.date && (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Calendar className="w-3.5 h-3.5" />
                      {item.date}
                    </span>
                  )}
                </div>

                <h3 className="font-display text-xl font-semibold text-foreground">
                  {item.title}
                </h3>
                {item.organization && item.eventName && (
                  <p className="text-xs text-muted-foreground">
                    {item.organization}
                  </p>
                )}

                {item.description && (
                  <div className="text-sm text-muted-foreground leading-relaxed">
                    <RichTextContent html={item.description} />
                  </div>
                )}

                {(item.certificate || item.externalUrl) && (
                  <div className="flex flex-wrap gap-4 pt-3 mt-auto border-t border-border">
                    {item.certificate && (
                      <a
                        href={resolveAssetUrl(item.certificate)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono-tech text-xs text-primary hover:underline"
                      >
                        View certificate
                      </a>
                    )}
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-xs text-muted-foreground hover:text-foreground ml-auto"
                      >
                        Details <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
