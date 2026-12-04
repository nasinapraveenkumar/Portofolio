export const RichTextContent = ({ html, className = "" }) => {
  if (!html) return null;
  const looksLikeHtml = /<[a-z][\s\S]*>/i.test(html);

  if (!looksLikeHtml) {
    return <p className={className}>{html}</p>;
  }

  return (
    <div
      className={`rich-text-content space-y-3 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
