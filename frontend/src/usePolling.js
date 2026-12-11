import { useCallback, useEffect, useState } from "react";

export function usePolling(loader, interval = 5000) {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      setData(await loader());
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [loader]);
  useEffect(() => {
    const initial = window.setTimeout(refresh, 0);
    const timer = window.setInterval(refresh, interval);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [refresh, interval]);
  return { data, error, refresh };
}
