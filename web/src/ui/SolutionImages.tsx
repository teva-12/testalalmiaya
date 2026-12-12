import { useState } from "react";
import { tr } from "../i18n";

/** Preview pictures for a ready system, stored at public/solutions/<slug>.jpg (extra ones: <slug>-2.jpg ... <slug>-4.jpg).
 *  A missing picture simply hides itself, so a solution without one still looks right. */
function Pic({ src, alt, onGone }: { src: string; alt: string; onGone: () => void }) {
  return <img className="sol-pic" src={src} alt={alt} loading="lazy" width={1200} height={750} onError={onGone} />;
}

export function SolutionCover({ slug, alt }: { slug: string; alt: string }) {
  const [gone, setGone] = useState(false);
  if (gone) return null;
  return <div className="sol-cover"><Pic src={`/solutions/${slug}.jpg`} alt={alt} onGone={() => setGone(true)} /></div>;
}

export function SolutionGallery({ slug, alt }: { slug: string; alt: string }) {
  const [gone, setGone] = useState<Record<number, boolean>>({});
  const extra = [2, 3, 4].filter((n) => !gone[n]);
  if (extra.length === 0) return null;
  return (
    <div className="stack">
      {extra.length > 0 && <div className="sol-thumbs">{extra.map((n) => <Pic key={n} src={`/solutions/${slug}-${n}.jpg`} alt={alt} onGone={() => setGone((g) => ({ ...g, [n]: true }))} />)}</div>}
    </div>
  );
}
