"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useMerchantOrganization = useMerchantOrganization;
const react_1 = require("react");
const provider_1 = require("../provider");
function useMerchantOrganization(autoLoad = true) {
    const client = (0, provider_1.useVeezClient)();
    const [organization, setOrganization] = (0, react_1.useState)(null);
    const [organizations, setOrganizations] = (0, react_1.useState)([]);
    const [warehouses, setWarehouses] = (0, react_1.useState)([]);
    const [cartypes, setCartypes] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    const refresh = (0, react_1.useCallback)(async () => {
        setLoading(true);
        setError(null);
        try {
            const [profileRes, orgsRes, whRes, carRes] = await Promise.all([
                client.getMerchantProfile(),
                client.listOrganizations(),
                client.listWarehouses(),
                client.listCarTypes()
            ]);
            setOrganization(profileRes.organization || profileRes.merchant);
            setOrganizations(orgsRes.organizations || []);
            setWarehouses(whRes.warehouses || []);
            setCartypes(carRes.cartypes || []);
        }
        catch (err) {
            setError(err);
        }
        finally {
            setLoading(false);
        }
    }, [client]);
    (0, react_1.useEffect)(() => {
        if (autoLoad) {
            refresh();
        }
    }, [autoLoad, refresh]);
    return {
        organization,
        organizations,
        warehouses,
        cartypes,
        countryCode: organization?.countryCode || null,
        currencyCode: organization?.currencyCode || null,
        loading,
        error,
        refresh
    };
}
