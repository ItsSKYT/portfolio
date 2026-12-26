"use client";

import { useEffect, useRef, useState } from "react";

/** True while the element is on the screen, so that a model does not work in vain. */
export function useSeen<T extends HTMLElement>() {
  const el = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(el.current!);
    return () => io.disconnect();
  }, []);
  return [el, seen] as const;
}
