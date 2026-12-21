import { useEffect, useState } from 'react';

/** Runs an async data-layer call; `loading` is derived from the key of the last settled result. */
export function useAsync(key, run) {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  useEffect(() => {
    let live = true;
    if (key === null) return undefined;
    run().then(
      (data) => live && setResult({ key, data, error: null }),
      (error) => live && setResult({ key, data: null, error }),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const settled = result.key === key;
  return { data: settled ? result.data : null, stale: result.data, loading: key !== null && !settled, error: settled ? result.error : null };
}
