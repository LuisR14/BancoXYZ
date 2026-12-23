/** Body of POST /transfer. "payeer" is the spelling used by the API contract. */
export type TransferRequest = {
  value: number;
  currency: string;
  payeerDocument: string;
  /** YYYY-MM-DD */
  transferDate: string;
};

export type TransferResponse = { status: 'success' | 'error' };

/** Item of GET /transferlist. */
export type Transfer = {
  value: number;
  /** YYYY-MM-DD */
  date: string;
  currency: string;
  payeer: { document: string; name: string };
};
