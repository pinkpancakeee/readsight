import { useEffect, useReducer } from 'react';

/** Re-render when local data changes (in this tab or another). */
export function useStore() {
  const [, force] = useReducer((x: number) => x + 1, 0);
  useEffect(() => {
    window.addEventListener('store', force);
    window.addEventListener('storage', force);
    return () => { window.removeEventListener('store', force); window.removeEventListener('storage', force); };
  }, []);
}
