import { useEffect, useState } from "react";

/** true en iPhone y iPad (también el iPad que se presenta como Mac). Se sabe tras cargar en el navegador. */
export function useIsIOS(): boolean {
  const [ios, setIos] = useState(false);
  useEffect(() => {
    const ua = navigator.userAgent;
    setIos(/iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1));
  }, []);
  return ios;
}
