"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useDeliveryTracking = useDeliveryTracking;
const react_1 = require("react");
const provider_1 = require("../provider");
const core_1 = require("@veez/core");
function useDeliveryTracking(reference, pollIntervalMs = 10000) {
    const client = (0, provider_1.useVeezClient)();
    const [data, setData] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const hasLoadedRef = (0, react_1.useRef)(false);
    (0, react_1.useEffect)(() => {
        hasLoadedRef.current = false;
        if (!reference) {
            setData(null);
            setLoading(false);
            setError(null);
            return;
        }
        let isMounted = true;
        let timer = null;
        const stopTimer = () => {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
        };
        const fetchTracking = async () => {
            try {
                if (!hasLoadedRef.current)
                    setLoading(true);
                const res = await client.getTrackingDetails(reference);
                if (isMounted) {
                    hasLoadedRef.current = true;
                    setData(res);
                    setError(null);
                    if (res?.status && (0, core_1.isTerminalBookingStatus)(res.status)) {
                        stopTimer();
                    }
                }
            }
            catch (err) {
                if (isMounted) {
                    setError(err);
                }
            }
            finally {
                if (isMounted)
                    setLoading(false);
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
