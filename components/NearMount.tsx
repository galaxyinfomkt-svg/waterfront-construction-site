"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Renders its children only once the box comes within `margin` of the viewport (IntersectionObserver), keeping a
 *  reserved box of `minHeight` px until then (no layout shift). Used for the mid-page form copy (<FormBand />): an
 *  iframe with loading="lazy" never loaded there, because form_embed.js parks it off-screen (left:-9999px) until it
 *  loads (conversion audit 10 Dec 2026, C3). Mounting the iframe near the viewport, without loading="lazy", avoids
 *  that and still keeps the form's third-party load away from the first paint. */
export default function NearMount({ children, margin = 800, minHeight = 473 }: { children: ReactNode; margin?: number; minHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || show) return;
    if (typeof IntersectionObserver === "undefined") { setShow(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { setShow(true); io.disconnect(); }
    }, { rootMargin: `${margin}px 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, show]);
  return <div ref={ref} style={{ minHeight }}>{show ? children : null}</div>;
}
