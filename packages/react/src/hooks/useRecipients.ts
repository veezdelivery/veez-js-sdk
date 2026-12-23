import { useState, useCallback } from 'react';
import {
  Recipient,
  ListRecipientsParams,
  RecipientsListResponse,
  UpsertRecipientRequest,
  UpdateRecipientRequest
} from '@veez/core';
import { useVeezClient } from '../provider';

export function useRecipients() {
  const client = useVeezClient();
  const [data, setData] = useState<RecipientsListResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  const listRecipients = useCallback(async (params?: ListRecipientsParams) => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.listRecipients(params);
      setData(res);
      return res;
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const lookupRecipient = useCallback(async (taxId: string): Promise<Recipient | null> => {
    setLoading(true);
    setError(null);
    try {
      const res = await client.getRecipient(taxId);
      return res.recipient;
    } catch (err: any) {
      if (err?.status === 404) return null;
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const saveRecipient = useCallback(async (payload: UpsertRecipientRequest) => {
    setLoading(true);
    setError(null);
    try {
      return await client.upsertRecipient(payload);
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const updateRecipient = useCallback(async (taxId: string, payload: UpdateRecipientRequest) => {
    setLoading(true);
    setError(null);
    try {
      return await client.updateRecipient(taxId, payload);
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const removeRecipient = useCallback(async (taxId: string) => {
    setLoading(true);
    setError(null);
    try {
      return await client.deleteRecipient(taxId);
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [client]);

  const setDefaultAddress = useCallback(async (taxId: string, addressId: string) => {
    setLoading(true);
    setError(null);
    try {
      return await client.setDefaultRecipientAddress(taxId, addressId);
    } catch (err: any) {
      setError(err);
      throw err;
    } finally {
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
