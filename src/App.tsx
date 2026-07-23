import { useState, useMemo } from 'react';
import {
  mockSources,
  mockParties,
  mockTransactions,
  mockAlerts,
  ruleDefinitions,
  RuleDefinition
} from './mockData';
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
import { runFraudRules } from './ruleEngine';
import {
  ShieldAlert,
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle,
  Clock,
  AlertTriangle,
  Database,
  RefreshCw,
  TrendingUp,
  Coins,
  ArrowRightLeft,
  X,
  FileCode,
  Users,
  Layers,
  ChevronRight,
  Info,
  Check,
  Building,
  Briefcase,
  ExternalLink,
  Play,
  Activity,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // --- STATE ---
  const [sources, setSources] = useState<Source[]>(mockSources);
  const [parties, setParties] = useState<Party[]>(mockParties);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);

  // Active view tab state: 'transactions' | 'alerts' | 'parties' | 'sources' | 'diagnostic'
  const [activeTab, setActiveTab] = useState<'transactions' | 'alerts' | 'parties' | 'sources' | 'diagnostic'>('alerts');

  // Interactive filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [selectedPartyType, setSelectedPartyType] = useState<string>('all');
  const [selectedAlertStatus, setSelectedAlertStatus] = useState<string>('all');
  const [minAlertScore, setMinAlertScore] = useState<number>(0);
  const [sortField, setSortField] = useState<'date' | 'amount' | 'score'>('score');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Inspector Drawer states
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [isSyncingSourceId, setIsSyncingSourceId] = useState<string | null>(null);

  // Mock connector & integration states
  const [activeConnector, setActiveConnector] = useState<'quickbooks' | 'xero' | 'plaid' | 'csv' | null>(null);
  const [connectorUsername, setConnectorUsername] = useState('');
  const [connectorPassword, setConnectorPassword] = useState('');
  const [connectorCompany, setConnectorCompany] = useState('');
  const [connectorSyncStatus, setConnectorSyncStatus] = useState<'idle' | 'authenticating' | 'syncing' | 'finished' | 'error'>('idle');
  const [connectorSyncLogs, setConnectorSyncLogs] = useState<string[]>([]);
  const [connectorNewItems, setConnectorNewItems] = useState<{ txs: number; alerts: number } | null>(null);

  // CSV paste or file upload states
  const [csvText, setCsvText] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const [csvError, setCsvError] = useState<string | null>(null);
  const [csvSuccessMessage, setCsvSuccessMessage] = useState<string | null>(null);

  // --- STATS / METRICS ---
  const stats = useMemo(() => {
    const totalTxCount = transactions.length;
    const totalVolume = transactions.reduce((sum, tx) => sum + tx.amount, 0);
    const openAlertsCount = alerts.filter(a => a.status === AlertStatus.New || a.status === AlertStatus.Reviewing).length;
    const newAlertsCount = alerts.filter(a => a.status === AlertStatus.New).length;
    const reviewingAlertsCount = alerts.filter(a => a.status === AlertStatus.Reviewing).length;
    const resolvedAlertsCount = alerts.filter(a => a.status === AlertStatus.Resolved).length;
    const falsePositiveAlertsCount = alerts.filter(a => a.status === AlertStatus.FalsePositive).length;
    
    // Average risk score of flagged transactions
    const totalScore = alerts.reduce((sum, a) => sum + a.score, 0);
    const avgRiskScore = alerts.length > 0 ? Math.round(totalScore / alerts.length) : 0;

    return {
      totalTxCount,
      totalVolume,
      openAlertsCount,
      newAlertsCount,
      reviewingAlertsCount,
      resolvedAlertsCount,
      falsePositiveAlertsCount,
      avgRiskScore
    };
  }, [transactions, alerts]);

  // Map parties and sources for rapid lookup
  const partyMap = useMemo(() => {
    const map = new Map<string, Party>();
    parties.forEach(p => map.set(p.id, p));
    return map;
  }, [parties]);

  const sourceMap = useMemo(() => {
    const map = new Map<string, Source>();
    sources.forEach(s => map.set(s.id, s));
    return map;
  }, [sources]);

  // Find alerts mapped to transactions
  const txAlertMap = useMemo(() => {
    const map = new Map<string, Alert>();
    alerts.forEach(a => map.set(a.transaction_id, a));
    return map;
  }, [alerts]);

  // Compute live rules engine alerts
  const liveAlerts = useMemo(() => {
    return runFraudRules(transactions, parties);
  }, [transactions, parties]);

  // Filter live alerts based on search input
  const filteredLiveAlerts = useMemo(() => {
    return liveAlerts.filter(alert => {
      const tx = transactions.find(t => t.id === alert.transaction_id);
      const party = tx ? partyMap.get(tx.party_id) : null;

      const matchesSearch =
        (party?.name.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
        alert.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.rule_id.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesSearch;
    });
  }, [liveAlerts, searchQuery, transactions, partyMap]);

  const handleApplyLiveAlerts = () => {
    setAlerts(prev => {
      // Form correct structures when merging live-calculated alerts
      const existingTxRuleKeys = new Set(prev.map(a => `${a.transaction_id}-${a.rule_id}`));
      const toAdd = liveAlerts.filter(la => !existingTxRuleKeys.has(`${la.transaction_id}-${la.rule_id}`));
      return [...prev, ...toAdd];
    });
    setActiveTab('alerts');
  };

  // --- HANDLERS ---
  const handleSort = (field: 'date' | 'amount' | 'score') => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleUpdateAlertStatus = (alertId: string, nextStatus: AlertStatus) => {
    setAlerts(prev =>
      prev.map(a => (a.id === alertId ? { ...a, status: nextStatus } : a))
    );
  };

  const triggerSimulatedSync = (sourceId: string) => {
    setIsSyncingSourceId(sourceId);
    setTimeout(() => {
      setSources(prev =>
        prev.map(s =>
          s.id === sourceId
            ? { ...s, last_synced: new Date().toISOString() }
            : s
        )
      );
      setIsSyncingSourceId(null);
    }, 1500);
  };

  const handleConnectMockSource = (type: 'quickbooks' | 'xero' | 'plaid') => {
    if (!connectorUsername) {
      alert("Please enter a username or email to proceed.");
      return;
    }
    setConnectorSyncStatus('authenticating');
    setConnectorSyncLogs([
      "Establishing cryptographically secure TLS session...",
      "Contacting enterprise authorization portal...",
      "Validating credentials and client secrets keys..."
    ]);
    setConnectorNewItems(null);

    setTimeout(() => {
      setConnectorSyncStatus('syncing');
      setConnectorSyncLogs(prev => [
        ...prev,
        "Authentication successful! Handshake approved.",
        "Downloading metadata and syncing general ledgers...",
        "Applying active audit policies to newly integrated lines..."
      ]);

      setTimeout(() => {
        const sourceId = `src-${type}-${Date.now()}`;
        let name = '';
        let connector_type = ConnectorType.Accounting;
        let freshTxs: Transaction[] = [];

        if (type === 'quickbooks') {
          name = `QuickBooks Online - ${connectorCompany || 'Acme Sandbox'}`;
          connector_type = ConnectorType.Accounting;
          freshTxs = [
            {
              id: `tx-qb-wk-${Date.now()}-1`,
              source_id: sourceId,
              party_id: 'p-sarah', // Sarah Jenkins, employee
              amount: 412.50,
              currency: 'USD',
              transaction_date: '2026-07-19', // Sunday (Rule 3 weekend)
              category: TransactionCategory.Expense,
              raw_payload: {
                merchant: 'Apple Store',
                memo: 'Corporate iPad Pro Keyboard claim',
                approver: 'Finance Desk',
                reference_num: 'QB-EXP-94021'
              }
            },
            {
              id: `tx-qb-sh-${Date.now()}-2`,
              source_id: sourceId,
              party_id: 'p-nexus-shell', // Nexis shares Tax ID with p-nexus (Rule 2 shell vendor)
              amount: 8750.00,
              currency: 'USD',
              transaction_date: '2026-07-20',
              category: TransactionCategory.Invoice,
              raw_payload: {
                invoice_num: 'INV-2026-009A',
                due_date: '2026-08-20',
                description: 'Strategic architectural assessment services'
              }
            },
            {
              id: `tx-qb-norm-${Date.now()}-3`,
              source_id: sourceId,
              party_id: 'p-aws',
              amount: 2150.00,
              currency: 'USD',
              transaction_date: '2026-07-15',
              category: TransactionCategory.Invoice,
              raw_payload: { invoice_num: 'INV-AWS-84920', description: 'AWS Production Cloud Compute standard cost' }
            },
            {
              id: `tx-qb-norm-${Date.now()}-4`,
              source_id: sourceId,
              party_id: 'p-office',
              amount: 145.80,
              currency: 'USD',
              transaction_date: '2026-07-16',
              category: TransactionCategory.Expense,
              raw_payload: { receipt_id: 'DEPOT-4819', items: 'Replacement ink toner and desk organizers' }
            }
          ];
        } else if (type === 'xero') {
          name = `Xero Cloud - ${connectorCompany || 'Acme Advisors'}`;
          connector_type = ConnectorType.Accounting;
          freshTxs = [
            {
              id: `tx-xe-dup-${Date.now()}-1`,
              source_id: sourceId,
              party_id: 'p-vertex',
              amount: 1450.00,
              currency: 'USD',
              transaction_date: '2026-07-17',
              category: TransactionCategory.Invoice,
              raw_payload: { invoice_num: 'VTX-7429', description: 'Vertex portfolio maintenance monthly fee' }
            },
            {
              id: `tx-xe-dup-${Date.now()}-2`,
              source_id: sourceId,
              party_id: 'p-vertex',
              amount: 1450.00,
              currency: 'USD',
              transaction_date: '2026-07-18', // Saturday (Dup check within 7 days)
              category: TransactionCategory.Invoice,
              raw_payload: { invoice_num: 'VTX-7430', description: 'Vertex holdings software advisory retainer' }
            },
            {
              id: `tx-xe-wk-${Date.now()}-3`,
              source_id: sourceId,
              party_id: 'p-david', // Employee
              amount: 88.50,
              currency: 'USD',
              transaction_date: '2026-07-18', // Saturday (Rule 3 weekend)
              category: TransactionCategory.Reimbursement,
              raw_payload: { purpose: 'Weekend team client lunch taxi rides', approver: 'Sales Lead' }
            }
          ];
        } else {
          name = `Plaid Bank Checking (*${connectorCompany || '5510'})`;
          connector_type = ConnectorType.Bank;
          freshTxs = [
            {
              id: `tx-pl-wk-${Date.now()}-1`,
              source_id: sourceId,
              party_id: 'p-james', // Employee
              amount: 1120.00,
              currency: 'USD',
              transaction_date: '2026-07-19', // Sunday (Rule 3 weekend)
              category: TransactionCategory.Expense,
              raw_payload: { merchant: 'Sundance Mountain Resort', category: 'Travel / Entertainment', auth_method: 'DEBIT_CARD' }
            },
            {
              id: `tx-pl-norm-${Date.now()}-2`,
              source_id: sourceId,
              party_id: 'p-aws',
              amount: 1452.84,
              currency: 'USD',
              transaction_date: '2026-07-18',
              category: TransactionCategory.WireTransfer,
              raw_payload: { check_num: 'CHK-9402', description: 'AWS Hosting Recurring Wire Debit' }
            },
            {
              id: `tx-pl-norm-${Date.now()}-3`,
              source_id: sourceId,
              party_id: 'p-slack',
              amount: 240.00,
              currency: 'USD',
              transaction_date: '2026-07-15',
              category: TransactionCategory.WireTransfer,
              raw_payload: { description: 'Slack Tech Subscription Direct Debit' }
            }
          ];
        }

        const newSource: Source = {
          id: sourceId,
          name,
          connector_type,
          last_synced: new Date().toISOString()
        };

        const generatedAlerts = runFraudRules(freshTxs, parties);

        setSources(prev => [newSource, ...prev]);
        setTransactions(prev => [...freshTxs, ...prev]);
        if (generatedAlerts.length > 0) {
          setAlerts(prev => [...generatedAlerts, ...prev]);
        }

        setConnectorNewItems({ txs: freshTxs.length, alerts: generatedAlerts.length });
        setConnectorSyncStatus('finished');
        setConnectorSyncLogs(prev => [
          ...prev,
          "Database connection established & verified.",
          `Imported ${freshTxs.length} active ledger lines safely.`,
          `Flagged ${generatedAlerts.length} rule matches during active scan.`
        ]);
      }, 1500);
    }, 1000);
  };

  const handleCSVImportSubmit = (customText?: string) => {
    const rawContent = customText || csvText;
    if (!rawContent.trim()) {
      setCsvError("Please provide CSV content to parse.");
      return;
    }

    try {
      setCsvError(null);
      setCsvSuccessMessage(null);

      // Simple CSV parser
      const parseCSVRow = (rowText: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < rowText.length; i++) {
          const char = rowText[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(current.trim().replace(/^"|"$/g, ''));
            current = '';
          } else {
            current += char;
          }
        }
        result.push(current.trim().replace(/^"|"$/g, ''));
        return result;
      };

      const lines = rawContent.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length < 2) {
        throw new Error("CSV must contain at least a header row and one data row.");
      }

      const headers = parseCSVRow(lines[0]).map(h => h.toLowerCase().trim());
      const dateIdx = headers.findIndex(h => h.includes('date') || h.includes('time'));
      const vendorIdx = headers.findIndex(h => h.includes('vendor') || h.includes('party') || h.includes('payee') || h.includes('name') || h.includes('counterparty'));
      const amountIdx = headers.findIndex(h => h.includes('amount') || h.includes('value') || h.includes('price') || h.includes('sum') || h.includes('cost'));
      const categoryIdx = headers.findIndex(h => h.includes('category') || h.includes('type'));

      if (dateIdx === -1 || vendorIdx === -1 || amountIdx === -1) {
        throw new Error("CSV columns must include: Date, Vendor/Party name, and Amount. Header column naming e.g. 'date', 'vendor', 'amount' and optionally 'category'.");
      }

      const sourceId = `src-csv-${Date.now()}`;
      const sourceName = csvFileName ? `CSV Upload: ${csvFileName}` : `CSV Manual Feed Upload`;

      const newSource: Source = {
        id: sourceId,
        name: sourceName,
        connector_type: ConnectorType.ManualUpload,
        last_synced: new Date().toISOString()
      };

      const parsedTxs: Transaction[] = [];
      const newlyAddedParties: Party[] = [];
      const activePartiesList = [...parties];

      lines.slice(1).forEach((line, lineNum) => {
        const columns = parseCSVRow(line);
        if (columns.length < 3) return;

        const dateStr = columns[dateIdx]?.trim();
        const vendorName = columns[vendorIdx]?.trim();
        const amountStr = columns[amountIdx]?.trim().replace(/[^0-9.-]/g, '');
        const categoryStr = categoryIdx !== -1 && columns[categoryIdx] ? columns[categoryIdx].trim() : 'expense';

        if (!dateStr || !vendorName || !amountStr) return;

        const parsedAmount = parseFloat(amountStr);
        if (isNaN(parsedAmount)) return;

        // Determine TransactionCategory
        let category: TransactionCategory = TransactionCategory.Expense;
        const cleanCat = categoryStr.toLowerCase();
        if (cleanCat.includes('invoice')) category = TransactionCategory.Invoice;
        else if (cleanCat.includes('payroll')) category = TransactionCategory.Payroll;
        else if (cleanCat.includes('wire') || cleanCat.includes('transfer')) category = TransactionCategory.WireTransfer;
        else if (cleanCat.includes('reimburse')) category = TransactionCategory.Reimbursement;

        // Match or create Party
        let party = activePartiesList.find(p => p.name.toLowerCase() === vendorName.toLowerCase());
        if (!party) {
          party = {
            id: `p-csv-${Math.floor(Math.random() * 100000)}`,
            name: vendorName,
            type: PartyType.Vendor,
            tax_id: `XX-XXX${Math.floor(1000 + Math.random() * 9000)}`,
            bank_account_hash: `${Math.random().toString(16).substring(2, 10)}...${Math.random().toString(16).substring(2, 6)}`,
            created_at: new Date().toISOString()
          };
          newlyAddedParties.push(party);
          activePartiesList.push(party);
        }

        const txId = `tx-csv-${Math.floor(Math.random() * 100000)}-${Date.now()}`;
        parsedTxs.push({
          id: txId,
          source_id: sourceId,
          party_id: party.id,
          amount: parsedAmount,
          currency: 'USD',
          transaction_date: dateStr,
          category,
          raw_payload: {
            imported_via: 'CSV parser',
            line_index: lineNum + 1,
            original_vendor_string: vendorName
          }
        });
      });

      if (parsedTxs.length === 0) {
        throw new Error("No valid, non-empty transactions could be parsed from the CSV text provided.");
      }

      const generatedAlerts = runFraudRules(parsedTxs, activePartiesList);

      setSources(prev => [newSource, ...prev]);
      if (newlyAddedParties.length > 0) {
        setParties(prev => [...prev, ...newlyAddedParties]);
      }
      setTransactions(prev => [...parsedTxs, ...prev]);
      if (generatedAlerts.length > 0) {
        setAlerts(prev => [...generatedAlerts, ...prev]);
      }

      setCsvSuccessMessage(`Import successful! Parsed ${parsedTxs.length} transactions, mapped ${newlyAddedParties.length} new vendors, and raised ${generatedAlerts.length} rules violations.`);
      setCsvText('');
      setCsvFileName('');
    } catch (e: any) {
      setCsvError(e.message || "An unexpected error occurred while parsing the CSV. Check line structure.");
    }
  };

  // --- FILTERED DATA COMPUTATION ---

  // Transactions Filtering
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter(tx => {
        const party = partyMap.get(tx.party_id);
        const source = sourceMap.get(tx.source_id);
        
        // Search by Party Name, ID, or raw_payload properties
        const matchesSearch =
          (party?.name.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
          tx.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
          JSON.stringify(tx.raw_payload).toLowerCase().includes(searchQuery.toLowerCase());

        const matchesCategory = selectedCategory === 'all' || tx.category === selectedCategory;
        const matchesSource = selectedSource === 'all' || tx.source_id === selectedSource;
        const matchesPartyType = selectedPartyType === 'all' || party?.type === selectedPartyType;

        return matchesSearch && matchesCategory && matchesSource && matchesPartyType;
      })
      .sort((a, b) => {
        let valA: any = a.transaction_date;
        let valB: any = b.transaction_date;

        if (sortField === 'amount') {
          valA = a.amount;
          valB = b.amount;
        }

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
  }, [transactions, searchQuery, selectedCategory, selectedSource, selectedPartyType, sortField, sortDirection, partyMap, sourceMap]);

  // Alerts Filtering
  const filteredAlerts = useMemo(() => {
    return alerts
      .filter(alert => {
        const tx = transactions.find(t => t.id === alert.transaction_id);
        const party = tx ? partyMap.get(tx.party_id) : null;

        const matchesSearch =
          (party?.name.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
          alert.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
          alert.rule_id.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = selectedAlertStatus === 'all' || alert.status === selectedAlertStatus;
        const matchesScore = alert.score >= minAlertScore;

        return matchesSearch && matchesStatus && matchesScore;
      })
      .sort((a, b) => {
        let valA = a.score;
        let valB = b.score;

        if (sortField === 'date') {
          valA = new Date(a.created_at).getTime();
          valB = new Date(b.created_at).getTime();
        }

        if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
        if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
  }, [alerts, searchQuery, selectedAlertStatus, minAlertScore, sortField, sortDirection, transactions, partyMap]);

  // Parties List with extra details
  const filteredParties = useMemo(() => {
    return parties
      .filter(p => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tax_id.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = selectedPartyType === 'all' || p.type === selectedPartyType;
        return matchesSearch && matchesType;
      })
      .map(p => {
        const partyTx = transactions.filter(tx => tx.party_id === p.id);
        const totalAmount = partyTx.reduce((sum, tx) => sum + tx.amount, 0);
        const alertCount = alerts.filter(a => {
          const tx = transactions.find(t => t.id === a.transaction_id);
          return tx?.party_id === p.id;
        }).length;

        return {
          ...p,
          transactionCount: partyTx.length,
          totalAmount,
          alertCount
        };
      });
  }, [parties, searchQuery, selectedPartyType, transactions, alerts]);

  // Current selected transaction for Inspector Side Drawer
  const activeInspectorTx = useMemo(() => {
    if (!selectedTxId) return null;
    const tx = transactions.find(t => t.id === selectedTxId);
    if (!tx) return null;
    const party = partyMap.get(tx.party_id);
    const source = sourceMap.get(tx.source_id);
    const alert = txAlertMap.get(tx.id);
    return {
      ...tx,
      party,
      source,
      alert
    };
  }, [selectedTxId, transactions, partyMap, sourceMap, txAlertMap]);

  // Find other recent transactions for the same party for contextual review
  const partyOtherRecentTransactions = useMemo(() => {
    if (!activeInspectorTx) return [];
    return transactions
      .filter(tx => tx.party_id === activeInspectorTx.party_id && tx.id !== activeInspectorTx.id)
      .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())
      .slice(0, 5);
  }, [activeInspectorTx, transactions]);

  return (
    <div id="ez-audit-root" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans antialiased flex flex-col">
      {/* --- PREMIUM BRAND HEADER --- */}
      <header id="app-header" className="sticky top-0 z-40 bg-white border-b border-[#E2E8F0] shadow-xs px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-red-600 text-white p-2.5 rounded-lg flex items-center justify-center shadow-sm">
            <ShieldAlert size={24} strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">EZ AUDIT</h1>
              <span className="text-xs font-semibold px-2 py-0.5 bg-[#EEF2F6] text-[#475569] rounded-md uppercase border border-[#E2E8F0]">
                Prototype v1.0
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Continuous Ledger Monitoring & Fraud Early Warning Detection System
            </p>
          </div>
        </div>

        {/* Sync Indicator / Meta data */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-[#64748B]">Audited Environment</p>
            <p className="text-xs font-semibold text-[#334155]">Medium Enterprise Ledger</p>
          </div>
          <div className="h-8 w-px bg-[#E2E8F0] hidden sm:block"></div>
          <div className="flex items-center gap-2 bg-[#F1F5F9] px-3 py-1.5 rounded-lg text-xs font-medium text-[#475569]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Real-time Scan Active
          </div>
        </div>
      </header>

      {/* --- MAIN LAYOUT CONTROLLER --- */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 flex flex-col gap-6">
        
        {/* --- SYSTEM HIGHLIGHTS & STATS --- */}
        <section id="stats-panel" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* Total Transactions */}
          <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-2xs flex flex-col justify-between">
            <span className="text-[11px] font-bold text-[#64748B] tracking-wide uppercase">Total Transactions</span>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] font-sans">
                {stats.totalTxCount}
              </span>
              <span className="text-[10px] text-[#94A3B8] block mt-0.5">
                Vol: ${(stats.totalVolume / 1000).toFixed(1)}k USD
              </span>
            </div>
          </div>

          {/* Open Alerts */}
          <div className="bg-white p-4 rounded-xl border border-red-100 bg-red-50/10 shadow-2xs flex flex-col justify-between">
            <span className="text-[11px] font-bold text-red-800 tracking-wide uppercase">Open Alerts</span>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-red-600 font-sans">
                {stats.openAlertsCount}
              </span>
              <span className="text-[10px] text-red-500 block mt-0.5">
                Unresolved risk flags
              </span>
            </div>
          </div>

          {/* New Status Alerts */}
          <div className="bg-white p-4 rounded-xl border border-rose-100 shadow-2xs flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#64748B] tracking-wide uppercase">New</span>
              <span className="h-2 w-2 rounded-full bg-red-600"></span>
            </div>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] font-sans">
                {stats.newAlertsCount}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Awaiting triage
              </span>
            </div>
          </div>

          {/* Reviewing Status Alerts */}
          <div className="bg-white p-4 rounded-xl border border-amber-100 shadow-2xs flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#64748B] tracking-wide uppercase">Reviewing</span>
              <span className="h-2 w-2 rounded-full bg-amber-500"></span>
            </div>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] font-sans">
                {stats.reviewingAlertsCount}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                In active audit
              </span>
            </div>
          </div>

          {/* Resolved Status Alerts */}
          <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-2xs flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#64748B] tracking-wide uppercase">Resolved</span>
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            </div>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] font-sans">
                {stats.resolvedAlertsCount}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Vouchers cleared
              </span>
            </div>
          </div>

          {/* False Positive Status Alerts */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-bold text-[#64748B] tracking-wide uppercase">False Positive</span>
              <span className="h-2 w-2 rounded-full bg-slate-400"></span>
            </div>
            <div className="mt-2">
              <span className="text-2xl font-extrabold tracking-tight text-[#0F172A] font-sans">
                {stats.falsePositiveAlertsCount}
              </span>
              <span className="text-[10px] text-[#64748B] block mt-0.5">
                Exempt / ignored
              </span>
            </div>
          </div>
        </section>

        {/* --- SYSTEM OVERVIEW & PROTOTYPE VERIFICATION ALERT BANNER --- */}
        <section id="demo-guide" className="bg-white rounded-xl border border-blue-100 p-5 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex gap-3">
            <div className="text-blue-600 bg-blue-50 p-2 rounded-lg shrink-0 mt-0.5">
              <Info size={20} />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-[#0F172A]">Prototype Verification Mode</h4>
              <p className="text-xs text-[#475569] mt-0.5 max-w-3xl">
                This screen lets you verify the structured database schema and mock records. We have generated <strong>45 transactions</strong> and <strong>6 fraud risk flags</strong> across <strong>3 different financial data feeds</strong>. Search, filter, and click on items below to review detailed payload records.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium shrink-0 bg-blue-50 text-blue-700 px-3 py-1.5 rounded-lg border border-blue-100">
            <CheckCircle size={14} /> Schema & Data Loaded
          </div>
        </section>

        {/* --- VIEW SWITCHER TABS --- */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden flex flex-col">
          
          {/* Header Tab Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E2E8F0] bg-slate-50/50 p-4 gap-4">
            
            {/* Elegant Selector */}
            <div className="flex bg-[#E2E8F0]/60 p-1 rounded-lg gap-1 self-start">
              <button
                id="tab-transactions"
                onClick={() => { setActiveTab('transactions'); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all duration-150 flex items-center gap-2 ${
                  activeTab === 'transactions'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <ArrowRightLeft size={14} />
                Transactions ({transactions.length})
              </button>
              
              <button
                id="tab-alerts"
                onClick={() => { setActiveTab('alerts'); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all duration-150 flex items-center gap-2 ${
                  activeTab === 'alerts'
                    ? 'bg-white text-red-700 shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <ShieldAlert size={14} />
                Fraud Alerts ({alerts.length})
              </button>

              <button
                id="tab-parties"
                onClick={() => { setActiveTab('parties'); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all duration-150 flex items-center gap-2 ${
                  activeTab === 'parties'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Users size={14} />
                Parties ({parties.length})
              </button>

              <button
                id="tab-sources"
                onClick={() => { setActiveTab('sources'); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all duration-150 flex items-center gap-2 ${
                  activeTab === 'sources'
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Database size={14} />
                Data Sources ({sources.length})
              </button>

              <button
                id="tab-diagnostic"
                onClick={() => { setActiveTab('diagnostic'); setSearchQuery(''); }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-all duration-150 flex items-center gap-2 ${
                  activeTab === 'diagnostic'
                    ? 'bg-white text-red-600 shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                <Activity size={14} className="text-red-500" />
                Rule Engine Sandbox ({liveAlerts.length})
              </button>
            </div>

            {/* General Search Input */}
            <div className="relative max-w-sm w-full">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#94A3B8]">
                <Search size={14} />
              </span>
              <input
                id="search-input"
                type="text"
                placeholder={
                  activeTab === 'transactions'
                    ? "Search ledger by party, raw JSON..."
                    : activeTab === 'alerts'
                    ? "Search alerts by rule, vendor, reason..."
                    : activeTab === 'parties'
                    ? "Search by name, tax ID..."
                    : activeTab === 'diagnostic'
                    ? "Search generated alerts..."
                    : "Search data sources..."
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg pl-9 pr-4 py-1.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 focus:border-red-500 placeholder-[#94A3B8]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#475569]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Filtering Control Bar */}
          <div className="bg-white px-4 py-3 border-b border-[#E2E8F0] flex flex-wrap gap-4 items-center text-xs text-[#475569]">
            <span className="font-semibold flex items-center gap-1.5 text-[#334155]">
              <Filter size={13} /> Filters:
            </span>

            {/* View Specific Filter Toggles */}
            {activeTab === 'transactions' && (
              <>
                {/* Category Selector */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-category" className="text-[11px] font-medium text-[#64748B]">Category:</label>
                  <select
                    id="filter-category"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="bg-slate-50 border border-[#E2E8F0] rounded-md py-1 px-2 focus:outline-hidden focus:ring-1 focus:ring-red-500"
                  >
                    <option value="all">All Categories</option>
                    <option value={TransactionCategory.Invoice}>Invoice</option>
                    <option value={TransactionCategory.Expense}>Expense</option>
                    <option value={TransactionCategory.Payroll}>Payroll</option>
                    <option value={TransactionCategory.WireTransfer}>Wire Transfer</option>
                    <option value={TransactionCategory.Reimbursement}>Reimbursement</option>
                  </select>
                </div>

                {/* Source Feed Selector */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-source" className="text-[11px] font-medium text-[#64748B]">Source Feed:</label>
                  <select
                    id="filter-source"
                    value={selectedSource}
                    onChange={(e) => setSelectedSource(e.target.value)}
                    className="bg-slate-50 border border-[#E2E8F0] rounded-md py-1 px-2 focus:outline-hidden"
                  >
                    <option value="all">All Sources</option>
                    {sources.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                {/* Party Type Filter */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-party-type" className="text-[11px] font-medium text-[#64748B]">Party Type:</label>
                  <select
                    id="filter-party-type"
                    value={selectedPartyType}
                    onChange={(e) => setSelectedPartyType(e.target.value)}
                    className="bg-slate-50 border border-[#E2E8F0] rounded-md py-1 px-2 focus:outline-hidden"
                  >
                    <option value="all">All Types</option>
                    <option value={PartyType.Vendor}>Vendor</option>
                    <option value={PartyType.Employee}>Employee</option>
                    <option value={PartyType.Customer}>Customer</option>
                  </select>
                </div>

                {/* Sort control */}
                <div className="ml-auto flex items-center gap-2">
                  <button
                    onClick={() => handleSort('date')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md border ${
                      sortField === 'date' ? 'bg-red-50 text-red-700 border-red-200' : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    Date {sortField === 'date' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </button>
                  <button
                    onClick={() => handleSort('amount')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md border ${
                      sortField === 'amount' ? 'bg-red-50 text-red-700 border-red-200' : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    Amount {sortField === 'amount' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </button>
                </div>
              </>
            )}

            {activeTab === 'alerts' && (
              <>
                {/* Alert Status Filter */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-alert-status" className="text-[11px] font-medium text-[#64748B]">Status:</label>
                  <select
                    id="filter-alert-status"
                    value={selectedAlertStatus}
                    onChange={(e) => setSelectedAlertStatus(e.target.value)}
                    className="bg-slate-50 border border-[#E2E8F0] rounded-md py-1 px-2 focus:outline-hidden"
                  >
                    <option value="all">All Statuses</option>
                    <option value={AlertStatus.New}>New</option>
                    <option value={AlertStatus.Reviewing}>Reviewing</option>
                    <option value={AlertStatus.Resolved}>Resolved</option>
                    <option value={AlertStatus.FalsePositive}>False Positive</option>
                  </select>
                </div>

                {/* Risk Slider */}
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-medium text-[#64748B]">Min Score ({minAlertScore}):</span>
                  <input
                    id="filter-alert-score-slider"
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={minAlertScore}
                    onChange={(e) => setMinAlertScore(Number(e.target.value))}
                    className="w-24 accent-red-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  {minAlertScore > 0 && (
                    <button
                      onClick={() => setMinAlertScore(0)}
                      className="text-[10px] text-red-600 font-bold hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {/* Alert Sorting */}
                <div className="ml-auto flex items-center gap-2">
                  <button
                    onClick={() => handleSort('score')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md border ${
                      sortField === 'score' ? 'bg-red-50 text-red-700 border-red-200' : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    Risk Score {sortField === 'score' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </button>
                  <button
                    onClick={() => handleSort('date')}
                    className={`flex items-center gap-1 px-2 py-1 rounded-md border ${
                      sortField === 'date' ? 'bg-red-50 text-red-700 border-red-200' : 'border-[#E2E8F0] hover:bg-slate-50'
                    }`}
                  >
                    Alert Date {sortField === 'date' && (sortDirection === 'asc' ? '↑' : '↓')}
                  </button>
                </div>
              </>
            )}

            {activeTab === 'parties' && (
              <>
                {/* Party Type Filter */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="filter-party-registry-type" className="text-[11px] font-medium text-[#64748B]">Party Registry Type:</label>
                  <select
                    id="filter-party-registry-type"
                    value={selectedPartyType}
                    onChange={(e) => setSelectedPartyType(e.target.value)}
                    className="bg-slate-50 border border-[#E2E8F0] rounded-md py-1 px-2 focus:outline-hidden"
                  >
                    <option value="all">All Registry Types</option>
                    <option value={PartyType.Vendor}>Vendor Only</option>
                    <option value={PartyType.Employee}>Employee Only</option>
                    <option value={PartyType.Customer}>Customer Only</option>
                  </select>
                </div>
                <div className="ml-auto text-[11px] text-[#64748B]">
                  Showing <strong>{filteredParties.length}</strong> registered identities
                </div>
              </>
            )}

            {activeTab === 'sources' && (
              <div className="text-[11px] text-[#64748B]">
                Review system health and execute mock connections on-demand.
              </div>
            )}
          </div>

          {/* --- CONTENT AREA (DYNAMIC TABLES) --- */}
          <div className="overflow-x-auto min-h-[400px]">
            
            {/* 1. TRANSACTIONS TAB */}
            {activeTab === 'transactions' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-slate-50 text-[11px] font-semibold tracking-wide uppercase text-[#475569]">
                    <th className="px-6 py-3.5">Tx ID</th>
                    <th className="px-6 py-3.5">Date</th>
                    <th className="px-6 py-3.5">Source Feed</th>
                    <th className="px-6 py-3.5">Counterparty (Type)</th>
                    <th className="px-6 py-3.5">Category</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                    <th className="px-6 py-3.5 text-center">Security Risk Alert</th>
                    <th className="px-6 py-3.5 text-center">Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-[#94A3B8]">
                        No transactions found matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => {
                      const party = partyMap.get(tx.party_id);
                      const source = sourceMap.get(tx.source_id);
                      const alert = txAlertMap.get(tx.id);

                      return (
                        <tr
                          key={tx.id}
                          className={`hover:bg-slate-50/80 transition-colors cursor-pointer group ${
                            alert ? 'bg-red-50/20' : ''
                          }`}
                          onClick={() => setSelectedTxId(tx.id)}
                        >
                          {/* ID */}
                          <td className="px-6 py-4 font-mono text-[#334155] font-semibold">
                            {tx.id}
                          </td>
                          {/* Date */}
                          <td className="px-6 py-4 whitespace-nowrap text-[#64748B]">
                            {tx.transaction_date}
                          </td>
                          {/* Source */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-sm text-[10px] font-semibold uppercase ${
                              tx.source_id === 'src-qbo'
                                ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                : tx.source_id === 'src-chase'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-purple-50 text-purple-700 border border-purple-100'
                            }`}>
                              {source?.name.split(' - ')[0]}
                            </span>
                          </td>
                          {/* Counterparty */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-[#1E293B] group-hover:text-red-700 transition-colors">
                                {party?.name || 'Unknown Party'}
                              </span>
                              <span className="text-[10px] text-[#64748B] flex items-center gap-1 mt-0.5">
                                {party?.type === PartyType.Vendor ? (
                                  <Building size={10} className="text-amber-600" />
                                ) : party?.type === PartyType.Employee ? (
                                  <Briefcase size={10} className="text-indigo-600" />
                                ) : (
                                  <Users size={10} className="text-emerald-600" />
                                )}
                                {party?.type.toUpperCase()} • Tax: {party?.tax_id}
                              </span>
                            </div>
                          </td>
                          {/* Category */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-[#475569] border border-slate-200">
                              {tx.category.replace('_', ' ')}
                            </span>
                          </td>
                          {/* Amount */}
                          <td className="px-6 py-4 text-right font-mono font-bold text-[#0F172A]">
                            ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          {/* Security Risk Indicator */}
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            {alert ? (
                              <div className="inline-flex items-center gap-1 bg-red-100 text-red-800 font-bold px-2.5 py-1 rounded-full text-[10px] shadow-3xs">
                                <AlertTriangle size={11} className="animate-bounce" />
                                {alert.score} RISK: {alert.rule_id}
                              </div>
                            ) : (
                              <span className="text-emerald-600 font-medium text-[11px] inline-flex items-center gap-1">
                                <CheckCircle size={12} /> Clear
                              </span>
                            )}
                          </td>
                          {/* Action view */}
                          <td className="px-6 py-4 text-center">
                            <button
                              id={`inspect-tx-${tx.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedTxId(tx.id);
                              }}
                              className="text-slate-400 hover:text-[#0F172A] p-1 rounded-md hover:bg-slate-200/60 transition-all"
                            >
                              <FileCode size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}

            {/* 2. ALERTS TAB */}
            {activeTab === 'alerts' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-slate-50 text-[11px] font-semibold tracking-wide uppercase text-[#475569]">
                    <th className="px-6 py-3.5 text-center">Score</th>
                    <th className="px-6 py-3.5">Transaction Date</th>
                    <th className="px-6 py-3.5">Party Name</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                    <th className="px-6 py-3.5">Rule Triggered</th>
                    <th className="px-6 py-3.5">Reason</th>
                    <th className="px-6 py-3.5 text-center">Status</th>
                    <th className="px-6 py-3.5 text-center font-semibold">Workflow Review Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs font-sans">
                  {filteredAlerts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-[#94A3B8]">
                        No fraud risk alerts found matching search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredAlerts.map((alert) => {
                      const tx = transactions.find(t => t.id === alert.transaction_id);
                      const party = tx ? partyMap.get(tx.party_id) : null;

                      // Determine color by severity
                      const isCritical = alert.score >= 90;
                      const isHigh = alert.score >= 80 && alert.score < 90;
                      const isMedium = alert.score >= 70 && alert.score < 80;

                      let scoreBg = 'bg-slate-100 text-slate-800 border-slate-200';
                      if (isCritical) scoreBg = 'bg-red-950 text-red-200 border-red-800';
                      else if (isHigh) scoreBg = 'bg-red-100 text-red-800 border-red-200';
                      else if (isMedium) scoreBg = 'bg-amber-100 text-amber-800 border-amber-200';

                      return (
                        <tr
                          key={alert.id}
                          className="hover:bg-slate-50 transition-colors cursor-pointer group"
                          onClick={() => tx && setSelectedTxId(tx.id)}
                        >
                          {/* Score */}
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block w-10 font-mono font-extrabold text-center text-xs px-1.5 py-1 rounded-sm border ${scoreBg}`}>
                              {alert.score}
                            </span>
                          </td>
                          {/* Transaction Date */}
                          <td className="px-6 py-4 whitespace-nowrap text-[#475569] font-medium">
                            {tx ? tx.transaction_date : 'N/A'}
                          </td>
                          {/* Party Name */}
                          <td className="px-6 py-4 font-semibold text-[#0F172A] whitespace-nowrap">
                            {party?.name || 'Unknown'}
                            <span className="block text-[10px] text-[#64748B] font-normal uppercase tracking-wider mt-0.5">
                              {party?.type || 'N/A'}
                            </span>
                          </td>
                          {/* Amount */}
                          <td className="px-6 py-4 text-right font-mono font-bold text-[#0F172A] whitespace-nowrap">
                            {tx ? `$${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '$0.00'}
                          </td>
                          {/* Rule Triggered */}
                          <td className="px-6 py-4 font-mono font-semibold text-red-700">
                            {alert.rule_id}
                          </td>
                          {/* Reason */}
                          <td className="px-6 py-4 max-w-sm text-[#475569] leading-relaxed">
                            {alert.reason}
                          </td>
                          {/* Status */}
                          <td className="px-6 py-4 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              alert.status === AlertStatus.New
                                ? 'bg-red-50 text-red-700 border border-red-100'
                                : alert.status === AlertStatus.Reviewing
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : alert.status === AlertStatus.Resolved
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                            }`}>
                              {alert.status}
                            </span>
                          </td>
                          {/* Actions */}
                          <td className="px-6 py-4 text-center" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-[#E2E8F0]">
                              <button
                                title="Mark as Reviewing"
                                onClick={() => handleUpdateAlertStatus(alert.id, AlertStatus.Reviewing)}
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
                                  alert.status === AlertStatus.Reviewing ? 'bg-amber-500 text-white shadow-xs' : 'text-[#475569] hover:bg-white'
                                }`}
                              >
                                Review
                              </button>
                              <button
                                title="Mark as Resolved"
                                onClick={() => handleUpdateAlertStatus(alert.id, AlertStatus.Resolved)}
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
                                  alert.status === AlertStatus.Resolved ? 'bg-emerald-600 text-white shadow-xs' : 'text-[#475569] hover:bg-white'
                                }`}
                              >
                                Resolve
                              </button>
                              <button
                                title="Mark as False Positive"
                                onClick={() => handleUpdateAlertStatus(alert.id, AlertStatus.FalsePositive)}
                                className={`px-2 py-1 rounded-md text-[10px] font-semibold transition-all ${
                                  alert.status === AlertStatus.FalsePositive ? 'bg-slate-500 text-white shadow-xs' : 'text-[#475569] hover:bg-white'
                                }`}
                              >
                                FP
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}

            {/* 3. PARTIES REGISTRY TAB */}
            {activeTab === 'parties' && (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-slate-50 text-[11px] font-semibold tracking-wide uppercase text-[#475569]">
                    <th className="px-6 py-3.5">Party Name</th>
                    <th className="px-6 py-3.5">Registry Type</th>
                    <th className="px-6 py-3.5">Tax ID / SSN</th>
                    <th className="px-6 py-3.5">Masked Bank Account Hash</th>
                    <th className="px-6 py-3.5">Onboard Date</th>
                    <th className="px-6 py-3.5 text-center">Tx Count</th>
                    <th className="px-6 py-3.5 text-right">Sum Vol.</th>
                    <th className="px-6 py-3.5 text-center">Alert Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {filteredParties.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center text-[#94A3B8]">
                        No parties found matching query.
                      </td>
                    </tr>
                  ) : (
                    filteredParties.map((p) => {
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* Name */}
                          <td className="px-6 py-4 font-semibold text-[#0F172A] whitespace-nowrap">
                            {p.name}
                          </td>
                          {/* Type */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-semibold ${
                              p.type === PartyType.Vendor
                                ? 'bg-amber-100 text-amber-800'
                                : p.type === PartyType.Employee
                                ? 'bg-indigo-100 text-indigo-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {p.type.toUpperCase()}
                            </span>
                          </td>
                          {/* Tax ID */}
                          <td className="px-6 py-4 font-mono text-[#475569] whitespace-nowrap">
                            {p.tax_id}
                          </td>
                          {/* Bank Hash */}
                          <td className="px-6 py-4 font-mono text-slate-400 max-w-[140px] truncate" title={p.bank_account_hash}>
                            {p.bank_account_hash}
                          </td>
                          {/* Onboard Date */}
                          <td className="px-6 py-4 text-[#64748B] whitespace-nowrap">
                            {new Date(p.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          {/* Tx Count */}
                          <td className="px-6 py-4 text-center font-semibold text-[#334155]">
                            {p.transactionCount}
                          </td>
                          {/* Sum Vol */}
                          <td className="px-6 py-4 text-right font-mono font-semibold text-[#0F172A]">
                            ${p.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                          </td>
                          {/* Alert count */}
                          <td className="px-6 py-4 text-center">
                            {p.alertCount > 0 ? (
                              <span className="px-2 py-0.5 bg-red-600 text-white font-extrabold rounded-md text-[10px]">
                                {p.alertCount} Flagged
                              </span>
                            ) : (
                              <span className="text-emerald-600 font-medium text-[10px]">
                                Safe
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            )}

            {/* 4. DATA SOURCES TAB */}
            {activeTab === 'sources' && (
              <div className="p-6">
                {activeConnector === null ? (
                  <div className="space-y-8">
                    {/* Active sources grid */}
                    <div>
                      <div className="mb-4">
                        <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">Active Connected Data Feeds</h3>
                        <p className="text-xs text-[#64748B] mt-0.5">These platforms are feeding transaction records live into the fraud rule engine.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {sources.map((s) => {
                          const linkedTxCount = transactions.filter(t => t.source_id === s.id).length;
                          const linkedAlerts = alerts.filter(a => {
                            const tx = transactions.find(t => t.id === a.transaction_id);
                            return tx?.source_id === s.id;
                          }).length;

                          return (
                            <div key={s.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-2xs relative overflow-hidden transition-all duration-200 hover:shadow-xs hover:border-[#CBD5E1]">
                              {/* Source Brand Line */}
                              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-600 to-amber-500"></div>

                              <div className="flex justify-between items-start mt-2">
                                <div>
                                  <h3 className="font-bold text-sm text-[#0F172A]">{s.name}</h3>
                                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {s.id}</p>
                                </div>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                  s.connector_type === ConnectorType.Accounting
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                    : s.connector_type === ConnectorType.Bank
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                    : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                                }`}>
                                  {s.connector_type.replace('_', ' ')}
                                </span>
                              </div>

                              {/* Stats mini grid */}
                              <div className="grid grid-cols-2 gap-4 mt-6 border-t border-b border-[#F1F5F9] py-4">
                                <div>
                                  <span className="text-[10px] text-[#64748B] block uppercase tracking-wide">Sync Records</span>
                                  <span className="text-lg font-bold text-[#334155]">{linkedTxCount} transactions</span>
                                </div>
                                <div>
                                  <span className="text-[10px] text-[#64748B] block uppercase tracking-wide">Sec Risk Count</span>
                                  <span className={`text-lg font-bold ${linkedAlerts > 0 ? 'text-red-600' : 'text-[#334155]'}`}>
                                    {linkedAlerts} flags
                                  </span>
                                </div>
                              </div>

                              {/* Synchronizing section */}
                              <div className="mt-4 flex items-center justify-between">
                                <div className="flex flex-col">
                                  <span className="text-[10px] text-[#64748B]">Last synchronization</span>
                                  <span className="text-xs font-medium text-[#1E293B]">
                                    {new Date(s.last_synced).toLocaleDateString(undefined, {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                </div>

                                <button
                                  id={`sync-button-${s.id}`}
                                  onClick={() => triggerSimulatedSync(s.id)}
                                  disabled={isSyncingSourceId !== null}
                                  className={`p-2 rounded-lg border border-[#CBD5E1] hover:border-[#94A3B8] transition-all flex items-center justify-center ${
                                    isSyncingSourceId === s.id ? 'bg-slate-100' : 'bg-white'
                                  }`}
                                >
                                  <RefreshCw
                                    size={14}
                                    className={`text-[#475569] ${isSyncingSourceId === s.id ? 'animate-spin' : ''}`}
                                  />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Connector Hub */}
                    <div className="border-t border-[#E2E8F0] pt-8">
                      <div className="mb-6">
                        <h3 className="text-sm font-bold text-[#0F172A] uppercase tracking-wider">Connect a New Data Source</h3>
                        <p className="text-xs text-[#64748B] mt-0.5">Select a ledger or banking channel below to simulate integrations and run policy compliance rules instantly.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* QuickBooks Card */}
                        <div className="bg-white border border-[#E2E8F0] hover:border-[#2CA01C] rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all duration-200">
                          <div>
                            <div className="w-10 h-10 bg-[#2CA01C]/10 text-[#2CA01C] rounded-lg flex items-center justify-center mb-4">
                              <Database size={20} />
                            </div>
                            <h4 className="font-bold text-sm text-[#0F172A]">QuickBooks Online</h4>
                            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                              Simulate syncing with Intuit sandbox accounts. Pulls corporate invoices, employee expenses, and supplier ledgers.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveConnector('quickbooks');
                              setConnectorCompany('Acme QuickBooks Sandbox');
                              setConnectorUsername('alisha.khan@mitwpu.edu.in');
                            }}
                            className="mt-6 w-full text-center bg-slate-50 hover:bg-[#2CA01C] hover:text-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#2CA01C] transition-all duration-150 font-semibold text-xs py-2 rounded-lg"
                          >
                            Connect QuickBooks
                          </button>
                        </div>

                        {/* Xero Card */}
                        <div className="bg-white border border-[#E2E8F0] hover:border-[#13B5EA] rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all duration-200">
                          <div>
                            <div className="w-10 h-10 bg-[#13B5EA]/10 text-[#13B5EA] rounded-lg flex items-center justify-center mb-4">
                              <Layers size={20} />
                            </div>
                            <h4 className="font-bold text-sm text-[#0F172A]">Xero Cloud Ledger</h4>
                            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                              Simulate connection to Xero organizational accounts. Imports invoice Retainers, Advisory payments, and accounts.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveConnector('xero');
                              setConnectorCompany('Acme Advisory Org');
                              setConnectorUsername('alisha.khan@mitwpu.edu.in');
                            }}
                            className="mt-6 w-full text-center bg-slate-50 hover:bg-[#13B5EA] hover:text-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#13B5EA] transition-all duration-150 font-semibold text-xs py-2 rounded-lg"
                          >
                            Connect Xero Ledger
                          </button>
                        </div>

                        {/* Plaid Card */}
                        <div className="bg-white border border-[#E2E8F0] hover:border-[#000000] rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all duration-200">
                          <div>
                            <div className="w-10 h-10 bg-[#0F172A]/10 text-[#0F172A] rounded-lg flex items-center justify-center mb-4">
                              <Briefcase size={20} />
                            </div>
                            <h4 className="font-bold text-sm text-[#0F172A]">Plaid Bank Feed</h4>
                            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                              Simulate instant checking, ACH, or wire feed synchronization using Plaid Link simulation.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveConnector('plaid');
                              setConnectorCompany('Chase Checking *5510');
                              setConnectorUsername('alisha.khan@mitwpu.edu.in');
                            }}
                            className="mt-6 w-full text-center bg-slate-50 hover:bg-[#0F172A] hover:text-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#0F172A] transition-all duration-150 font-semibold text-xs py-2 rounded-lg"
                          >
                            Connect Plaid Account
                          </button>
                        </div>

                        {/* CSV Upload Card */}
                        <div className="bg-white border border-[#E2E8F0] hover:border-[#5850EC] rounded-xl p-5 shadow-2xs flex flex-col justify-between transition-all duration-200">
                          <div>
                            <div className="w-10 h-10 bg-[#5850EC]/10 text-[#5850EC] rounded-lg flex items-center justify-center mb-4">
                              <RefreshCw size={20} />
                            </div>
                            <h4 className="font-bold text-sm text-[#0F172A]">CSV Manual File</h4>
                            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">
                              Import genuine transaction data using your custom CSV file, automatically parsing values through active policies.
                            </p>
                          </div>
                          <button
                            onClick={() => {
                              setActiveConnector('csv');
                              setCsvText(
                                `date,vendor,amount,category\n2026-07-19,Sarah Jenkins,315.00,reimbursement\n2026-07-20,Sierra Logistics,1450.00,expense\n2026-07-18,Nexis Consulting Inc,8750.00,invoice`
                              );
                              setCsvFileName('demo_sandbox_transactions.csv');
                            }}
                            className="mt-6 w-full text-center bg-slate-50 hover:bg-[#5850EC] hover:text-white text-[#0F172A] border border-[#CBD5E1] hover:border-[#5850EC] transition-all duration-150 font-semibold text-xs py-2 rounded-lg"
                          >
                            Launch CSV Engine
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* CONNECTOR ACTIVE WIZARD SCREEN */
                  <div className="py-4">
                    {activeConnector !== 'csv' ? (
                      /* Mock Auth Flow (QuickBooks, Xero, Plaid) */
                      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                        {/* Header Banner */}
                        <div className={`p-5 text-white ${
                          activeConnector === 'quickbooks' ? 'bg-[#2CA01C]' :
                          activeConnector === 'xero' ? 'bg-[#13B5EA]' : 'bg-[#0F172A]'
                        }`}>
                          <div className="flex items-center gap-3">
                            <Database size={24} />
                            <div>
                              <h3 className="font-bold text-sm">
                                {activeConnector === 'quickbooks' && 'Intuit QuickBooks Sandbox Connection'}
                                {activeConnector === 'xero' && 'Xero Ledger workspace API Hub'}
                                {activeConnector === 'plaid' && 'Plaid Link Security Feed Handshake'}
                              </h3>
                              <p className="text-[11px] text-white/80 mt-0.5">Secure sandbox developer integration environment</p>
                            </div>
                          </div>
                        </div>

                        {connectorSyncStatus === 'idle' && (
                          <div className="p-6 space-y-4">
                            <p className="text-xs text-[#475569]">
                              Enter sandbox configuration details to establish a test connection. This generates mock ledger records and automatically triggers the rules compliance checker.
                            </p>

                            <div className="space-y-3">
                              <div>
                                <label className="block text-[11px] font-bold text-[#475569] uppercase tracking-wide mb-1">Developer Username / Email</label>
                                <input
                                  type="text"
                                  placeholder="admin@enterprise.com"
                                  value={connectorUsername}
                                  onChange={(e) => setConnectorUsername(e.target.value)}
                                  className="w-full bg-slate-50 border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 focus:border-red-500 text-slate-800"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#475569] uppercase tracking-wide mb-1">Client Sandbox Secret Key</label>
                                <input
                                  type="password"
                                  placeholder="••••••••••••••••••••"
                                  value={connectorPassword}
                                  onChange={(e) => setConnectorPassword(e.target.value)}
                                  className="w-full bg-slate-50 border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 focus:border-red-500 text-slate-800"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-[#475569] uppercase tracking-wide mb-1">
                                  {activeConnector === 'plaid' ? 'Mock Bank Account Name' : 'Company Sandbox Environment'}
                                </label>
                                <input
                                  type="text"
                                  placeholder={activeConnector === 'plaid' ? "e.g. Chase Business Checking" : "e.g. Acme Corp Developer Sand"}
                                  value={connectorCompany}
                                  onChange={(e) => setConnectorCompany(e.target.value)}
                                  className="w-full bg-slate-50 border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-hidden focus:ring-1 focus:ring-red-500 focus:border-red-500 text-slate-800"
                                />
                              </div>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-[11px] text-[#64748B] flex items-start gap-2">
                              <Info size={14} className="shrink-0 mt-0.5 text-slate-500" />
                              <span>
                                This connection executes locally inside the sandbox space. Real credentials are never stored or transmitted.
                              </span>
                            </div>

                            <div className="flex gap-3 pt-2">
                              <button
                                onClick={() => handleConnectMockSource(activeConnector! as 'quickbooks' | 'xero' | 'plaid')}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-lg transition-colors shadow-sm"
                              >
                                Connect & Authorize
                              </button>
                              <button
                                onClick={() => {
                                  setActiveConnector(null);
                                  setConnectorUsername('');
                                  setConnectorPassword('');
                                  setConnectorCompany('');
                                  setConnectorSyncStatus('idle');
                                }}
                                className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}

                        {(connectorSyncStatus === 'authenticating' || connectorSyncStatus === 'syncing') && (
                          <div className="p-6 text-center space-y-4">
                            <div className="flex justify-center">
                              <RefreshCw className="animate-spin text-red-600" size={32} />
                            </div>
                            <h4 className="font-bold text-xs text-[#0F172A] uppercase tracking-wide">
                              {connectorSyncStatus === 'authenticating' ? 'Authorizing secure session...' : 'Downloading ledger feeds...'}
                            </h4>

                            <div className="bg-slate-900 rounded-lg p-3 text-left font-mono text-[10px] text-emerald-400 space-y-1 h-36 overflow-y-auto">
                              {connectorSyncLogs.map((log, idx) => (
                                <div key={idx} className="flex gap-1.5">
                                  <span className="text-slate-500">[{idx + 1}]</span>
                                  <span>{log}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {connectorSyncStatus === 'finished' && (
                          <div className="p-6 text-center space-y-4">
                            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                              <CheckCircle size={24} />
                            </div>
                            <div className="space-y-1">
                              <h4 className="font-bold text-sm text-[#0F172A]">Sync Completed Successfully!</h4>
                              <p className="text-xs text-[#64748B]">Integrated feed is now actively connected inside your workspace.</p>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left space-y-2 text-xs">
                              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                                <span className="text-slate-500">Connector Type:</span>
                                <span className="font-semibold text-slate-800 capitalize">{activeConnector} Sync</span>
                              </div>
                              <div className="flex justify-between border-b border-slate-100 pb-1.5">
                                <span className="text-slate-500">Ledger Rows Loaded:</span>
                                <span className="font-semibold text-slate-800">{connectorNewItems?.txs} transactions</span>
                              </div>
                              <div className="flex justify-between text-red-600 font-semibold">
                                <span>Policy Exceptions Raised:</span>
                                <span>{connectorNewItems?.alerts} fraud alert flags</span>
                              </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                              <button
                                onClick={() => {
                                  setActiveConnector(null);
                                  setConnectorUsername('');
                                  setConnectorPassword('');
                                  setConnectorCompany('');
                                  setConnectorSyncStatus('idle');
                                  setActiveTab('alerts');
                                }}
                                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-lg transition-colors shadow-sm"
                              >
                                View Flagged Alerts
                              </button>
                              <button
                                onClick={() => {
                                  setActiveConnector(null);
                                  setConnectorUsername('');
                                  setConnectorPassword('');
                                  setConnectorCompany('');
                                  setConnectorSyncStatus('idle');
                                }}
                                className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors"
                              >
                                Return to Sources
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* CSV Manual Upload Flow */
                      <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
                        <div className="p-5 text-white bg-[#5850EC]">
                          <div className="flex items-center gap-3">
                            <Upload size={24} />
                            <div>
                              <h3 className="font-bold text-sm">CSV File Import & Compliance Engine</h3>
                              <p className="text-[11px] text-white/80 mt-0.5">Parse live ledger files and evaluate policy rules in real-time</p>
                            </div>
                          </div>
                        </div>

                        <div className="p-6 space-y-4 text-xs">
                          {csvSuccessMessage ? (
                            <div className="space-y-4 text-center animate-fade-in">
                              <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle size={24} />
                              </div>
                              <div className="space-y-1">
                                <h4 className="font-bold text-sm text-[#0F172A]">CSV Imported Successfully!</h4>
                                <p className="text-xs text-slate-600">{csvSuccessMessage}</p>
                              </div>
                              <div className="flex gap-3 pt-2">
                                <button
                                  onClick={() => {
                                    setCsvSuccessMessage(null);
                                    setActiveConnector(null);
                                    setActiveTab('alerts');
                                  }}
                                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-lg transition-colors shadow-sm"
                                >
                                  Go to Alerts Inbox
                                </button>
                                <button
                                  onClick={() => setCsvSuccessMessage(null)}
                                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                  Import Another File
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="space-y-2">
                                <h4 className="font-bold text-[#1E293B]">1. Choose or Paste Ledger Records</h4>
                                <p className="text-slate-500 leading-relaxed">
                                  Drag in a `.csv` file or manually edit the raw text box below. The mapping engine automatically checks for column headers like <strong className="font-semibold text-slate-700">date</strong>, <strong className="font-semibold text-slate-700">vendor/party</strong>, and <strong className="font-semibold text-slate-700">amount</strong> to parse transactions correctly.
                                </p>
                              </div>

                              {/* Drag and Drop selector */}
                              <div className="border border-dashed border-slate-200 hover:border-slate-400 bg-slate-50 p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors relative">
                                <input
                                  type="file"
                                  accept=".csv"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setCsvFileName(file.name);
                                      const reader = new FileReader();
                                      reader.onload = (event) => {
                                        if (event.target?.result) {
                                          setCsvText(event.target.result as string);
                                        }
                                      };
                                      reader.readAsText(file);
                                    }
                                  }}
                                  className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                                <Upload className="text-[#5850EC] mb-2" size={24} />
                                <p className="font-semibold text-slate-800 text-[11px]">
                                  {csvFileName ? `Selected: ${csvFileName}` : 'Choose CSV file to import'}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-1">Accepts standard .csv up to 1MB</p>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                  <label className="block text-[11px] font-bold text-[#475569] uppercase tracking-wide">Pasted Raw Console Data</label>
                                  <button
                                    onClick={() => {
                                      setCsvText(
                                        `date,vendor,amount,category\n2026-07-19,Sarah Jenkins,315.00,reimbursement\n2026-07-20,Sierra Logistics,1450.00,expense\n2026-07-18,Nexis Consulting Inc,8750.00,invoice`
                                      );
                                      setCsvFileName('demo_sandbox_transactions.csv');
                                    }}
                                    className="text-[10px] text-[#5850EC] hover:underline font-bold"
                                  >
                                    Reset to Default Sample
                                  </button>
                                </div>
                                <textarea
                                  rows={5}
                                  value={csvText}
                                  onChange={(e) => setCsvText(e.target.value)}
                                  placeholder="date,vendor,amount,category"
                                  className="w-full bg-slate-900 text-slate-100 font-mono text-[10px] rounded-lg p-3 focus:outline-hidden focus:ring-1 focus:ring-[#5850EC] placeholder-slate-600"
                                />
                              </div>

                              {csvError && (
                                <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-100 font-semibold text-[11px]">
                                  ⚠️ Error: {csvError}
                                </div>
                              )}

                              <div className="flex gap-3 pt-2">
                                <button
                                  onClick={() => handleCSVImportSubmit()}
                                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-lg transition-colors shadow-sm"
                                >
                                  Parse & Run Rules Engine
                                </button>
                                <button
                                  onClick={() => {
                                    setActiveConnector(null);
                                    setCsvText('');
                                    setCsvFileName('');
                                    setCsvError(null);
                                    setCsvSuccessMessage(null);
                                  }}
                                  className="px-4 py-2 border border-slate-300 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                  Cancel
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'diagnostic' && (
              <div id="diagnostic-sandbox-view" className="p-6 flex flex-col gap-6 bg-white">
                {/* Intro banner */}
                <div className="bg-red-50/50 border border-red-100 rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-red-950 flex items-center gap-2">
                      <Activity size={16} className="text-red-600 animate-pulse" />
                      Live Fraud Detection Rule Engine Sandbox
                    </h3>
                    <p className="text-xs text-[#475569] max-w-2xl">
                      The active database contains several transactions and entities pre-seeded with policy violations and risk patterns. Running the rule engine dynamically computes risk flags from raw transaction structures.
                    </p>
                  </div>
                  <button
                    onClick={handleApplyLiveAlerts}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 self-start md:self-auto"
                  >
                    <Play size={13} fill="currentColor" />
                    Inject into Live Inbox
                  </button>
                </div>

                {/* Rules Checklist */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ruleDefinitions
                    .filter(rule => ['RULE_DUP_INV', 'RULE_SHELL_VENDOR', 'RULE_WEEKEND_EXP', 'RULE_ROUND_WIRE', 'RULE_NEW_PARTY_PAY', 'RULE_FREQ_SPIKE'].includes(rule.id))
                    .map(rule => {
                      const count = liveAlerts.filter(la => la.rule_id === rule.id).length;
                      return (
                        <div key={rule.id} className="bg-slate-50 border border-[#E2E8F0] rounded-xl p-4 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-mono font-bold uppercase text-[#64748B] bg-white border border-[#E2E8F0] px-1.5 py-0.5 rounded">
                                {rule.id}
                              </span>
                              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                                <Check size={12} strokeWidth={3} /> Active
                              </span>
                            </div>
                            <h4 className="font-bold text-xs mt-2 text-[#0F172A]">{rule.name}</h4>
                            <p className="text-[11px] mt-1 text-[#64748B] leading-relaxed">
                              {rule.description}
                            </p>
                          </div>
                          <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex justify-between items-center">
                            <span className="text-[10px] text-[#64748B]">Triggers Caught:</span>
                            <span className={`font-bold font-mono text-xs px-2 py-0.5 rounded-full border ${
                              count > 0 
                                ? 'text-red-600 bg-red-50 border-red-100' 
                                : 'text-slate-500 bg-slate-100/80 border-slate-200'
                            }`}>
                              {count} matches
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Simple Live Alerts List */}
                <div className="border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs">
                  <div className="bg-slate-50 px-5 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="font-bold text-xs text-[#334155]">Rule Engine Live Outputs ({filteredLiveAlerts.length})</span>
                    <span className="text-[10px] text-[#64748B] font-medium">Real-time computational analysis</span>
                  </div>
                  <div className="overflow-x-auto font-sans">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                          <th className="px-5 py-3">Rule Code</th>
                          <th className="px-5 py-3">Risk Score</th>
                          <th className="px-5 py-3">Counterparty</th>
                          <th className="px-5 py-3">Reason / Plain-Language Explanation</th>
                          <th className="px-5 py-3 text-center">Underlying Tx</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E2E8F0] text-xs">
                        {filteredLiveAlerts.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-5 py-8 text-center text-[#94A3B8]">
                              No live anomalies match search query.
                            </td>
                          </tr>
                        ) : (
                          filteredLiveAlerts.map(alert => {
                            const tx = transactions.find(t => t.id === alert.transaction_id);
                            const party = tx ? partyMap.get(tx.party_id) : null;
                            return (
                              <tr key={alert.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-5 py-4 font-mono font-bold text-red-700">{alert.rule_id}</td>
                                <td className="px-5 py-4">
                                  <span className="inline-block px-2 py-0.5 font-mono text-[10px] font-bold text-red-800 bg-red-100 border border-red-200 rounded">
                                    {alert.score}/100
                                  </span>
                                </td>
                                <td className="px-5 py-4 font-semibold text-[#1E293B]">{party?.name || 'Unknown'}</td>
                                <td className="px-5 py-4 text-[#475569] leading-relaxed max-w-md">{alert.reason}</td>
                                <td className="px-5 py-4 text-center">
                                  <button
                                    onClick={() => tx && setSelectedTxId(tx.id)}
                                    className="bg-white hover:bg-slate-100 text-[#475569] hover:text-[#0F172A] p-1.5 rounded-md border border-[#CBD5E1] transition-all"
                                    title="Inspect transaction"
                                  >
                                    <FileCode size={14} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Footer of the tab block */}
          <div className="bg-slate-50 border-t border-[#E2E8F0] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-[#64748B] gap-2">
            <div>
              Showing <strong>
                {activeTab === 'transactions'
                  ? filteredTransactions.length
                  : activeTab === 'alerts'
                  ? filteredAlerts.length
                  : activeTab === 'parties'
                  ? filteredParties.length
                  : activeTab === 'diagnostic'
                  ? filteredLiveAlerts.length
                  : sources.length}
              </strong> records in current view tab
            </div>
            <div className="flex gap-4">
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> Ledger synchronized
              </span>
              <span className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span> Prototype database active
              </span>
            </div>
          </div>

        </div>

        {/* --- SYSTEM AUDIT RULES DIRECTORY --- */}
        <section id="rules-directory" className="bg-white rounded-xl border border-[#E2E8F0] p-6 shadow-2xs">
          <div className="flex items-center gap-2 mb-4 border-b border-[#F1F5F9] pb-3">
            <Layers size={18} className="text-red-600" />
            <h3 className="font-bold text-sm text-[#0F172A]">Continuous Ledger Fraud Audit Rules Engine</h3>
          </div>
          <p className="text-xs text-[#475569] mb-4">
            Our background algorithm analyses synchronized transactions in real-time across multiple variables to surface suspicious activity instantly. The following active triggers generated our initial set of test alerts:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ruleDefinitions.map((rule) => {
              const ruleAlertCount = alerts.filter(a => a.rule_id === rule.id).length;
              return (
                <div key={rule.id} className="bg-slate-50/50 hover:bg-slate-50 border border-[#E2E8F0] rounded-lg p-4 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-mono text-[10px] font-bold text-[#64748B] uppercase bg-white border border-[#E2E8F0] px-1.5 py-0.5 rounded">
                        {rule.id}
                      </span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                        rule.severity === 'critical'
                          ? 'bg-red-950 text-red-200'
                          : rule.severity === 'high'
                          ? 'bg-red-50 text-red-700'
                          : rule.severity === 'medium'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-blue-50 text-blue-700'
                      }`}>
                        {rule.severity}
                      </span>
                    </div>
                    <h4 className="font-bold text-xs text-[#334155] mt-2">{rule.name}</h4>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">{rule.description}</p>
                  </div>
                  <div className="mt-4 border-t border-[#E2E8F0] pt-2 flex justify-between items-center text-[10px]">
                    <span className="text-[#64748B]">Simulated Triggers:</span>
                    <span className="font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                      {ruleAlertCount} Active Flags
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </main>

      {/* --- SIDEBAR DRAWER: RAW TRANSACTION INSPECTOR --- */}
      <AnimatePresence>
        {selectedTxId && activeInspectorTx && (
          <>
            {/* Backdrop */}
            <motion.div
              id="inspector-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTxId(null)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />

            {/* Slideout Panel */}
            <motion.div
              id="inspector-drawer"
              initial={{ translateX: '100%' }}
              animate={{ translateX: 0 }}
              exit={{ translateX: '100%' }}
              transition={{ type: 'spring', damping: 20, stiffness: 100 }}
              className="fixed inset-y-0 right-0 max-w-md md:max-w-xl w-full bg-white z-50 shadow-2xl border-l border-[#CBD5E1] flex flex-col"
            >
              {/* Drawer Header */}
              <div className="bg-[#0F172A] text-white px-6 py-5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] tracking-widest font-mono text-[#94A3B8] block uppercase">
                    Transaction Audit Inspector
                  </span>
                  <h2 className="text-lg font-bold mt-0.5 font-mono text-amber-400">
                    {activeInspectorTx.id}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedTxId(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                
                {/* Visual Risk Banner */}
                {activeInspectorTx.alert ? (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex gap-3">
                    <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={20} />
                    <div>
                      <h4 className="text-xs font-bold text-red-800 uppercase tracking-wide">
                        Flagged For Review: {activeInspectorTx.alert.rule_id}
                      </h4>
                      <p className="text-xs text-red-700 mt-1 leading-relaxed">
                        {activeInspectorTx.alert.reason}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-[10px] font-bold text-white bg-red-600 px-2 py-0.5 rounded-md">
                          Risk Score {activeInspectorTx.alert.score}/100
                        </span>
                        <span className="text-[10px] text-[#475569] font-semibold">
                          Created {new Date(activeInspectorTx.alert.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
                    <CheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={20} />
                    <div>
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
                        Audit Health Verified
                      </h4>
                      <p className="text-xs text-emerald-700 mt-1">
                        No continuous audit rules triggered flags on this ledger line. Standard parameters match safe historical records.
                      </p>
                    </div>
                  </div>
                )}

                {/* Audit Key Metrics Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-[#E2E8F0] p-3 rounded-lg">
                    <span className="text-[10px] text-[#64748B] block uppercase tracking-wide font-medium">Transaction Amount</span>
                    <span className="text-base font-extrabold text-[#0F172A] font-mono">
                      ${activeInspectorTx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {activeInspectorTx.currency}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-[#E2E8F0] p-3 rounded-lg">
                    <span className="text-[10px] text-[#64748B] block uppercase tracking-wide font-medium">Recorded Date</span>
                    <span className="text-sm font-bold text-[#334155]">
                      {activeInspectorTx.transaction_date}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-[#E2E8F0] p-3 rounded-lg">
                    <span className="text-[10px] text-[#64748B] block uppercase tracking-wide font-medium">Category Class</span>
                    <span className="text-xs font-semibold px-2 py-0.5 bg-slate-200 text-[#475569] rounded-full inline-block mt-1">
                      {activeInspectorTx.category}
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-[#E2E8F0] p-3 rounded-lg">
                    <span className="text-[10px] text-[#64748B] block uppercase tracking-wide font-medium">Data Source Feed</span>
                    <span className="text-xs font-bold text-[#1E293B] block truncate mt-1">
                      {activeInspectorTx.source?.name}
                    </span>
                  </div>
                </div>

                {/* Party Registry Segment */}
                <div className="border border-[#E2E8F0] rounded-xl p-4 bg-slate-50/50">
                  <h4 className="text-[11px] font-bold text-[#475569] uppercase tracking-wide border-b border-[#E2E8F0] pb-2 mb-3">
                    Involved Party Info
                  </h4>
                  <div className="space-y-2.5 text-xs text-[#334155]">
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Legal Name:</span>
                      <span className="font-semibold text-[#0F172A]">{activeInspectorTx.party?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Party Category:</span>
                      <span className="font-semibold uppercase tracking-wider text-[10px] px-1.5 py-0.5 bg-white border border-[#E2E8F0] rounded">
                        {activeInspectorTx.party?.type}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Tax Identification:</span>
                      <span className="font-mono text-[#0F172A] font-semibold">{activeInspectorTx.party?.tax_id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Bank Account Masked Hash:</span>
                      <span className="font-mono text-[#0F172A] font-semibold tracking-wider text-[11px]" title={activeInspectorTx.party?.bank_account_hash}>
                        {activeInspectorTx.party?.bank_account_hash}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Onboard Date:</span>
                      <span>{activeInspectorTx.party ? new Date(activeInspectorTx.party.created_at).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                </div>

                {/* Counterparty History Context */}
                <div className="border border-[#E2E8F0] rounded-xl p-4 bg-white">
                  <h4 className="text-[11px] font-bold text-[#475569] uppercase tracking-wide border-b border-[#E2E8F0] pb-2 mb-3">
                    Counterparty Recent Activity Context
                  </h4>
                  {partyOtherRecentTransactions.length === 0 ? (
                    <p className="text-xs text-[#64748B] italic">No prior transaction history found for this party.</p>
                  ) : (
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {partyOtherRecentTransactions.map((tx) => {
                        const otherAlert = txAlertMap.get(tx.id);
                        return (
                          <div 
                            key={tx.id} 
                            onClick={() => setSelectedTxId(tx.id)}
                            className="p-2 rounded-lg bg-slate-50 border border-[#E2E8F0] hover:bg-slate-100/80 cursor-pointer transition-all flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="font-medium text-[#1E293B] flex items-center gap-1.5">
                                <span className="text-[10px] text-[#64748B]">{tx.transaction_date}</span>
                                <span className="px-1.5 py-0.5 bg-slate-200 text-[#475569] text-[9px] font-semibold rounded-sm">
                                  {tx.category}
                                </span>
                              </div>
                              <span className="text-[10px] text-[#64748B] block mt-0.5 font-mono truncate max-w-[200px]">
                                ID: {tx.id}
                              </span>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1">
                              <span className="font-mono font-bold text-[#0F172A]">
                                ${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                              </span>
                              {otherAlert && (
                                <span className="text-[9px] bg-red-100 text-red-800 font-extrabold px-1.5 rounded-sm">
                                  Flagged {otherAlert.score}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Raw JSON Payload (Very crucial for auditors to review ledger original source) */}
                <div className="flex-1 flex flex-col min-h-[180px]">
                  <div className="flex items-center justify-between bg-slate-100 px-4 py-2 border-t border-r border-l border-[#CBD5E1] rounded-t-lg">
                    <span className="text-[10px] font-bold text-[#475569] uppercase flex items-center gap-1.5">
                      <FileCode size={13} /> Original Raw Payload
                    </span>
                    <span className="text-[9px] font-mono text-[#64748B]">application/json</span>
                  </div>
                  <pre className="flex-1 bg-[#1E293B] text-slate-100 p-4 rounded-b-lg font-mono text-[10px] leading-normal overflow-auto whitespace-pre-wrap select-all border border-[#1E293B]">
                    {JSON.stringify(activeInspectorTx.raw_payload, null, 2)}
                  </pre>
                </div>

              </div>

              {/* Drawer Footer Actions */}
              <div className="bg-slate-50 border-t border-[#E2E8F0] px-6 py-4 flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
                {activeInspectorTx.alert ? (
                  <div className="flex flex-col gap-1.5 flex-1">
                    <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wide">
                      Update Verification Status
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleUpdateAlertStatus(activeInspectorTx.alert!.id, AlertStatus.Reviewing)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          activeInspectorTx.alert.status === AlertStatus.Reviewing
                            ? 'bg-amber-500 text-white border-amber-600 shadow-sm'
                            : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50/50'
                        }`}
                      >
                        Reviewing
                      </button>
                      <button
                        onClick={() => handleUpdateAlertStatus(activeInspectorTx.alert!.id, AlertStatus.Resolved)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          activeInspectorTx.alert.status === AlertStatus.Resolved
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                            : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50/50'
                        }`}
                      >
                        Resolved
                      </button>
                      <button
                        onClick={() => handleUpdateAlertStatus(activeInspectorTx.alert!.id, AlertStatus.FalsePositive)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                          activeInspectorTx.alert.status === AlertStatus.FalsePositive
                            ? 'bg-slate-600 text-white border-slate-700 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100/50'
                        }`}
                      >
                        False Positive
                      </button>
                    </div>
                  </div>
                ) : (
                  <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1 flex-1">
                    <CheckCircle size={14} /> Clear Ledger Record
                  </span>
                )}

                <button
                  onClick={() => setSelectedTxId(null)}
                  className="bg-white hover:bg-slate-100 text-[#334155] font-semibold text-xs px-4 py-2 rounded-lg border border-[#CBD5E1] transition-all shrink-0 h-10 flex items-center justify-center"
                >
                  Close Audit Details
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- PLATFORM FOOTER INFO --- */}
      <footer id="app-footer" className="mt-auto bg-white border-t border-[#E2E8F0] px-6 py-5 text-center text-xs text-[#64748B]">
        <p className="font-semibold text-[#334155]">EZ AUDIT Prototype Framework</p>
        <p className="mt-1">
          Designed for high-compliance corporate environments. In production, this framework hooks into accounting systems (ERP API gateways) and open banking ledger protocols to automate fraud scanning.
        </p>
      </footer>
    </div>
  );
}
