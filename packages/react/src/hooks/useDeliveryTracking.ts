import { useState, useEffect, useRef } from 'react';
import { useVeezClient } from '../provider';
import { TrackingDetails, isTerminalBookingStatus } from '@veez/core';

export function useDeliveryTracking(reference: string | null, pollIntervalMs = 10000) {
  const client = useVeezClient();
  const [data, setData] = useState<TrackingDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);
  const hasLoadedRef = useRef<boolean>(false);

  useEffect(() => {
    hasLoadedRef.current = false;
    if (!reference) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;
    let timer: ReturnType<typeof setInterval> | null = null;

    const stopTimer = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const fetchTracking = async () => {
      try {
        if (!hasLoadedRef.current) setLoading(true);
        const res = await client.getTrackingDetails(reference);
        if (isMounted) {
          hasLoadedRef.current = true;
          setData(res);
          setError(null);
          if (res?.status && isTerminalBookingStatus(res.status)) {
            stopTimer();
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTracking();

    if (pollIntervalMs > 0) {
      timer = setInterval(fetchTracking, pollIntervalMs);
    }

    return () => {
      isMounted = false;
      stopTimer();
    };
  }, [reference, pollIntervalMs, client]);

  return { data, loading, error };
}
