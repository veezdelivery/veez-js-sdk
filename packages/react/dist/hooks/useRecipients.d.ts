import { Recipient, ListRecipientsParams, RecipientsListResponse, UpsertRecipientRequest, UpdateRecipientRequest } from '@veez/core';
export declare function useRecipients(): {
    data: RecipientsListResponse | null;
    recipients: Recipient[];
    kpis: import("@veez/core").RecipientsKpis | null;
    loading: boolean;
    error: Error | null;
    listRecipients: (params?: ListRecipientsParams) => Promise<RecipientsListResponse>;
    lookupRecipient: (taxId: string) => Promise<Recipient | null>;
    saveRecipient: (payload: UpsertRecipientRequest) => Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    updateRecipient: (taxId: string, payload: UpdateRecipientRequest) => Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
    removeRecipient: (taxId: string) => Promise<{
        success: boolean;
        deleted: boolean;
        id: string;
    }>;
    setDefaultAddress: (taxId: string, addressId: string) => Promise<{
        success: boolean;
        recipient: Recipient;
    }>;
};
