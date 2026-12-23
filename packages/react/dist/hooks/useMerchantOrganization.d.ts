import { OrganizationSummary, MerchantWarehouse, CountryCarType } from '@veez/core';
export declare function useMerchantOrganization(autoLoad?: boolean): {
    organization: OrganizationSummary | null;
    organizations: OrganizationSummary[];
    warehouses: MerchantWarehouse[];
    cartypes: CountryCarType[];
    countryCode: string | null;
    currencyCode: string | null;
    loading: boolean;
    error: Error | null;
    refresh: () => Promise<void>;
};
