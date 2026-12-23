"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useRecipients = useRecipients;
const react_1 = require("react");
const provider_1 = require("../provider");
function useRecipients() {
    const client = (0, provider_1.useVeezClient)();
    const [data, setData] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const listRecipients = (0, react_1.useCallback)(async (params) => {
        setLoading(true);
        setError(null);
        try {
            const res = await client.listRecipients(params);
            setData(res);
            return res;
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    const lookupRecipient = (0, react_1.useCallback)(async (taxId) => {
        setLoading(true);
        setError(null);
        try {
            const res = await client.getRecipient(taxId);
            return res.recipient;
        }
        catch (err) {
            if (err?.status === 404)
                return null;
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    const saveRecipient = (0, react_1.useCallback)(async (payload) => {
        setLoading(true);
        setError(null);
        try {
            return await client.upsertRecipient(payload);
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    const updateRecipient = (0, react_1.useCallback)(async (taxId, payload) => {
        setLoading(true);
        setError(null);
        try {
            return await client.updateRecipient(taxId, payload);
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    const removeRecipient = (0, react_1.useCallback)(async (taxId) => {
        setLoading(true);
        setError(null);
        try {
            return await client.deleteRecipient(taxId);
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    const setDefaultAddress = (0, react_1.useCallback)(async (taxId, addressId) => {
        setLoading(true);
        setError(null);
        try {
            return await client.setDefaultRecipientAddress(taxId, addressId);
        }
        catch (err) {
            setError(err);
            throw err;
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    return {
        data,
        recipients: data?.recipients || [],
        kpis: data?.kpis || null,
        loading,
        error,
        listRecipients,
        lookupRecipient,
        saveRecipient,
        updateRecipient,
        removeRecipient,
        setDefaultAddress
    };
}
