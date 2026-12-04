import { useState, useRef, useLayoutEffect } from "react";

export function useDimensions() {
  const ref = useRef(null);

  const [dimensions, setDimensions] = useState({
    width: 0,
    height: 0,
  });

  useLayoutEffect(() => {
    const element = ref.current;

    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;

      setDimensions({
        width,
        height,
      });
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return {
    ref,
    ...dimensions,
  };
}
