import { useState, useEffect, useCallback } from 'react';
import {
  OrganizationSummary,
  MerchantWarehouse,
  CountryCarType
} from '@veez/core';
import { useVeezClient } from '../provider';

export function useMerchantOrganization(autoLoad = true) {
  const client = useVeezClient();
  const [organization, setOrganization] = useState<OrganizationSummary | null>(null);
  const [organizations, setOrganizations] = useState<OrganizationSummary[]>([]);
  const [warehouses, setWarehouses] = useState<MerchantWarehouse[]>([]);
  const [cartypes, setCartypes] = useState<CountryCarType[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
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
    } catch (err: any) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [client]);

  useEffect(() => {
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
