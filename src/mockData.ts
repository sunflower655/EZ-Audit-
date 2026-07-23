import {
  Source,
  Party,
  Transaction,
  Alert,
  ConnectorType,
  PartyType,
  TransactionCategory,
  AlertStatus
} from './types';

export const mockSources: Source[] = [
  {
    id: 'src-qbo',
    name: 'QuickBooks Online - Acme Corp',
    connector_type: ConnectorType.Accounting,
    last_synced: '2026-07-21T06:00:00Z'
  },
  {
    id: 'src-chase',
    name: 'Chase Business Checking - *4920',
    connector_type: ConnectorType.Bank,
    last_synced: '2026-07-21T07:15:00Z'
  },
  {
    id: 'src-manual',
    name: 'CSV Manual Invoices Upload',
    connector_type: ConnectorType.ManualUpload,
    last_synced: '2026-07-20T18:30:00Z'
  }
];

export const mockParties: Party[] = [
  // Vendors
  { id: 'p-nexus', name: 'Nexus Consulting LLC', type: PartyType.Vendor, tax_id: 'XX-XXX8492', bank_account_hash: '8f92a4bc...3d9e', created_at: '2025-01-12T09:00:00Z' },
  { id: 'p-nexus-shell', name: 'Nexis Consulting Inc', type: PartyType.Vendor, tax_id: 'XX-XXX8492', bank_account_hash: '9f8e7d6c...5b4a', created_at: '2026-07-15T12:00:00Z' }, // Shell vendor match with p-nexus!
  { id: 'p-vertex', name: 'Vertex Holdings', type: PartyType.Vendor, tax_id: 'XX-XXX1102', bank_account_hash: '1a2b3c4d...9f0e', created_at: '2024-05-20T10:30:00Z' },
  { id: 'p-apex', name: 'Apex Global Trade', type: PartyType.Vendor, tax_id: 'XX-XXX9201', bank_account_hash: 'f0e9d8c7...3b2a', created_at: '2026-07-16T14:22:00Z' }, // Newly created!
  { id: 'p-sierra', name: 'Sierra Logistics', type: PartyType.Vendor, tax_id: 'XX-XXX5543', bank_account_hash: 'd4e5f6a7...2b1c', created_at: '2025-08-04T11:00:00Z' },
  { id: 'p-office', name: 'Office Depot', type: PartyType.Vendor, tax_id: 'XX-XXX7721', bank_account_hash: '9e8d7c6b...1a2b', created_at: '2023-11-15T08:00:00Z' },
  { id: 'p-aws', name: 'AWS Cloud Services', type: PartyType.Vendor, tax_id: 'XX-XXX3309', bank_account_hash: 'e7f6e5d4...8c9b', created_at: '2024-01-10T09:15:00Z' },
  { id: 'p-slack', name: 'Slack Technologies', type: PartyType.Vendor, tax_id: 'XX-XXX4481', bank_account_hash: 'a1b2c3d4...5e6f', created_at: '2024-03-22T10:00:00Z' },
  { id: 'p-zoom', name: 'Zoom Communications', type: PartyType.Vendor, tax_id: 'XX-XXX5592', bank_account_hash: 'b2c3d4e5...6f7g', created_at: '2024-04-18T11:30:00Z' },
  { id: 'p-clean', name: 'Clean Office Corp', type: PartyType.Vendor, tax_id: 'XX-XXX6612', bank_account_hash: 'c3d4e5f6...7g8h', created_at: '2024-09-01T08:30:00Z' },
  { id: 'p-swift', name: 'Swift Courier Express', type: PartyType.Vendor, tax_id: 'XX-XXX7723', bank_account_hash: 'd4e5f6g7...8h9i', created_at: '2025-02-14T09:45:00Z' },
  { id: 'p-bluesky', name: 'Blue Sky Travel', type: PartyType.Vendor, tax_id: 'XX-XXX8834', bank_account_hash: 'e5f6g7h8...9i0j', created_at: '2025-05-01T10:15:00Z' },
  { id: 'p-delta', name: 'Delta Airlines', type: PartyType.Vendor, tax_id: 'XX-XXX9945', bank_account_hash: 'f6g7h8i9...0j1k', created_at: '2023-06-20T12:00:00Z' },
  { id: 'p-power', name: 'National Grid Power', type: PartyType.Vendor, tax_id: 'XX-XXX1056', bank_account_hash: 'g7h8i9j0...1k2l', created_at: '2023-08-15T08:00:00Z' },
  { id: 'p-water', name: 'Valley Water District', type: PartyType.Vendor, tax_id: 'XX-XXX2167', bank_account_hash: 'h8i9j0k1...2l3m', created_at: '2023-08-20T08:30:00Z' },

  // Employees
  { id: 'p-sarah', name: 'Sarah Jenkins', type: PartyType.Employee, tax_id: 'XXX-XX-9402', bank_account_hash: 'e8f7a6b5...1c2d', created_at: '2024-02-15T09:00:00Z' },
  { id: 'p-david', name: 'David Miller', type: PartyType.Employee, tax_id: 'XXX-XX-1102', bank_account_hash: 'a2b3c4d5...6e7f', created_at: '2024-08-10T09:00:00Z' },
  { id: 'p-maria', name: 'Maria Rodriguez', type: PartyType.Employee, tax_id: 'XXX-XX-4829', bank_account_hash: 'b3c4d5e6...7f8g', created_at: '2023-05-01T09:00:00Z' },
  { id: 'p-james', name: 'James Chen', type: PartyType.Employee, tax_id: 'XXX-XX-3721', bank_account_hash: 'c4d5e6f7...8g9h', created_at: '2025-03-01T09:00:00Z' },
  { id: 'p-jessica', name: 'Jessica Taylor', type: PartyType.Employee, tax_id: 'XXX-XX-5561', bank_account_hash: 'd5e6f7g8...9h0i', created_at: '2024-11-01T09:00:00Z' },
  { id: 'p-robert', name: 'Robert Smith', type: PartyType.Employee, tax_id: 'XXX-XX-8821', bank_account_hash: 'e6f7g8h9...0i1j', created_at: '2022-10-15T09:00:00Z' },
  { id: 'p-emily', name: 'Emily Davis', type: PartyType.Employee, tax_id: 'XXX-XX-2291', bank_account_hash: 'f7g8h9i0...1j2k', created_at: '2025-01-15T09:00:00Z' },

  // Customers
  { id: 'p-global', name: 'Global Industries Inc', type: PartyType.Customer, tax_id: 'XX-XXX3849', bank_account_hash: 'bc8d7e6f...2a3b', created_at: '2024-01-20T09:00:00Z' },
  { id: 'p-pioneer', name: 'Pioneer Retail Group', type: PartyType.Customer, tax_id: 'XX-XXX4950', bank_account_hash: 'cd9e8f7a...3b4c', created_at: '2024-06-15T10:00:00Z' },
  { id: 'p-horizon', name: 'Horizon Biotech', type: PartyType.Customer, tax_id: 'XX-XXX5061', bank_account_hash: 'de0f1a2b...4c5d', created_at: '2025-02-10T11:00:00Z' },
  { id: 'p-nebula', name: 'Nebula Logistics', type: PartyType.Customer, tax_id: 'XX-XXX6172', bank_account_hash: 'ef1a2b3c...5d6e', created_at: '2025-04-01T14:00:00Z' },
  { id: 'p-summit', name: 'Summit Financials', type: PartyType.Customer, tax_id: 'XX-XXX7283', bank_account_hash: 'fa2b3c4d...6e7f', created_at: '2025-06-01T09:30:00Z' },
  { id: 'p-alpha', name: 'Alpha Distributors', type: PartyType.Customer, tax_id: 'XX-XXX8394', bank_account_hash: 'ab3c4d5e...7f8g', created_at: '2024-12-05T10:00:00Z' },
  { id: 'p-zenith', name: 'Zenith Systems', type: PartyType.Customer, tax_id: 'XX-XXX9405', bank_account_hash: 'bc4d5e6f...8g9h', created_at: '2025-05-18T11:00:00Z' }
];

export const mockTransactions: Transaction[] = [
  // --- Standard Core Transactions (Realistic/Normal) ---
  // Recurring Utility Payments in June
  {
    id: 'tx-01',
    source_id: 'src-qbo',
    party_id: 'p-aws',
    amount: 1452.84,
    currency: 'USD',
    transaction_date: '2026-06-03',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-2026-06921', due_date: '2026-06-20', terms: 'Net 30', description: 'AWS EC2 & S3 Standard Usage' }
  },
  {
    id: 'tx-02',
    source_id: 'src-chase',
    party_id: 'p-aws',
    amount: 1452.84,
    currency: 'USD',
    transaction_date: '2026-06-18',
    category: TransactionCategory.WireTransfer,
    raw_payload: { bank_ref: 'CHASE-WT-849201', transaction_type: 'ACH_DEBIT', status: 'SETTLED' }
  },
  {
    id: 'tx-03',
    source_id: 'src-qbo',
    party_id: 'p-slack',
    amount: 240.00,
    currency: 'USD',
    transaction_date: '2026-06-05',
    category: TransactionCategory.Expense,
    raw_payload: { billing_cycle: 'Monthly', seat_count: 30, payment_method: 'AutoCharge-Visa-4920' }
  },
  {
    id: 'tx-04',
    source_id: 'src-qbo',
    party_id: 'p-zoom',
    amount: 180.00,
    currency: 'USD',
    transaction_date: '2026-06-08',
    category: TransactionCategory.Expense,
    raw_payload: { billing_cycle: 'Monthly', license_type: 'Pro Bundle', payment_method: 'AutoCharge-Visa-4920' }
  },
  {
    id: 'tx-05',
    source_id: 'src-qbo',
    party_id: 'p-power',
    amount: 545.20,
    currency: 'USD',
    transaction_date: '2026-06-12',
    category: TransactionCategory.Invoice,
    raw_payload: { meter_id: 'GRID-99218', reading_start: '2026-05-10', reading_end: '2026-06-10' }
  },
  {
    id: 'tx-06',
    source_id: 'src-qbo',
    party_id: 'p-water',
    amount: 124.50,
    currency: 'USD',
    transaction_date: '2026-06-14',
    category: TransactionCategory.Invoice,
    raw_payload: { account_num: 'WAT-44102', period: 'Q2 Billing', consumption_gal: 8400 }
  },
  // June Payroll (Settled June 30)
  {
    id: 'tx-payroll-01',
    source_id: 'src-chase',
    party_id: 'p-david',
    amount: 4500.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 780.00, net_pay: 3720.00 }
  },
  {
    id: 'tx-payroll-02',
    source_id: 'src-chase',
    party_id: 'p-maria',
    amount: 5200.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 910.00, net_pay: 4290.00 }
  },
  {
    id: 'tx-payroll-03',
    source_id: 'src-chase',
    party_id: 'p-james',
    amount: 3800.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 620.00, net_pay: 3180.00 }
  },
  {
    id: 'tx-payroll-04',
    source_id: 'src-chase',
    party_id: 'p-jessica',
    amount: 4100.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 690.00, net_pay: 3410.00 }
  },
  {
    id: 'tx-payroll-05',
    source_id: 'src-chase',
    party_id: 'p-robert',
    amount: 6000.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 1100.00, net_pay: 4900.00 }
  },
  {
    id: 'tx-payroll-06',
    source_id: 'src-chase',
    party_id: 'p-emily',
    amount: 4800.00,
    currency: 'USD',
    transaction_date: '2026-06-30',
    category: TransactionCategory.Payroll,
    raw_payload: { payroll_id: 'PAY-2026-06', run_date: '2026-06-28', federal_withholding: 820.00, net_pay: 3980.00 }
  },
  // Customer Invoices & Payments (Inflow)
  {
    id: 'tx-inf-01',
    source_id: 'src-qbo',
    party_id: 'p-global',
    amount: 12500.00,
    currency: 'USD',
    transaction_date: '2026-06-02',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9410', status: 'PAID', due_days: 30, product: 'Enterprise Software Subscription' }
  },
  {
    id: 'tx-inf-02',
    source_id: 'src-chase',
    party_id: 'p-global',
    amount: 12500.00,
    currency: 'USD',
    transaction_date: '2026-06-15',
    category: TransactionCategory.WireTransfer,
    raw_payload: { chg_type: 'CREDIT', origination: 'GLOBAL IND INC ACH', reference: '99210492' }
  },
  {
    id: 'tx-inf-03',
    source_id: 'src-qbo',
    party_id: 'p-pioneer',
    amount: 8900.00,
    currency: 'USD',
    transaction_date: '2026-06-10',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9412', status: 'PAID', product: 'Logistics Consultation and Routing Audit' }
  },
  {
    id: 'tx-inf-04',
    source_id: 'src-chase',
    party_id: 'p-pioneer',
    amount: 8900.00,
    currency: 'USD',
    transaction_date: '2026-06-25',
    category: TransactionCategory.WireTransfer,
    raw_payload: { chg_type: 'CREDIT', origination: 'PIONEER RETAIL ACH', reference: '81129304' }
  },
  {
    id: 'tx-inf-05',
    source_id: 'src-qbo',
    party_id: 'p-horizon',
    amount: 22400.00,
    currency: 'USD',
    transaction_date: '2026-06-18',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9415', status: 'PENDING', product: 'Statistical Modeling & Data Pipelines' }
  },
  {
    id: 'tx-inf-06',
    source_id: 'src-qbo',
    party_id: 'p-nebula',
    amount: 7500.00,
    currency: 'USD',
    transaction_date: '2026-06-15',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9414', status: 'PAID', product: 'Warehouse Process Automation Advisory' }
  },
  {
    id: 'tx-inf-07',
    source_id: 'src-qbo',
    party_id: 'p-summit',
    amount: 35000.00,
    currency: 'USD',
    transaction_date: '2026-06-20',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9418', status: 'PAID', product: 'Annual Cybersecurity Architecture Review' }
  },
  {
    id: 'tx-inf-08',
    source_id: 'src-chase',
    party_id: 'p-summit',
    amount: 35000.00,
    currency: 'USD',
    transaction_date: '2026-07-05',
    category: TransactionCategory.WireTransfer,
    raw_payload: { chg_type: 'CREDIT', origination: 'SUMMIT FINANCIAL WIRE', reference: 'WIRE-SUM-92011' }
  },

  // Normal Office / Travel / Reimbursement June
  {
    id: 'tx-travel-01',
    source_id: 'src-qbo',
    party_id: 'p-delta',
    amount: 650.00,
    currency: 'USD',
    transaction_date: '2026-06-12',
    category: TransactionCategory.Expense,
    raw_payload: { airline: 'Delta Airlines', route: 'SFO -> JFK', class: 'Main Cabin', card_holder: 'Sarah Jenkins' }
  },
  {
    id: 'tx-travel-02',
    source_id: 'src-qbo',
    party_id: 'p-bluesky',
    amount: 1200.00,
    currency: 'USD',
    transaction_date: '2026-06-11',
    category: TransactionCategory.Expense,
    raw_payload: { booking_ref: 'BS-4402', travelers: ['Emily Davis'], nights: 3, lodging_city: 'New York City' }
  },
  {
    id: 'tx-office-01',
    source_id: 'src-qbo',
    party_id: 'p-office',
    amount: 341.20,
    currency: 'USD',
    transaction_date: '2026-06-10',
    category: TransactionCategory.Expense,
    raw_payload: { items: ['Printer Toner (x4)', 'A4 Paper reams (x10)', 'Gel Pens'], store_location: 'Store #8842, Austin TX' }
  },
  {
    id: 'tx-office-02',
    source_id: 'src-qbo',
    party_id: 'p-office',
    amount: 189.50,
    currency: 'USD',
    transaction_date: '2026-06-28',
    category: TransactionCategory.Expense,
    raw_payload: { items: ['Conference room whiteboard markers', 'Dry-erase eraser', 'Sticky Notes Pack of 12'] }
  },
  {
    id: 'tx-reimb-01',
    source_id: 'src-qbo',
    party_id: 'p-sarah',
    amount: 185.00,
    currency: 'USD',
    transaction_date: '2026-06-15',
    category: TransactionCategory.Reimbursement,
    raw_payload: { submit_date: '2026-06-13', purpose: 'Client lunch - Prime Steakhouse', approved_by: 'David Miller' }
  },
  {
    id: 'tx-clean-01',
    source_id: 'src-manual',
    party_id: 'p-clean',
    amount: 450.00,
    currency: 'USD',
    transaction_date: '2026-06-01',
    category: TransactionCategory.Expense,
    raw_payload: { invoice_ref: 'CLEAN-2026-06A', description: 'Bi-weekly office cleaning services' }
  },
  {
    id: 'tx-clean-02',
    source_id: 'src-manual',
    party_id: 'p-clean',
    amount: 450.00,
    currency: 'USD',
    transaction_date: '2026-06-15',
    category: TransactionCategory.Expense,
    raw_payload: { invoice_ref: 'CLEAN-2026-06B', description: 'Bi-weekly office cleaning services' }
  },

  // Recurring Utility Payments in July
  {
    id: 'tx-07',
    source_id: 'src-qbo',
    party_id: 'p-aws',
    amount: 1829.10,
    currency: 'USD',
    transaction_date: '2026-07-03',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-2026-07104', due_date: '2026-07-20', description: 'AWS EC2, RDS & Cloudfront Usage Increase' }
  },
  {
    id: 'tx-08',
    source_id: 'src-chase',
    party_id: 'p-aws',
    amount: 1829.10,
    currency: 'USD',
    transaction_date: '2026-07-18',
    category: TransactionCategory.WireTransfer,
    raw_payload: { bank_ref: 'CHASE-WT-920412', transaction_type: 'ACH_DEBIT', status: 'SETTLED' }
  },
  {
    id: 'tx-09',
    source_id: 'src-qbo',
    party_id: 'p-slack',
    amount: 240.00,
    currency: 'USD',
    transaction_date: '2026-07-05',
    category: TransactionCategory.Expense,
    raw_payload: { billing_cycle: 'Monthly', seat_count: 30, payment_method: 'AutoCharge-Visa-4920' }
  },
  {
    id: 'tx-10',
    source_id: 'src-qbo',
    party_id: 'p-zoom',
    amount: 180.00,
    currency: 'USD',
    transaction_date: '2026-07-08',
    category: TransactionCategory.Expense,
    raw_payload: { license_type: 'Pro Bundle', payment_method: 'AutoCharge-Visa-4920' }
  },
  {
    id: 'tx-11',
    source_id: 'src-qbo',
    party_id: 'p-power',
    amount: 612.45,
    currency: 'USD',
    transaction_date: '2026-07-12',
    category: TransactionCategory.Invoice,
    raw_payload: { meter_id: 'GRID-99218', reading_start: '2026-06-10', reading_end: '2026-07-10', notes: 'Peak summer rate adjustments applied' }
  },
  {
    id: 'tx-12',
    source_id: 'src-qbo',
    party_id: 'p-water',
    amount: 138.20,
    currency: 'USD',
    transaction_date: '2026-07-14',
    category: TransactionCategory.Invoice,
    raw_payload: { account_num: 'WAT-44102', period: 'Q3 Billing Initial', consumption_gal: 9100 }
  },

  // Normal Office / Travel / Reimbursement July
  {
    id: 'tx-travel-03',
    source_id: 'src-qbo',
    party_id: 'p-delta',
    amount: 450.00,
    currency: 'USD',
    transaction_date: '2026-06-20',
    category: TransactionCategory.Expense,
    raw_payload: { airline: 'Delta Airlines', route: 'AUS -> SFO', class: 'Main Cabin', card_holder: 'David Miller' }
  },
  {
    id: 'tx-office-03',
    source_id: 'src-qbo',
    party_id: 'p-office',
    amount: 275.40,
    currency: 'USD',
    transaction_date: '2026-07-11',
    category: TransactionCategory.Expense,
    raw_payload: { items: ['Ergonomic mouse (x2)', 'Type-C Hub splitter', 'Cable management sleeves'] }
  },
  {
    id: 'tx-reimb-02',
    source_id: 'src-qbo',
    party_id: 'p-sarah',
    amount: 245.50,
    currency: 'USD',
    transaction_date: '2026-07-08',
    category: TransactionCategory.Reimbursement,
    raw_payload: { submit_date: '2026-07-06', purpose: 'Airport taxi rides & offsite parking for NYC strategy session' }
  },
  {
    id: 'tx-reimb-03',
    source_id: 'src-qbo',
    party_id: 'p-david',
    amount: 95.20,
    currency: 'USD',
    transaction_date: '2026-06-18',
    category: TransactionCategory.Reimbursement,
    raw_payload: { submit_date: '2026-06-16', purpose: 'Team lunch donuts & coffee', receipt_attached: true }
  },
  {
    id: 'tx-clean-03',
    source_id: 'src-manual',
    party_id: 'p-clean',
    amount: 450.00,
    currency: 'USD',
    transaction_date: '2026-07-01',
    category: TransactionCategory.Expense,
    raw_payload: { invoice_ref: 'CLEAN-2026-07A', description: 'Bi-weekly office cleaning services' }
  },
  {
    id: 'tx-clean-04',
    source_id: 'src-manual',
    party_id: 'p-clean',
    amount: 450.00,
    currency: 'USD',
    transaction_date: '2026-07-15',
    category: TransactionCategory.Expense,
    raw_payload: { invoice_ref: 'CLEAN-2026-07B', description: 'Bi-weekly office cleaning services' }
  },

  // Courier Payments
  {
    id: 'tx-swift-01',
    source_id: 'src-qbo',
    party_id: 'p-swift',
    amount: 85.40,
    currency: 'USD',
    transaction_date: '2026-06-04',
    category: TransactionCategory.Expense,
    raw_payload: { package_id: 'SWFT-88402', service: 'Same Day Air Express' }
  },
  {
    id: 'tx-swift-02',
    source_id: 'src-qbo',
    party_id: 'p-swift',
    amount: 112.30,
    currency: 'USD',
    transaction_date: '2026-06-18',
    category: TransactionCategory.Expense,
    raw_payload: { package_id: 'SWFT-88911', service: 'Same Day Ground Courier' }
  },
  {
    id: 'tx-swift-03',
    source_id: 'src-qbo',
    party_id: 'p-swift',
    amount: 95.00,
    currency: 'USD',
    transaction_date: '2026-07-02',
    category: TransactionCategory.Expense,
    raw_payload: { package_id: 'SWFT-89104', service: 'Standard Next Day Air' }
  },
  {
    id: 'tx-swift-04',
    source_id: 'src-qbo',
    party_id: 'p-swift',
    amount: 120.50,
    currency: 'USD',
    transaction_date: '2026-07-15',
    category: TransactionCategory.Expense,
    raw_payload: { package_id: 'SWFT-89452', service: 'Same Day Special Priority' }
  },

  // Customer Inflows July
  {
    id: 'tx-inf-09',
    source_id: 'src-qbo',
    party_id: 'p-global',
    amount: 15200.00,
    currency: 'USD',
    transaction_date: '2026-07-16',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9430', status: 'PENDING', product: 'Security Vulnerability Remediation Patching' }
  },
  {
    id: 'tx-inf-10',
    source_id: 'src-qbo',
    party_id: 'p-pioneer',
    amount: 9450.00,
    currency: 'USD',
    transaction_date: '2026-07-10',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9428', status: 'PAID', product: 'Monthly General Warehouse Logistics SLA support' }
  },
  {
    id: 'tx-inf-11',
    source_id: 'src-chase',
    party_id: 'p-pioneer',
    amount: 9450.00,
    currency: 'USD',
    transaction_date: '2026-07-20',
    category: TransactionCategory.WireTransfer,
    raw_payload: { chg_type: 'CREDIT', origination: 'PIONEER RETAIL ACH', reference: '81559021', status: 'SETTLED' }
  },
  {
    id: 'tx-inf-12',
    source_id: 'src-qbo',
    party_id: 'p-horizon',
    amount: 18900.00,
    currency: 'USD',
    transaction_date: '2026-07-19',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9435', status: 'PENDING', product: 'Ad-hoc Data Pipeline Engineering' }
  },
  {
    id: 'tx-inf-13',
    source_id: 'src-qbo',
    party_id: 'p-nebula',
    amount: 6800.00,
    currency: 'USD',
    transaction_date: '2026-07-14',
    category: TransactionCategory.Invoice,
    raw_payload: { inv_num: 'OUT-9429', status: 'PENDING', product: 'Post-launch operations support consultation' }
  },


  // =========================================================================
  // --- SUSPICIOUS TRANSACTIONS (5-6 specified indicators of potential fraud) ---
  // =========================================================================

  // Suspicious Indicator 1 & 2: Duplicate Invoices within 24 hours to a single vendor
  {
    id: 'tx-susp-1',
    source_id: 'src-qbo',
    party_id: 'p-nexus',
    amount: 18450.00,
    currency: 'USD',
    transaction_date: '2026-06-15',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-NX-8492A', due_date: '2026-07-15', description: 'System Integration Strategy Consulting', billing_hours: 123, rate_per_hour: 150 }
  },
  {
    id: 'tx-susp-2',
    source_id: 'src-qbo',
    party_id: 'p-nexus',
    amount: 18450.00,
    currency: 'USD',
    transaction_date: '2026-06-16', // Within 24 hours!
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-NX-8492B', due_date: '2026-07-16', description: 'System Integration Strategy Consulting', billing_hours: 123, rate_per_hour: 150, remarks: 'Duplicate request or sequential voucher check' }
  },
  {
    id: 'tx-susp-shell-1',
    source_id: 'src-qbo',
    party_id: 'p-nexus-shell',
    amount: 12000.00,
    currency: 'USD',
    transaction_date: '2026-07-17',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-NX-9991A', description: 'Consulting Setup Fee via Shadow Vendor' }
  },

  // Suspicious Indicator 3: Round-number large wire transfer to a vendor
  {
    id: 'tx-susp-3',
    source_id: 'src-chase',
    party_id: 'p-vertex',
    amount: 500000.00, // Perfect round $500k, unusually large
    currency: 'USD',
    transaction_date: '2026-07-10',
    category: TransactionCategory.WireTransfer,
    raw_payload: { wire_id: 'WT-VTX-7749021', intermediary_bank: 'SWIFT US NY', purpose_code: 'SERVICES_PAYMENT', description: 'PARTIAL INVESTMENT SETTL' }
  },

  // Suspicious Indicator 4: Weekend Expense Submission (Large amount, Sunday)
  {
    id: 'tx-susp-4',
    source_id: 'src-chase',
    party_id: 'p-sarah',
    amount: 1250.00, // Unusually large, Sunday
    currency: 'USD',
    transaction_date: '2026-07-12', // Sunday
    category: TransactionCategory.Expense,
    raw_payload: { visa_ref: 'CC-CHASE-0021', merchant: 'Mastro Steak & Catering, SFO', timestamp: '2026-07-12T19:42:10Z', business_purpose: 'Client Entertainment Sunday Gala' }
  },

  // Suspicious Indicator 5: Onboarded Vendor paid $45,000 within 48 hours of creation
  {
    id: 'tx-susp-5',
    source_id: 'src-chase',
    party_id: 'p-apex',
    amount: 45000.00,
    currency: 'USD',
    transaction_date: '2026-07-18', // Onboarded on 2026-07-16 (48 hours ago!)
    category: TransactionCategory.WireTransfer,
    raw_payload: { ach_id: 'ACH-APX-8411', bank_routing: '021000021', status: 'SETTLED', memo: 'Advance payment for supply chain brokerage consulting' }
  },

  // Suspicious Indicator 6: Structuring/Split Payment (Two payments just under the $10,000 threshold)
  {
    id: 'tx-susp-6',
    source_id: 'src-chase',
    party_id: 'p-sierra',
    amount: 9900.00, // Just under $10k
    currency: 'USD',
    transaction_date: '2026-07-05',
    category: TransactionCategory.WireTransfer,
    raw_payload: { reference_id: 'WT-SRA-2291', time_stamp: '2026-07-05T09:12:00Z', memo: 'Freight logistics - Batch 1-A' }
  },
  {
    id: 'tx-susp-7',
    source_id: 'src-qbo',
    party_id: 'p-sierra',
    amount: 9950.00, // Just under $10k, same day!
    currency: 'USD',
    transaction_date: '2026-07-05',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-SR-94112', description: 'Freight logistics - Batch 1-B services rendered' }
  },

  // Seeded Transaction for Rule 7: Frequency Spike
  {
    id: 'tx-susp-sierra-spike',
    source_id: 'src-qbo',
    party_id: 'p-sierra',
    amount: 1200.00,
    currency: 'USD',
    transaction_date: '2026-07-08',
    category: TransactionCategory.Invoice,
    raw_payload: { invoice_num: 'INV-SR-94113', description: 'Logistics fuel surcharge and local storage access fee' }
  },

  // Suspicious Indicator 7: Expense reimbursement just under mandatory receipt threshold
  {
    id: 'tx-susp-8',
    source_id: 'src-qbo',
    party_id: 'p-david',
    amount: 999.00, // Exactly $1 below $1,000 threshold for physical receipt audit
    currency: 'USD',
    transaction_date: '2026-07-02',
    category: TransactionCategory.Reimbursement,
    raw_payload: { category: 'Client tech setup support and advisory travel expense', physical_receipt_attached: false, approved_by_manager: true }
  }
];

export const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    transaction_id: 'tx-susp-2',
    rule_id: 'RULE_DUP_INV',
    score: 85,
    reason: 'Potential duplicate invoice: An identical amount ($18,450.00) was billed to Nexus Consulting LLC twice within 24 hours (Sequential vouchers INV-NX-8492A and B).',
    status: AlertStatus.New,
    created_at: '2026-06-16T10:00:00Z'
  },
  {
    id: 'alert-2',
    transaction_id: 'tx-susp-3',
    rule_id: 'RULE_ROUND_WIRE',
    score: 95,
    reason: 'High-risk round number wire transfer: A perfect $500,000.00 wire transaction executed to Vertex Holdings. Large round-dollar numbers are highly correlated with unrecorded liabilities or embezzlement.',
    status: AlertStatus.Reviewing,
    created_at: '2026-07-10T14:45:00Z'
  },
  {
    id: 'alert-3',
    transaction_id: 'tx-susp-4',
    rule_id: 'RULE_WEEKEND_EXP',
    score: 70,
    reason: 'Policy violation: Card charge of $1,250.00 submitted by Sarah Jenkins on a Sunday evening at a high-end steakhouse. Weekend expenses require explicit executive pre-approval.',
    status: AlertStatus.New,
    created_at: '2026-07-13T09:00:00Z'
  },
  {
    id: 'alert-4',
    transaction_id: 'tx-susp-5',
    rule_id: 'RULE_NEW_PARTY_PAY',
    score: 82,
    reason: 'Quick-payout to new entity: Apex Global Trade was registered as a vendor on 2026-07-16, and paid a large wire amount of $45,000.00 on 2026-07-18, indicative of a shell vendor setup.',
    status: AlertStatus.New,
    created_at: '2026-07-18T16:30:00Z'
  },
  {
    id: 'alert-5',
    transaction_id: 'tx-susp-7',
    rule_id: 'RULE_SPLIT_PAY',
    score: 88,
    reason: 'Transaction structuring detected: Multiple transfers ($9,900.00 and $9,950.00) initiated to Sierra Logistics on the same calendar day, both suspiciously just below the $10,000 threshold for mandatory Board Audit review.',
    status: AlertStatus.New,
    created_at: '2026-07-05T20:15:00Z'
  },
  {
    id: 'alert-6',
    transaction_id: 'tx-susp-8',
    rule_id: 'RULE_HIGH_REIMB',
    score: 75,
    reason: 'Threshold avoidance: Employee reimbursement of $999.00 by David Miller is exactly $1 under the $1,000 threshold where original physical receipt verification is automatically mandated by financial software systems.',
    status: AlertStatus.Resolved,
    created_at: '2026-07-03T08:30:00Z'
  },
  {
    id: 'alert-7',
    transaction_id: 'tx-susp-sierra-spike',
    rule_id: 'RULE_FREQ_SPIKE',
    score: 70,
    reason: 'Frequency Spike Warning: Counterparty "Sierra Logistics" has generated 3 transactions within a single 7-day window (starting 2026-07-05). This is a severe velocity spike compared to their historical average of 0.44 transactions per week, suggesting potential invoice splitting or billing abuse.',
    status: AlertStatus.New,
    created_at: '2026-07-08T11:20:00Z'
  }
];

export interface RuleDefinition {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export const ruleDefinitions: RuleDefinition[] = [
  { id: 'RULE_DUP_INV', name: 'Duplicate Invoice Detection', description: 'Identifies sequential or identical billing within short intervals.', severity: 'high' },
  { id: 'RULE_SHELL_VENDOR', name: 'Shell Vendor Signal', description: 'Flags counterparty details that overlap or duplicate registered vendor elements.', severity: 'high' },
  { id: 'RULE_WEEKEND_EXP', name: 'Weekend Expense Submission', description: 'Flags corporate card usage on Saturdays/Sundays without travel matching.', severity: 'medium' },
  { id: 'RULE_ROUND_WIRE', name: 'High Round-Number Wire', description: 'Triggers on very large payments terminating with 000s.', severity: 'critical' },
  { id: 'RULE_NEW_PARTY_PAY', name: 'Rapid Payment to New Vendor', description: 'Highlights vendors receiving significant capital right after registration.', severity: 'high' },
  { id: 'RULE_SPLIT_PAY', name: 'Split Authorization Structuring', description: 'Detects consecutive payments that sum to > threshold but are split to bypass audits.', severity: 'high' },
  { id: 'RULE_HIGH_REIMB', name: 'Threshold-Avoidance Reimbursement', description: 'Flags expense claims resting directly below physical audit thresholds.', severity: 'medium' },
  { id: 'RULE_FREQ_SPIKE', name: 'Frequency Spike Warning', description: 'Identifies counterparty volume spikes that exceed historical weekly norms.', severity: 'medium' }
];
