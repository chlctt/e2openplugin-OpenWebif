import { useEffect, useState } from 'preact/hooks';

/** Runs `fn` now and every `ms`; no SSE in the backend, polling is the push channel. */
export function usePoll<T>(fn: () => Promise<T>, ms = 0, deps: unknown[] = []) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const run = () => fn().then((d) => alive && (setData(d), setError(undefined)), (e) => alive && setError(String(e.message ?? e)));
    run();
    const id = ms ? setInterval(run, ms) : undefined;
    return () => { alive = false; id && clearInterval(id); };
  }, [...deps, tick]);
  return { data, error, reload: () => setTick((t) => t + 1) };
}
