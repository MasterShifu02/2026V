import { useCallback, useEffect, useState } from "react";
import { withBase } from "../shared/basePath";

export function useNavigation() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((path: string, replace = false) => {
    const url = withBase(path);
    if (window.location.pathname === url) return;

    if (replace) window.history.replaceState({}, "", url);
    else window.history.pushState({}, "", url);
    setPathname(window.location.pathname);
  }, []);

  return { pathname, navigate };
}
