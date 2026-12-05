import { useState } from "react";
import { Award, ExternalLink, FileText, X } from "lucide-react";
import { resolveAssetUrl } from "@/services/api";

export const Certifications = ({ certifications = [] }) => {
  const [previewCert, setPreviewCert] = useState(null);

  if (certifications.length === 0) return null;

  return (
    <section
      id="certifications"
      className="py-24 border-t border-border bg-card/40"
    >
      <div className="max-w-6xl mx-auto px-6">
        <div className="max-w-2xl space-y-3 mb-14">
          <span className="font-mono-tech text-xs uppercase tracking-widest text-primary">
            06 / Verified Credentials
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Certifications &amp;{" "}
            <span className="text-muted-foreground font-normal">
              licenses.
            </span>
          </h2>
        </div>

        {/* Structured Credential Ledger */}
        <div className="border-y border-border divide-y divide-border bg-card rounded-lg overflow-hidden">
          {certifications.map((cert, idx) => (
            <div
              key={cert._id || idx}
              className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-surface/60 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-10 h-10 rounded-md bg-surface border border-border flex items-center justify-center flex-shrink-0">
                  <Award className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {cert.name}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5">
                    <span className="text-foreground/85">
                      {cert.issuingOrganization}
                    </span>
                    {cert.issueDate && (
                      <span className="font-mono-tech">
                        Issued {cert.issueDate}
                        {cert.expirationDate ? ` · Exp ${cert.expirationDate}` : ""}
                      </span>
                    )}
                    {cert.credentialId && (
                      <span className="font-mono-tech text-[11px]">
                        ID: {cert.credentialId}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:justify-end">
                {cert.certificateFile && (
                  <button
                    type="button"
                    onClick={() => setPreviewCert(cert)}
                    className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-foreground hover:text-primary transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-primary" />
                    Certificate
                  </button>
                )}
                {cert.verificationUrl && (
                  <a
                    href={cert.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-tech text-xs text-primary hover:underline"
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="bg-card rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-surface">
              <div>
                <h3 className="font-display font-semibold text-sm">
                  {previewCert.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {previewCert.issuingOrganization}
                </p>
              </div>
              <button
                onClick={() => setPreviewCert(null)}
                className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-1 overflow-auto flex items-center justify-center bg-background">
              {previewCert.certificateFileType === "pdf" ||
              previewCert.certificateFile?.toLowerCase().endsWith(".pdf") ? (
                <iframe
                  src={resolveAssetUrl(previewCert.certificateFile)}
                  title={previewCert.name}
                  className="w-full h-[70vh] rounded bg-white"
                />
              ) : (
                <img
                  src={resolveAssetUrl(previewCert.certificateFile)}
                  alt={previewCert.name}
                  className="max-h-[70vh] rounded object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
