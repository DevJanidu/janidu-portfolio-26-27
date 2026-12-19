import type {
  InvoiceCurrencyCode,
  InvoiceRegionCode,
  InvoiceStage,
  InvoiceStatus,
} from "@/config/invoice-regions";
import type { ComputedInvoiceLineItem } from "@/lib/invoices/calculations";

export interface InvoiceClientInfo {
  id: string;
  name: string;
  businessName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  country: string;
}

export interface InvoiceActivityEntry {
  id: string;
  invoiceId: string;
  action: string;
  at: string;
  metaJson: Record<string, unknown>;
}

export interface InvoiceDocumentData {
  id?: string;
  number: string;
  region: InvoiceRegionCode;
  currency: InvoiceCurrencyCode;
  status: InvoiceStatus;
  stage: InvoiceStage;
  parentInvoiceId?: string | null;
  parentInvoiceNumber?: string | null;
  proposalRef?: string | null;
  projectName: string;
  issueDate: string;
  dueDate: string;
  paidAt?: string | null;
  paymentMethod?: string | null;
  paymentDetails: string;
  discountMinor: number;
  taxPercent: number;
  notes: string;
  fromWhatsapp: string;
  isSample?: boolean;
  pdfUrl?: string | null;
  sentAt?: string | null;
  client: {
    id?: string;
    name: string;
    businessName?: string | null;
    email?: string | null;
    address?: string | null;
  };
  items: ComputedInvoiceLineItem[];
  subtotalMinor: number;
  taxMinor: number;
  totalMinor: number;
  depositReceivedMinor: number;
  amountDueMinor: number;
  activityLogs?: InvoiceActivityEntry[];
}
