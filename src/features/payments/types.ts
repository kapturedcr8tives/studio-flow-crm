export interface Payment { id: string; invoiceId: string; amount: number; currency_code?: string; status: 'pending' | 'succeeded' | 'failed'; provider?: 'stripe' | 'manual' }
