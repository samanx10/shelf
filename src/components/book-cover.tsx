/**
 * A typographic book cover, drawn in CSS from the book's hue: spine, title set large, a quiet
 * motif and paper grain. The same object on the home hero, the book rows and anywhere a book
 * needs a face. Decorative: callers give the title in text nearby.
 */
export function BookCover({
  title,
  short,
  motif,
  size = "md",
  className = "",
}: {
  title: string;
  short: string;
  motif: "rings" | "lanes" | "wheel";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div aria-hidden className={`book-cover book-cover-${size} ${className}`}>
      <svg className="book-cover-motif" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        {motif === "rings" ? (
          // Thinking: ideas widening out from one point.
          [14, 24, 34, 44, 54, 64].map((r) => <circle key={r} cx="78" cy="22" r={r} fill="none" stroke="currentColor" strokeWidth="0.6" />)
        ) : motif === "wheel" ? (
          // Kubernetes: a helmsman's wheel, seven spokes, half off the corner.
          <g fill="none" stroke="currentColor" strokeWidth="0.6">
            {[16, 30, 46].map((r) => <circle key={r} cx="80" cy="24" r={r} />)}
            {Array.from({ length: 7 }, (_, i) => {
              const a = (i * 2 * Math.PI) / 7 - Math.PI / 2;
              return <line key={i} x1={80 + 6 * Math.cos(a)} y1={24 + 6 * Math.sin(a)} x2={80 + 58 * Math.cos(a)} y2={24 + 58 * Math.sin(a)} />;
            })}
          </g>
        ) : (
          // Envoy: traffic lanes and routes through a proxy.
          [18, 30, 42, 54, 66].map((y, i) => (
            <path key={y} d={`M-5 ${y} C 30 ${y}, 50 ${36 + i * 2}, 105 ${36 + i * 2}`} fill="none" stroke="currentColor" strokeWidth="0.6" />
          ))
        )}
      </svg>
      <span className="book-cover-kicker">Shelf</span>
      <span className="book-cover-title">{size === "sm" ? short : title}</span>
    </div>
  );
}
