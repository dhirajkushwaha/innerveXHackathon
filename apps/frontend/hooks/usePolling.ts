import { useEffect, useRef } from 'react';

/**
 * Hook for polling data at regular intervals
 * @param callback Function to execute on each poll
 * @param interval Polling interval in milliseconds
 * @param enabled Whether polling is enabled
 */
export function usePolling(
  callback: () => void | Promise<void>,
  interval: number = 5000,
  enabled: boolean = true
): void {
  const callbackRef = useRef(callback);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Execute immediately
    callbackRef.current();

    // Set up polling interval
    intervalRef.current = setInterval(() => {
      callbackRef.current();
    }, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, interval]);
}

