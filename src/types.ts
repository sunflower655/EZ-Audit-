export enum ConnectorType {
  Accounting = 'accounting',
  Bank = 'bank',
  ManualUpload = 'manual_upload'
}

export enum PartyType {
  Vendor = 'vendor',
  Employee = 'employee',
  Customer = 'customer'
}

export enum TransactionCategory {
  Invoice = 'invoice',
  Expense = 'expense',
  Payroll = 'payroll',
  WireTransfer = 'wire_transfer',
  Reimbursement = 'reimbursement'
}

export enum AlertStatus {
  New = 'new',
  Reviewing = 'reviewing',
  Resolved = 'resolved',
  FalsePositive = 'false_positive'
}

export interface Source {
  id: string;
  name: string;
  connector_type: ConnectorType;
  last_synced: string; // ISO datetime string
}

export interface Party {
  id: string;
  name: string;
  type: PartyType;
  tax_id: string;
  bank_account_hash: string;
  created_at: string; // ISO datetime string
}

export interface Transaction {
  id: string;
  source_id: string;
  party_id: string;
  amount: number;
  currency: string;
  transaction_date: string; // YYYY-MM-DD
  category: TransactionCategory;
  raw_payload: Record<string, any>;
}

export interface Alert {
  id: string;
  transaction_id: string;
  rule_id: string;
  score: number; // 0 to 100
  reason: string;
  status: AlertStatus;
  created_at: string; // ISO datetime string
}
