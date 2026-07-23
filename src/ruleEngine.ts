import { Transaction, Party, Alert, AlertStatus, TransactionCategory } from './types';

/**
 * Parses a date string safely and returns the time in milliseconds.
 * Using 'T00:00:00' ensures local-date parsing consistency.
 */
function getLocalDateMs(dateStr: string): number {
  return new Date(`${dateStr}T00:00:00`).getTime();
}

/**
 * Checks if a date falls on a Saturday (6) or Sunday (0).
 */
function isWeekend(dateStr: string): boolean {
  const dateObj = new Date(`${dateStr}T00:00:00`);
  const day = dateObj.getDay();
  return day === 0 || day === 6;
}

/**
 * Rule 1: Duplicate Invoice Detection
 * Flags if the same party has two transactions with the same amount (±$1) within 7 days.
 * Returns generated alerts.
 */
export function detectDuplicateInvoices(transactions: Transaction[]): Alert[] {
  const alerts: Alert[] = [];
  
  // Sort transactions chronologically to compare backward and prevent double alerts
  const sortedTxs = [...transactions].sort((a, b) => {
    const tA = getLocalDateMs(a.transaction_date);
    const tB = getLocalDateMs(b.transaction_date);
    if (tA !== tB) return tA - tB;
    return a.id.localeCompare(b.id);
  });

  for (let i = 0; i < sortedTxs.length; i++) {
    const tx2 = sortedTxs[i];
    
    // Check all preceding transactions
    for (let j = 0; j < i; j++) {
      const tx1 = sortedTxs[j];
      
      // Must be same party, different transaction
      if (tx1.party_id === tx2.party_id && tx1.id !== tx2.id) {
        // Amount within ±$1
        const amountDiff = Math.abs(tx1.amount - tx2.amount);
        if (amountDiff <= 1.0) {
          const t1 = getLocalDateMs(tx1.transaction_date);
          const t2 = getLocalDateMs(tx2.transaction_date);
          const diffMs = Math.abs(t2 - t1);
          const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
          
          if (diffDays <= 7) {
            alerts.push({
              id: `alert-dup-${tx1.id}-${tx2.id}`,
              transaction_id: tx2.id,
              rule_id: 'RULE_DUP_INV',
              score: 85,
              reason: `Potential duplicate invoice: Transaction ${tx2.id} ($${tx2.amount.toFixed(2)}) on ${tx2.transaction_date} matches transaction ${tx1.id} ($${tx1.amount.toFixed(2)}) on ${tx1.transaction_date} within ${diffDays} days for the same party.`,
              status: AlertStatus.New,
              created_at: new Date(`${tx2.transaction_date}T10:00:00Z`).toISOString()
            });
          }
        }
      }
    }
  }

  return alerts;
}

/**
 * Rule 2: Shell Vendor Signal
 * Flags if a Party's tax_id or bank_account_hash matches another Party with a different name.
 * Flag is raised on transactions associated with either of the matched parties.
 */
export function detectShellVendors(transactions: Transaction[], parties: Party[]): Alert[] {
  const alerts: Alert[] = [];
  const partyMap = new Map<string, Party>();
  parties.forEach(p => partyMap.set(p.id, p));

  // Find matches among parties
  const matchedPartiesSet = new Set<string>();
  const matchReasonMap = new Map<string, string>();

  for (let i = 0; i < parties.length; i++) {
    const p1 = parties[i];
    if (!p1.tax_id && !p1.bank_account_hash) continue;

    for (let j = i + 1; j < parties.length; j++) {
      const p2 = parties[j];
      
      // Different name, matching tax ID or bank account hash
      if (p1.name !== p2.name) {
        const taxMatch = p1.tax_id && p1.tax_id === p2.tax_id;
        const bankMatch = p1.bank_account_hash && p1.bank_account_hash === p2.bank_account_hash;

        if (taxMatch || bankMatch) {
          matchedPartiesSet.add(p1.id);
          matchedPartiesSet.add(p2.id);

          const reasonType = taxMatch ? `tax ID (${p1.tax_id})` : `bank account hash (${p1.bank_account_hash})`;
          const reasonMsg1 = `Shell Vendor Signal: shares ${reasonType} with party "${p2.name}" (ID: ${p2.id}).`;
          const reasonMsg2 = `Shell Vendor Signal: shares ${reasonType} with party "${p1.name}" (ID: ${p1.id}).`;

          matchReasonMap.set(p1.id, reasonMsg1);
          matchReasonMap.set(p2.id, reasonMsg2);
        }
      }
    }
  }

  // Generate alerts on all transactions that belong to any of the flagged parties
  transactions.forEach(tx => {
    if (matchedPartiesSet.has(tx.party_id)) {
      const p = partyMap.get(tx.party_id)!;
      alerts.push({
        id: `alert-shell-${tx.id}-${p.id}`,
        transaction_id: tx.id,
        rule_id: 'RULE_SHELL_VENDOR',
        score: 90,
        reason: `${matchReasonMap.get(tx.party_id)} (Transaction of $${tx.amount.toFixed(2)} on ${tx.transaction_date})`,
        status: AlertStatus.New,
        created_at: new Date(`${tx.transaction_date}T10:00:00Z`).toISOString()
      });
    }
  });

  return alerts;
}

/**
 * Rule 3: Off-Hours Expense Detection
 * Flags if a transaction with category "expense" or "reimbursement" has a transaction_date falling on a Saturday or Sunday.
 */
export function detectOffHoursExpenses(transactions: Transaction[]): Alert[] {
  const alerts: Alert[] = [];

  transactions.forEach(tx => {
    if (tx.category === TransactionCategory.Expense || tx.category === TransactionCategory.Reimbursement) {
      if (isWeekend(tx.transaction_date)) {
        const dateObj = new Date(`${tx.transaction_date}T00:00:00`);
        const dayName = dateObj.getDay() === 6 ? 'Saturday' : 'Sunday';
        
        alerts.push({
          id: `alert-offhours-${tx.id}`,
          transaction_id: tx.id,
          rule_id: 'RULE_WEEKEND_EXP',
          score: 75,
          reason: `Policy Violation (Off-hours expense): Transaction ${tx.id} ($${tx.amount.toFixed(2)}) of category "${tx.category}" occurred on a ${dayName} (${tx.transaction_date}). Weekend corporate claims require special verification.`,
          status: AlertStatus.New,
          created_at: new Date(`${tx.transaction_date}T10:00:00Z`).toISOString()
        });
      }
    }
  });

  return alerts;
}

/**
 * Rule 5: Round-number wire
 * Flags wire_transfer transactions where the amount is an exact round number above $5,000.
 */
export function detectRoundWires(transactions: Transaction[]): Alert[] {
  const alerts: Alert[] = [];

  transactions.forEach(tx => {
    if (tx.category === TransactionCategory.WireTransfer) {
      if (tx.amount > 5000 && tx.amount % 1 === 0) {
        alerts.push({
          id: `alert-round-${tx.id}`,
          transaction_id: tx.id,
          rule_id: 'RULE_ROUND_WIRE',
          score: 80,
          reason: `Round-Number Wire Flagged: Wire transfer transaction ${tx.id} of $${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} has an exact round-dollar value with no cents. Wire transfers above $5,000 with perfectly rounded values are statistically rare in commercial operations and highly correlated with automated scams, embezzlements, or unauthorized transfers.`,
          status: AlertStatus.New,
          created_at: new Date(`${tx.transaction_date}T10:00:00Z`).toISOString()
        });
      }
    }
  });

  return alerts;
}

/**
 * Rule 6: New vendor, high amount
 * Flags if a Party was created in the last 14 days before the transaction AND their transaction amount is above $2,000.
 */
export function detectNewVendorHighAmount(transactions: Transaction[], parties: Party[]): Alert[] {
  const alerts: Alert[] = [];
  const partyMap = new Map<string, Party>();
  parties.forEach(p => partyMap.set(p.id, p));

  transactions.forEach(tx => {
    if (tx.amount > 2000) {
      const party = partyMap.get(tx.party_id);
      if (party) {
        const txTime = getLocalDateMs(tx.transaction_date);
        const partyDateStr = party.created_at.split('T')[0];
        const partyTime = getLocalDateMs(partyDateStr);
        const diffDays = (txTime - partyTime) / (1000 * 60 * 60 * 24);

        if (diffDays >= -1 && diffDays <= 14) {
          alerts.push({
            id: `alert-newvendor-${tx.id}`,
            transaction_id: tx.id,
            rule_id: 'RULE_NEW_PARTY_PAY',
            score: 85,
            reason: `High-Risk New Vendor: Transaction ${tx.id} for $${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} is flagged because counterparty "${party.name}" was onboarded on ${partyDateStr}, which is less than 14 days before the transaction date (${tx.transaction_date}). High-value payments to newly established vendors are significant vectors for payment redirection fraud.`,
            status: AlertStatus.New,
            created_at: new Date(`${tx.transaction_date}T10:00:00Z`).toISOString()
          });
        }
      }
    }
  });

  return alerts;
}

/**
 * Rule 7: Frequency spike
 * Flags if a Party has 3+ transactions in a single week when their historical average is less than 1 per week.
 */
export function detectFrequencySpikes(transactions: Transaction[], parties: Party[]): Alert[] {
  const alerts: Alert[] = [];
  if (transactions.length === 0) return [];

  // Calculate the overall span of the ledger in weeks
  const allTxTimes = transactions.map(t => getLocalDateMs(t.transaction_date));
  const minLedgerTime = Math.min(...allTxTimes);
  const maxLedgerTime = Math.max(...allTxTimes);
  const ledgerSpanDays = Math.max(7, Math.round((maxLedgerTime - minLedgerTime) / (1000 * 60 * 60 * 24)));
  const ledgerSpanWeeks = ledgerSpanDays / 7;

  const partyMap = new Map<string, Party>();
  parties.forEach(p => partyMap.set(p.id, p));

  // Run calculation per party
  parties.forEach(party => {
    const partyTxs = transactions.filter(t => t.party_id === party.id);
    if (partyTxs.length < 3) return;

    const averagePerWeek = partyTxs.length / ledgerSpanWeeks;

    if (averagePerWeek < 1.0) {
      // Sort chronologically
      const sortedTxs = [...partyTxs].sort((a, b) => getLocalDateMs(a.transaction_date) - getLocalDateMs(b.transaction_date));

      // Use sliding window to find if any 7-day span contains >= 3 transactions
      for (let i = 0; i < sortedTxs.length; i++) {
        const tx = sortedTxs[i];
        const txTime = getLocalDateMs(tx.transaction_date);

        const windowTxs = sortedTxs.filter(other => {
          const otherTime = getLocalDateMs(other.transaction_date);
          const diffMs = otherTime - txTime;
          return diffMs >= 0 && diffMs < 7 * 24 * 60 * 60 * 1000;
        });

        if (windowTxs.length >= 3) {
          alerts.push({
            id: `alert-freq-${tx.id}`,
            transaction_id: tx.id,
            rule_id: 'RULE_FREQ_SPIKE',
            score: 70,
            reason: `Frequency Spike Warning: Counterparty "${party.name}" has generated ${windowTxs.length} transactions within a single 7-day window (starting ${tx.transaction_date}). This is a severe velocity spike compared to their historical average of ${averagePerWeek.toFixed(2)} transactions per week. Rapid spikes in invoice frequency are highly indicative of systematic invoice splitting or credit card billing abuse.`,
            status: AlertStatus.New,
            created_at: new Date(`${tx.transaction_date}T10:00:00Z`).toISOString()
          });
          // Skip past the transactions in this window to avoid duplicate spam alert flags
          i += windowTxs.length - 1;
        }
      }
    }
  });

  return alerts;
}

/**
 * Runs all active fraud rules against transactions and parties and aggregates the generated alerts.
 */
export function runFraudRules(transactions: Transaction[], parties: Party[]): Alert[] {
  const dupAlerts = detectDuplicateInvoices(transactions);
  const shellAlerts = detectShellVendors(transactions, parties);
  const weekendAlerts = detectOffHoursExpenses(transactions);
  const roundWireAlerts = detectRoundWires(transactions);
  const newVendorAlerts = detectNewVendorHighAmount(transactions, parties);
  const freqSpikeAlerts = detectFrequencySpikes(transactions, parties);

  return [
    ...dupAlerts,
    ...shellAlerts,
    ...weekendAlerts,
    ...roundWireAlerts,
    ...newVendorAlerts,
    ...freqSpikeAlerts
  ];
}
