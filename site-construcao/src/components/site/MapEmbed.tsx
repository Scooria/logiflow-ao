export function MapEmbed({ query, title }: { query: string; title: string }) {
  if (!query) return null;
  const q = encodeURIComponent(query);
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand-light grayscale-[0.6] transition hover:grayscale-0">
      <iframe
        title={title}
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        className="absolute inset-0 h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
