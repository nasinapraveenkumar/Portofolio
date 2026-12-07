import { memo, useState } from "react";
import { Award, ExternalLink, FileText, X } from "lucide-react";
import { OptimizedImage } from "@/components/OptimizedImage";
import { resolveAssetUrl } from "@/services/api";

export const Certifications = memo(function Certifications({ certifications = [] }) {
  const [previewCert, setPreviewCert] = useState(null);

  if (certifications.length === 0) return null;

  return (
    <section id="certifications" className="py-28 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-secondary-foreground text-sm font-medium tracking-wider uppercase animate-fade-in">
            Verified Credentials
          </span>
          <h2 className="text-4xl md:text-5xl font-bold mt-4 mb-6 animate-fade-in animation-delay-100 text-secondary-foreground">
            Certifications &amp;{" "}
            <span className="font-serif italic font-normal text-white">
              licenses.
            </span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certifications.map((cert, idx) => (
            <div
              key={cert._id || idx}
              className="glass rounded-2xl p-6 border border-border hover:border-primary/40 transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Award className="w-5 h-5 text-primary" />
                  </div>
                  {cert.issueDate && (
                    <span className="text-xs text-muted-foreground">
                      {cert.issueDate}
                      {cert.expirationDate ? ` · Exp ${cert.expirationDate}` : ""}
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold">{cert.name}</h3>
                <p className="text-sm text-primary mt-1">
                  {cert.issuingOrganization}
                </p>
                {cert.credentialId && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Credential ID: {cert.credentialId}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-border/60">
                {cert.certificateFile && (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    View Certificate
                  </button>
                )}
                {cert.verificationUrl && (
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground ml-auto"
                  >
                    Verify <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {previewCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="glass-strong rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div>
                <h3 className="font-semibold">{previewCert.name}</h3>
                <p className="text-xs text-muted-foreground">
                  {previewCert.issuingOrganization}
                </p>
              </div>
              <button
                onClick={() => setPreviewCert(null)}
                className="p-2 rounded-full hover:bg-surface"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-background/60">
              {previewCert.certificateFileType === "pdf" ||
              previewCert.certificateFile?.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={resolveAssetUrl(previewCert.certificateFile)}
                  title={previewCert.name}
                  className="w-full h-[70vh] rounded-lg bg-white"
                />
              ) : (
                <OptimizedImage
                  src={previewCert.certificateFile}
                  alt={previewCert.name}
                  loading="eager"
                  className="max-h-[70vh] rounded-lg object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
});
