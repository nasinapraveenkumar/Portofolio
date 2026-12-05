import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useState } from "react";
import { resolveAssetUrl } from "@/services/api";

export const Testimonials = ({ testimonials = [] }) => {
  const [activeIdx, setActiveIdx] = useState(0);

  if (testimonials.length === 0) return null;

  const safeIdx = activeIdx >= testimonials.length ? 0 : activeIdx;
  const current = testimonials[safeIdx];

  const next = () => {
    setActiveIdx((prev) => (prev + 1) % testimonials.length);
  };

  const previous = () => {
    setActiveIdx(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  };

  return (
    <section
      id="testimonials"
      className="py-24 border-t border-border bg-background"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div className="space-y-3">
            <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
              09 / Endorsements
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
              Words from{" "}
              <span className="text-muted-foreground font-normal">
                collaborators.
              </span>
            </h2>
          </div>

          {testimonials.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-mono-tech text-xs text-muted-foreground mr-2">
                {String(safeIdx + 1).padStart(2, "0")} /{" "}
                {String(testimonials.length).padStart(2, "0")}
              </span>
              <button
                className="p-2.5 rounded-md border border-border bg-card text-foreground hover:border-primary hover:text-primary transition-colors"
                onClick={previous}
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                className="p-2.5 rounded-md border border-border bg-card text-foreground hover:border-primary hover:text-primary transition-colors"
                onClick={next}
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Editorial Quote Panel */}
        <div className="border border-border bg-card rounded-lg p-8 md:p-12 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-4xl leading-none text-primary select-none">
              “
            </span>
            {current.rating && (
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < current.rating
                        ? "text-primary fill-primary"
                        : "text-border"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <blockquote className="font-display text-xl sm:text-2xl md:text-[1.7rem] font-normal leading-snug text-foreground">
            {current.review}
          </blockquote>

          <div className="pt-6 border-t border-border flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              {current.profileImage ? (
                <img
                  src={resolveAssetUrl(current.profileImage)}
                  alt={current.personName}
                  className="w-12 h-12 rounded-md object-cover border border-border"
                />
              ) : (
                <div className="w-12 h-12 rounded-md bg-surface border border-border text-primary flex items-center justify-center font-display font-semibold">
                  {current.personName?.charAt(0) || "T"}
                </div>
              )}
              <div>
                <div className="font-display text-base font-semibold text-foreground">
                  {current.personName}
                </div>
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-muted-foreground">
                  {current.designation}
                  {current.company ? ` · ${current.company}` : ""}
                </div>
              </div>
            </div>

            {testimonials.length > 1 && (
              <div className="flex gap-1.5">
                {testimonials.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`View testimonial ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeIdx
                        ? "w-6 bg-primary"
                        : "w-2 bg-border hover:bg-muted-foreground"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
