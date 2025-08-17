export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export interface InvoiceItem { id?: string; name: string; qty: number; unitPrice: number; }
export interface Invoice { id: string; clientId: string; amount: number; tax?: number; status: InvoiceStatus; due_date?: string; items: InvoiceItem[] }
