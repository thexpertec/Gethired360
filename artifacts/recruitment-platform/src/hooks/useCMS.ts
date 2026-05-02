import { useState, useEffect } from "react";

let cmsCache: Record<string, any> | null = null;
let cmsPromise: Promise<Record<string, any>> | null = null;

export function useCMS() {
  const [cms, setCms] = useState<Record<string, any>>(cmsCache || {});
  const [loading, setLoading] = useState(!cmsCache);

  useEffect(() => {
    if (cmsCache) { setCms(cmsCache); setLoading(false); return; }
    if (!cmsPromise) {
      cmsPromise = fetch("/api/cms").then(r => r.json()).catch(() => ({}));
    }
    cmsPromise.then(data => {
      cmsCache = data;
      setCms(data);
      setLoading(false);
    });
  }, []);

  return { cms, loading };
}
