import React, { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Calculator, Check, ArrowRight, ArrowLeft, ScanLine, AlertTriangle, Sparkles, MapPin, Truck, RefreshCw, FileText, Camera, QrCode } from 'lucide-react';
import CameraScannerModal from './CameraScannerModal';

export default function CreateInvoiceModal({ 
  isOpen, 
  onClose, 
  initialType = 'Sales Invoices', 
  initialPartyId = null,
  editTxnId = null,
  onSuccess,
  currentUser,
  company
}) {
  const [txnType, setTxnType] = useState(initialType);
  const [parties, setParties] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedParty, setSelectedParty] = useState('');
  const [customPartyName, setCustomPartyName] = useState('');
  const [partyPhone, setPartyPhone] = useState('');
  const [partyGstin, setPartyGstin] = useState('');
  const [partyAddress, setPartyAddress] = useState('');
  const [partyCity, setPartyCity] = useState('SAMASTIPUR');
  const [partyState, setPartyState] = useState('Bihar');
  const [partyPincode, setPartyPincode] = useState('848101');
  const [showAddressDetails, setShowAddressDetails] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [txnNo, setTxnNo] = useState('');
  const [paymentType, setPaymentType] = useState('Credit');
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // E-Way Bill & Transport State (ई-वे बिल ऑप्शन)
  const generateEwayBillNo = () => {
    const part1 = Math.floor(1000 + Math.random() * 9000);
    const part2 = Math.floor(1000 + Math.random() * 9000);
    return `2410 ${part1} ${part2}`;
  };

  const [enableEwayBill, setEnableEwayBill] = useState(false);
  const [ewayBillNo, setEwayBillNo] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [transporterName, setTransporterName] = useState('');
  const [transporterId, setTransporterId] = useState('');
  const [transporterDocNo, setTransporterDocNo] = useState('');
  const [approxDistance, setApproxDistance] = useState('85');
  const [transportMode, setTransportMode] = useState('Road');
  const [supplyType, setSupplyType] = useState('Outward');
  const [subType, setSubType] = useState('Supply');

  // Staff, Salesman and Accountant Commission state
  const [staffList, setStaffList] = useState([]);
  const [selectedSalesmanId, setSelectedSalesmanId] = useState('');
  const [selectedAccountantId, setSelectedAccountantId] = useState('');

  // Barcode Scanner & Price Mode State
  const [barcodeQuery, setBarcodeQuery] = useState('');
  const [scanFeedback, setScanFeedback] = useState(null);
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [priceMode, setPriceMode] = useState('retail'); // 'retail' | 'wholesale'
  const [isNonGst, setIsNonGst] = useState(false);
  const barcodeInputRef = useRef(null);

  // Line items state
  const [items, setItems] = useState([
    {
      item_id: null,
      item_name: '',
      hsn_code: '',
      quantity: 1,
      unit: 'PCS',
      rate: 0,
      discount: 0,
      tax_rate: 18,
      tax_amount: 0,
      total: 0
    }
  ]);

  const [loadingEdit, setLoadingEdit] = useState(false);

  // Payment In / Out Dues Settlement State
  const [unpaidBills, setUnpaidBills] = useState([]);
  const [loadingDues, setLoadingDues] = useState(false);
  const [partyBalanceDue, setPartyBalanceDue] = useState(0);
  const [totalBillsDue, setTotalBillsDue] = useState(0);
  const [selectedBillAllocations, setSelectedBillAllocations] = useState({});

  const isPaymentMode = txnType === 'Payment In' || txnType === 'Payment Out';

  useEffect(() => {
    if (isOpen) {
      fetchParties();
      fetchItems();
      fetchStaff();
      setBarcodeQuery('');
      setScanFeedback(null);
      setUnpaidBills([]);
      setPartyBalanceDue(0);
      setTotalBillsDue(0);
      setSelectedBillAllocations({});

      if (editTxnId) {
        loadTransactionForEdit(editTxnId);
      } else {
        setTxnType(initialType);
        generateSuggestedTxnNo(initialType);
        setSelectedParty(initialPartyId ? String(initialPartyId) : '');
        setCustomPartyName('');
        setPartyPhone('');
        setPartyGstin('');
        setPartyAddress('');
        setPartyCity('SAMASTIPUR');
        setPartyState('Bihar');
        setPartyPincode('848101');
        setDate(new Date().toISOString().split('T')[0]);
        setPaymentType(initialType === 'Payment In' || initialType === 'Payment Out' ? 'Cash' : 'Credit');
        setPaidAmount(0);
        setNotes('');
        setIsNonGst(false);
        setEnableEwayBill(false);
        setEwayBillNo(generateEwayBillNo());
        setVehicleNo('');
        setTransporterName('');
        setTransporterId('');
        setTransporterDocNo('');
        setApproxDistance('85');
        setTransportMode('Road');
        setSupplyType('Outward');
        setSubType('Supply');
        setItems([
          {
            item_id: null,
            item_name: '',
            hsn_code: '',
            quantity: 1,
            unit: 'PCS',
            rate: 0,
            discount: 0,
            tax_rate: 18,
            tax_amount: 0,
            total: 0
          }
        ]);
      }

      // Auto-focus barcode scanner after modal opens (only for invoice/bill modes)
      setTimeout(() => {
        if (initialType !== 'Payment In' && initialType !== 'Payment Out' && barcodeInputRef.current) {
          barcodeInputRef.current.focus();
        }
      }, 150);
    }
  }, [isOpen, initialType, initialPartyId, editTxnId]);

  // Populate party details when opened with initialPartyId
  useEffect(() => {
    if (isOpen && !editTxnId && initialPartyId && parties.length > 0) {
      const party = parties.find(p => Number(p.id) === Number(initialPartyId));
      if (party) {
        setSelectedParty(String(party.id));
        setCustomPartyName(party.name);
        setPartyPhone(party.phone || '');
        setPartyGstin(party.gstin || '');
        setPartyAddress(party.address || '');
        setPartyCity(party.city || 'SAMASTIPUR');
        setPartyState(party.state || 'Bihar');
        setPartyPincode(party.pincode || '848101');
      }
    }
  }, [isOpen, editTxnId, initialPartyId, parties]);

  // Fetch party dues & unpaid bills whenever Payment In/Out + selectedParty changes
  useEffect(() => {
    if (!isOpen || !isPaymentMode || !selectedParty) {
      setUnpaidBills([]);
      setPartyBalanceDue(0);
      setTotalBillsDue(0);
      setSelectedBillAllocations({});
      return;
    }

    let cancelled = false;
    const fetchUnpaidBills = async () => {
      setLoadingDues(true);
      try {
        const res = await fetch(`/api/parties/${selectedParty}/unpaid-bills?type=${encodeURIComponent(txnType)}`);
        const data = await res.json();
        if (!cancelled && res.ok) {
          setUnpaidBills(Array.isArray(data.unpaid_bills) ? data.unpaid_bills : []);
          setPartyBalanceDue(parseFloat(data.party_balance_due) || 0);
          setTotalBillsDue(parseFloat(data.total_bills_due) || 0);
          setSelectedBillAllocations({});
        }
      } catch (err) {
        console.error('Failed to load unpaid bills', err);
      } finally {
        if (!cancelled) setLoadingDues(false);
      }
    };
    fetchUnpaidBills();
    return () => { cancelled = true; };
  }, [isOpen, isPaymentMode, selectedParty, txnType]);

  const loadTransactionForEdit = async (id) => {
    setLoadingEdit(true);
    try {
      const res = await fetch(`/api/transactions/${id}`);
      const txn = await res.json();
      if (txn && txn.id) {
        setTxnType(txn.type || initialType);
        setTxnNo(txn.txn_no || '');
        setDate(txn.date || new Date().toISOString().split('T')[0]);
        setSelectedParty(txn.party_id ? String(txn.party_id) : '');
        setCustomPartyName(txn.party_name || '');
        setPartyPhone(txn.party_phone || txn.party?.phone || '');
        setPartyGstin(txn.party_gstin || txn.party?.gstin || '');
        setPartyAddress(txn.party_address || txn.party?.address || '');
        setPartyCity(txn.party_city || txn.party?.city || 'SAMASTIPUR');
        setPartyState(txn.party_state || txn.party?.state || 'Bihar');
        setPartyPincode(txn.party_pincode || txn.party?.pincode || '848101');
        setPaymentType(txn.payment_type || 'Credit');
        setPaidAmount(txn.paid_amount ?? 0);
        setNotes(txn.notes || '');
        setIsNonGst(Boolean(txn.is_non_gst));
        setSelectedSalesmanId(txn.salesman_id ? String(txn.salesman_id) : (txn.staff_id ? String(txn.staff_id) : ''));
        setSelectedAccountantId(txn.accountant_id ? String(txn.accountant_id) : '');

        const hasEway = Boolean(txn.eway_bill_no);
        setEnableEwayBill(hasEway);
        setEwayBillNo(txn.eway_bill_no || generateEwayBillNo());
        setVehicleNo(txn.vehicle_no || '');
        setTransporterName(txn.transporter_name || '');
        setTransporterId(txn.transporter_id || '');
        setTransporterDocNo(txn.transporter_doc_no || '');
        setApproxDistance(txn.approx_distance !== undefined && txn.approx_distance !== null ? String(txn.approx_distance) : '85');
        setTransportMode(txn.transport_mode || 'Road');
        setSupplyType(txn.supply_type || 'Outward');
        setSubType(txn.sub_type || 'Supply');

        if (Array.isArray(txn.items) && txn.items.length > 0) {
          setItems(txn.items.map(it => ({
            item_id: it.item_id || null,
            item_name: it.item_name || '',
            hsn_code: it.hsn_code || '',
            quantity: parseFloat(it.quantity) || 1,
            unit: it.unit || 'PCS',
            rate: parseFloat(it.rate) || 0,
            discount: parseFloat(it.discount) || 0,
            tax_rate: parseFloat(it.tax_rate) || 0,
            tax_amount: parseFloat(it.tax_amount) || 0,
            total: parseFloat(it.total) || 0
          })));
        }
      }
    } catch (err) {
      console.error('Failed to load transaction for edit:', err);
      alert('Bill load karne me error aayi');
    } finally {
      setLoadingEdit(false);
    }
  };

  const generateSuggestedTxnNo = (type) => {
    let prefix = 'INV';
    if (type === 'Sales Invoices') prefix = 'A/SL';
    else if (type === 'Quotation / Estimate') prefix = 'EST';
    else if (type === 'Payment In') prefix = 'PAY';
    else if (type === 'Sales Return') prefix = 'SR';
    else if (type === 'Credit Note') prefix = 'CN';
    else if (type === 'Delivery Challan') prefix = 'DC';
    else if (type === 'Proforma Invoice') prefix = 'PI';
    else if (type === 'Purchase Invoices' || type === 'Purchase Bills') prefix = 'PUR';
    else if (type === 'Payment Out') prefix = 'PAY-OUT';
    else if (type === 'Purchase Return') prefix = 'PR';
    else if (type === 'Debit Note') prefix = 'DN';
    else if (type === 'Purchase Orders') prefix = 'PO';

    const rand = Math.floor(1000 + Math.random() * 9000);
    setTxnNo(`${prefix}-${rand}`);
  };

  const fetchParties = async () => {
    try {
      const res = await fetch('/api/parties');
      const data = await res.json();
      setParties(data);
    } catch (err) {
      console.error('Failed to fetch parties', err);
    }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      setInventoryItems(data);
    } catch (err) {
      console.error('Failed to fetch items', err);
    }
  };

  const fetchStaff = async () => {
    try {
      const res = await fetch('/api/staff');
      const data = await res.json();
      setStaffList(data);
      if (Array.isArray(data) && data.length > 0) {
        if (currentUser && !currentUser.is_admin && currentUser.id) {
          const isAccountant = (currentUser.role || '').toLowerCase().includes('accountant') || (currentUser.role || '').toLowerCase().includes('c.a.');
          if (isAccountant) {
            setSelectedAccountantId(String(currentUser.id));
            const firstSales = data.find(s => !(s.role || '').toLowerCase().includes('accountant')) || data[0];
            setSelectedSalesmanId(String(firstSales.id));
          } else {
            setSelectedSalesmanId(String(currentUser.id));
          }
        } else {
          setSelectedSalesmanId(prev => prev || String(data[0].id));
        }
      }
    } catch (err) {
      console.error('Failed to fetch staff', err);
    }
  };

  const handlePartyChange = (e) => {
    const partyId = e.target.value;
    setSelectedParty(partyId);
    if (partyId) {
      const party = parties.find(p => p.id === parseInt(partyId));
      if (party) {
        setCustomPartyName(party.name);
        setPartyPhone(party.phone || '');
        setPartyGstin(party.gstin || '');
        setPartyAddress(party.address || '');
        setPartyCity(party.city || 'SAMASTIPUR');
        setPartyState(party.state || 'Bihar');
        setPartyPincode(party.pincode || '848101');
      }
    } else {
      setCustomPartyName('');
      setPartyPhone('');
      setPartyGstin('');
      setPartyAddress('');
      setPartyCity('SAMASTIPUR');
      setPartyState('Bihar');
      setPartyPincode('848101');
    }
  };

  // Web Audio POS Beep synthesizer
  const playAudioFeedback = (isSuccess = true) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isSuccess) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch (e) {
      // Audio might be blocked until user interacts
    }
  };

  const resolveItemRate = (found, qty = 1, mode = priceMode) => {
    if (!found) return 0;
    if (txnType === 'Purchase Bills') return parseFloat(found.purchase_price) || 0;
    const wholesale = parseFloat(found.wholesale_price) || 0;
    const minQty = parseFloat(found.min_wholesale_qty) || 0;
    const sale = parseFloat(found.sale_price) || 0;
    if (wholesale > 0 && (mode === 'wholesale' || (minQty > 0 && parseFloat(qty) >= minQty))) {
      return wholesale;
    }
    return sale;
  };

  const handleTogglePriceMode = (newMode) => {
    setPriceMode(newMode);
    if (txnType === 'Purchase Bills') return;
    const updated = items.map((row) => {
      if (!row.item_id) return row;
      const found = inventoryItems.find((i) => i.id === row.item_id);
      if (!found) return row;
      const nextRate = resolveItemRate(found, row.quantity, newMode);
      const qty = parseFloat(row.quantity) || 0;
      const disc = parseFloat(row.discount) || 0;
      const taxRate = parseFloat(row.tax_rate) || 0;
      const baseAmount = Math.max(0, qty * nextRate - disc);
      const taxAmt = (baseAmount * taxRate) / 100;
      return {
        ...row,
        rate: nextRate,
        tax_amount: parseFloat(taxAmt.toFixed(2)),
        total: parseFloat((baseAmount + taxAmt).toFixed(2))
      };
    });
    setItems(updated);
  };

  // Barcode Scan Handler - Auto adds item or increments qty
  const handleBarcodeProcess = (rawCode) => {
    const code = (rawCode || '').trim();
    if (!code) return;

    // Search item by exact item_code / barcode or name or HSN
    const found = inventoryItems.find(i => 
      (i.item_code && i.item_code.toLowerCase() === code.toLowerCase()) ||
      (i.name && i.name.toLowerCase() === code.toLowerCase()) ||
      (i.hsn_code && i.hsn_code === code)
    );

    if (!found) {
      playAudioFeedback(false);
      setScanFeedback({ type: 'error', message: `Item nahi mila barcode "${code}" ke liye!` });
      setTimeout(() => setScanFeedback(null), 3500);
      return;
    }

    // Found item!
    playAudioFeedback(true);

    let updatedRows = [...items];
    const existingIdx = updatedRows.findIndex(it => it.item_id === found.id);

    if (existingIdx !== -1) {
      // Item already in invoice: Auto increment quantity!
      const currentQty = parseFloat(updatedRows[existingIdx].quantity) || 0;
      const newQty = currentQty + 1;
      updatedRows[existingIdx].quantity = newQty;
      updatedRows[existingIdx].rate = resolveItemRate(found, newQty);
      recalculateRow(updatedRows, existingIdx);
      setScanFeedback({ 
        type: 'success', 
        message: `✓ "${found.name}" ki Quantity badhakar ${newQty} kar di!` 
      });
    } else {
      // Not yet in invoice: place in empty row or append new row
      const rate = resolveItemRate(found, 1);
      const emptyIdx = updatedRows.findIndex(it => !it.item_id && !it.item_name);
      const newRow = {
        item_id: found.id,
        item_name: found.name,
        hsn_code: found.hsn_code || '',
        quantity: 1,
        unit: found.unit || 'PCS',
        rate: rate,
        discount: 0,
        tax_rate: isNonGst ? 0 : (found.tax_rate || 0),
        tax_amount: 0,
        total: 0
      };

      if (emptyIdx !== -1) {
        updatedRows[emptyIdx] = newRow;
        recalculateRow(updatedRows, emptyIdx);
      } else {
        updatedRows.push(newRow);
        recalculateRow(updatedRows, updatedRows.length - 1);
      }

      setScanFeedback({ 
        type: 'success', 
        message: `✓ Item Auto Add hua: "${found.name}" (Rate: ₹${rate})` 
      });
    }

    setBarcodeQuery('');
    setTimeout(() => setScanFeedback(null), 3000);
    if (barcodeInputRef.current) {
      barcodeInputRef.current.focus();
    }
  };

  const handleBarcodeKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleBarcodeProcess(barcodeQuery);
    }
  };

  const handleItemSelect = (index, itemId) => {
    const updated = [...items];
    if (itemId) {
      const found = inventoryItems.find(i => i.id === parseInt(itemId));
      if (found) {
        const qty = parseFloat(updated[index].quantity) || 1;
        const rate = resolveItemRate(found, qty);
        updated[index] = {
          ...updated[index],
          item_id: found.id,
          item_name: found.name,
          hsn_code: found.hsn_code || '',
          unit: found.unit || 'PCS',
          rate: rate,
          tax_rate: isNonGst ? 0 : (found.tax_rate || 0)
        };
      }
    } else {
      updated[index] = {
        ...updated[index],
        item_id: null,
        item_name: '',
        hsn_code: '',
        rate: 0
      };
    }
    recalculateRow(updated, index);
  };

  const handleRowChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    if (field === 'quantity' && updated[index].item_id && txnType !== 'Purchase Bills') {
      const found = inventoryItems.find(i => i.id === updated[index].item_id);
      if (found && found.wholesale_price > 0 && found.min_wholesale_qty > 0 && priceMode !== 'wholesale') {
        const qty = parseFloat(value) || 0;
        const currentRate = parseFloat(updated[index].rate) || 0;
        if (currentRate === (parseFloat(found.sale_price) || 0) || currentRate === (parseFloat(found.wholesale_price) || 0)) {
          updated[index].rate = qty >= parseFloat(found.min_wholesale_qty) ? found.wholesale_price : found.sale_price;
        }
      }
    }
    recalculateRow(updated, index);
  };

  const handleToggleGstMode = (nonGst) => {
    setIsNonGst(nonGst);
    const updated = items.map(row => {
      let nextTaxRate = 0;
      if (!nonGst) {
        if (row.item_id) {
          const inv = inventoryItems.find(i => i.id === row.item_id);
          nextTaxRate = inv ? (parseFloat(inv.tax_rate) || 0) : 18;
        } else {
          nextTaxRate = parseFloat(row.tax_rate) > 0 ? parseFloat(row.tax_rate) : 18;
        }
      }
      const qty = parseFloat(row.quantity) || 0;
      const rate = parseFloat(row.rate) || 0;
      const disc = parseFloat(row.discount) || 0;
      const baseAmount = Math.max(0, qty * rate - disc);
      const taxAmt = (baseAmount * nextTaxRate) / 100;
      return {
        ...row,
        tax_rate: nextTaxRate,
        tax_amount: parseFloat(taxAmt.toFixed(2)),
        total: parseFloat((baseAmount + taxAmt).toFixed(2))
      };
    });
    setItems(updated);
    if (nonGst) {
      setEnableEwayBill(false);
    }
  };

  const recalculateRow = (rows, index, forceNonGst = isNonGst) => {
    const row = rows[index];
    const qty = parseFloat(row.quantity) || 0;
    const rate = parseFloat(row.rate) || 0;
    const disc = parseFloat(row.discount) || 0;
    const taxRate = forceNonGst ? 0 : (parseFloat(row.tax_rate) || 0);

    const baseAmount = Math.max(0, qty * rate - disc);
    const taxAmt = (baseAmount * taxRate) / 100;
    const total = baseAmount + taxAmt;

    row.tax_rate = taxRate;
    row.tax_amount = parseFloat(taxAmt.toFixed(2));
    row.total = parseFloat(total.toFixed(2));
    setItems([...rows]);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      {
        item_id: null,
        item_name: '',
        hsn_code: '',
        quantity: 1,
        unit: 'PCS',
        rate: 0,
        discount: 0,
        tax_rate: isNonGst ? 0 : 18,
        tax_amount: 0,
        total: 0
      }
    ]);
  };

  const removeItemRow = (index) => {
    if (items.length === 1) return;
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  const toggleBillSelection = (bill) => {
    setSelectedBillAllocations(prev => {
      const next = { ...prev };
      if (next[bill.id] !== undefined) {
        delete next[bill.id];
      } else {
        next[bill.id] = parseFloat(bill.balance_due) || 0;
      }
      const sum = Object.values(next).reduce((s, v) => s + (parseFloat(v) || 0), 0);
      setPaidAmount(parseFloat(sum.toFixed(2)));
      return next;
    });
  };

  const updateBillAllocation = (bill, rawValue) => {
    const maxDue = parseFloat(bill.balance_due) || 0;
    const val = Math.max(0, Math.min(maxDue, parseFloat(rawValue) || 0));
    setSelectedBillAllocations(prev => {
      const next = { ...prev, [bill.id]: val };
      if (val <= 0) delete next[bill.id];
      const sum = Object.values(next).reduce((s, v) => s + (parseFloat(v) || 0), 0);
      setPaidAmount(parseFloat(sum.toFixed(2)));
      return next;
    });
  };

  const selectAllUnpaidBills = () => {
    if (unpaidBills.length === 0) {
      setPaidAmount(partyBalanceDue);
      return;
    }
    const next = {};
    let sum = 0;
    for (const bill of unpaidBills) {
      const due = parseFloat(bill.balance_due) || 0;
      if (due > 0) {
        next[bill.id] = due;
        sum += due;
      }
    }
    setSelectedBillAllocations(next);
    setPaidAmount(parseFloat(sum.toFixed(2)));
  };

  const clearBillSelection = () => {
    setSelectedBillAllocations({});
    setPaidAmount(0);
  };

  const autoAllocateAmount = (rawAmt) => {
    const targetAmt = Math.max(0, parseFloat(rawAmt) || 0);
    setPaidAmount(rawAmt);
    let remaining = targetAmt;
    const next = {};
    for (const bill of unpaidBills) {
      if (remaining <= 0) break;
      const due = parseFloat(bill.balance_due) || 0;
      if (due > 0) {
        const take = Math.min(due, remaining);
        next[bill.id] = parseFloat(take.toFixed(2));
        remaining = parseFloat((remaining - take).toFixed(2));
      }
    }
    setSelectedBillAllocations(next);
  };

  // Computations
  const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.quantity || 0) * parseFloat(item.rate || 0)), 0);
  const totalDiscount = items.reduce((sum, item) => sum + (parseFloat(item.discount || 0)), 0);
  const totalTax = items.reduce((sum, item) => sum + (parseFloat(item.tax_amount || 0)), 0);
  const grandTotal = isPaymentMode
    ? (parseFloat(paidAmount) || 0)
    : Math.round(subtotal - totalDiscount + totalTax);
  const effectiveDuesBase = partyBalanceDue > 0 ? partyBalanceDue : totalBillsDue;
  const balanceDue = isPaymentMode
    ? Math.max(0, effectiveDuesBase - (parseFloat(paidAmount) || 0))
    : Math.max(0, grandTotal - (parseFloat(paidAmount) || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalPartyName = customPartyName.trim();
    if (!finalPartyName) {
      alert('Kripya Party Name select karein ya enter karein!');
      return;
    }

    const numericPaidAmt = parseFloat(paidAmount) || 0;

    if (isPaymentMode) {
      if (numericPaidAmt <= 0) {
        alert('Kripya Received / Paid Amount (₹) enter karein ya upar pending bill select karein!');
        return;
      }
    } else if (items.length === 0 || !items[0].item_name) {
      alert('Kripya kam se kam ek item add karein!');
      return;
    }

    setIsSubmitting(true);
    try {
      const currentSalesman = staffList.find(s => s.id === parseInt(selectedSalesmanId));
      let currentAccountant = null;
      if (currentUser && !currentUser.is_admin && currentUser.id) {
        currentAccountant = currentUser;
      } else if (selectedAccountantId) {
        currentAccountant = staffList.find(s => s.id === parseInt(selectedAccountantId));
      }

      const settledBillsList = isPaymentMode
        ? Object.entries(selectedBillAllocations)
            .map(([id, amt]) => ({ transaction_id: Number(id), apply_amount: parseFloat(amt) || 0 }))
            .filter(entry => entry.apply_amount > 0)
        : [];

      const settledBillLabels = settledBillsList.map(entry => {
        const matched = unpaidBills.find(b => Number(b.id) === entry.transaction_id);
        return matched ? `${matched.txn_no} (₹${entry.apply_amount})` : `#${entry.transaction_id}`;
      });

      const paymentReceiptItems = isPaymentMode
        ? (settledBillsList.length > 0
            ? settledBillsList.map(entry => {
                const matched = unpaidBills.find(b => Number(b.id) === entry.transaction_id);
                return {
                  item_id: null,
                  item_name: matched ? `Dues Payment • Bill ${matched.txn_no}` : 'Dues Payment',
                  hsn_code: '-',
                  quantity: 1,
                  unit: 'NOS',
                  rate: entry.apply_amount,
                  discount: 0,
                  tax_rate: 0,
                  tax_amount: 0,
                  total: entry.apply_amount
                };
              })
            : [{
                item_id: null,
                item_name: 'On-Account Dues Payment Received',
                hsn_code: '-',
                quantity: 1,
                unit: 'NOS',
                rate: numericPaidAmt,
                discount: 0,
                tax_rate: 0,
                tax_amount: 0,
                total: numericPaidAmt
              }])
        : items;

      const finalNotes = isPaymentMode && !notes.trim() && settledBillLabels.length > 0
        ? `Payment against: ${settledBillLabels.join(', ')}`
        : notes;

      const payload = {
        txn_no: txnNo,
        type: txnType,
        date: date,
        party_id: selectedParty ? parseInt(selectedParty) : null,
        party_name: finalPartyName,
        party_phone: partyPhone,
        party_gstin: partyGstin,
        party_address: partyAddress,
        party_city: partyCity,
        party_state: partyState,
        party_pincode: partyPincode,
        // Salesman
        salesman_id: currentSalesman ? currentSalesman.id : null,
        salesman_code: currentSalesman ? currentSalesman.staff_code : null,
        salesman_name: currentSalesman ? currentSalesman.name : null,
        salesman_commission_rate: currentSalesman ? (parseFloat(currentSalesman.commission_rate) || 0) : 0,
        // Accountant / Biller
        accountant_id: currentAccountant ? currentAccountant.id : null,
        accountant_code: currentAccountant ? currentAccountant.staff_code : null,
        accountant_name: currentAccountant ? currentAccountant.name : null,
        accountant_commission_rate: currentAccountant ? (parseFloat(currentAccountant.commission_rate) || 0) : 0,
        // Legacy staff (points to Salesman)
        staff_id: currentSalesman ? currentSalesman.id : null,
        staff_code: currentSalesman ? currentSalesman.staff_code : null,
        staff_name: currentSalesman ? currentSalesman.name : null,
        staff_commission_rate: currentSalesman ? (parseFloat(currentSalesman.commission_rate) || 0) : 0,
        subtotal: isPaymentMode ? numericPaidAmt : subtotal,
        discount: isPaymentMode ? 0 : totalDiscount,
        tax_amount: (isPaymentMode || isNonGst) ? 0 : totalTax,
        amount: isPaymentMode ? numericPaidAmt : grandTotal,
        paid_amount: numericPaidAmt,
        payment_type: paymentType,
        notes: finalNotes,
        is_non_gst: (isPaymentMode || isNonGst) ? 1 : 0,
        settled_bills: settledBillsList,
        // E-Way Bill & Transport Details
        eway_bill_no: (!isPaymentMode && enableEwayBill) ? (ewayBillNo.replace(/\s+/g, '') ? ewayBillNo : generateEwayBillNo()) : null,
        eway_bill_date: (!isPaymentMode && enableEwayBill) ? `${date} 10:30 AM` : null,
        eway_valid_until: (!isPaymentMode && enableEwayBill) ? (() => {
          const d = new Date(date);
          const dist = parseFloat(approxDistance) || 50;
          const days = Math.max(1, Math.ceil(dist / 200));
          d.setDate(d.getDate() + days);
          return `${d.toISOString().split('T')[0]} 11:59 PM`;
        })() : null,
        vehicle_no: vehicleNo || '',
        transporter_name: transporterName || '',
        transporter_id: transporterId || '',
        transporter_doc_no: transporterDocNo || '',
        transport_mode: transportMode || 'Road',
        approx_distance: parseFloat(approxDistance) || 0,
        company_id: company?.id,
        supply_type: supplyType || 'Outward',
        sub_type: subType || 'Supply',
        items: paymentReceiptItems
      };

      const endpoint = editTxnId ? `/api/transactions/${editTxnId}` : '/api/transactions';
      const method = editTxnId ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setIsSubmitting(false);
        onClose();
        if (onSuccess) onSuccess(data.id);
      } else {
        alert(data.error || 'Invoice save karne mein error aayi');
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      alert('Server error while saving transaction');
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#f8fafc] flex flex-col h-screen w-screen overflow-hidden animate-in fade-in duration-150">
      
      {/* Full-Page Workstation Header matching MyBillBook */}
      <div className="px-6 py-3.5 bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-3 shrink-0 shadow-md border-b border-slate-800">
        <div className="flex items-center space-x-3 overflow-x-auto">
          {/* Back Button */}
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition flex items-center space-x-1.5 shrink-0"
            title="Back to Dashboard (वापस जाएं)"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-xs font-bold hidden sm:inline">Back</span>
          </button>

          <div className="h-5 w-px bg-slate-700 hidden sm:block shrink-0"></div>

          <span className="text-sm font-black uppercase tracking-wider text-blue-400 shrink-0">
            {editTxnId ? `Update Bill • ${txnNo}` : txnType}
          </span>

          {/* Transaction Type Tabs */}
          <div className="flex flex-wrap gap-1 bg-slate-800/90 p-0.5 rounded-lg text-xs font-semibold shrink-0">
            {(['Purchase Invoices', 'Purchase Bills', 'Payment Out', 'Purchase Return', 'Debit Note', 'Purchase Orders'].includes(txnType)
              ? [
                  'Purchase Invoices',
                  'Payment Out',
                  'Purchase Return',
                  'Debit Note',
                  'Purchase Orders'
                ]
              : [
                  'Sales Invoices', 
                  'Quotation / Estimate', 
                  'Payment In', 
                  'Sales Return', 
                  'Credit Note', 
                  'Delivery Challan', 
                  'Proforma Invoice'
                ]
            ).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTxnType(t);
                  generateSuggestedTxnNo(t);
                  if (!editTxnId) {
                    if (t === 'Payment In' || t === 'Payment Out') {
                      if (paymentType === 'Credit') setPaymentType('Cash');
                    } else if (paymentType === 'Cash' && paidAmount === 0) {
                      setPaymentType('Credit');
                    }
                  }
                }}
                className={`px-2.5 py-1 rounded-md transition text-[11px] ${
                  txnType === t || (t === 'Purchase Invoices' && txnType === 'Purchase Bills') 
                    ? 'bg-indigo-600 text-white shadow-xs font-bold' 
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-bold rounded-lg transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition shadow-sm flex items-center space-x-1.5 disabled:opacity-50"
          >
            <Check className="w-4 h-4 stroke-[2.5]" />
            <span>{isSubmitting ? 'Saving...' : (isPaymentMode ? 'Save Payment Receipt' : 'Save & Generate Invoice')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Full Page Form Body */}
      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 max-w-7xl mx-auto w-full space-y-6">
          
          {/* Party, Date and MyBillBook Billing Address Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Party / Customer Name *
                </label>
                <select
                  value={selectedParty}
                  onChange={handlePartyChange}
                  className="w-full text-xs font-medium border border-slate-300 rounded-lg p-2.5 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="">-- Select Existing Party or Enter Below --</option>
                  {parties.map(p => {
                    const bal = parseFloat(p.current_balance) || 0;
                    const balLabel = bal > 0
                      ? ` • Receivable: ₹${bal.toLocaleString('en-IN')}`
                      : bal < 0
                        ? ` • Payable: ₹${Math.abs(bal).toLocaleString('en-IN')}`
                        : '';
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} {p.phone ? `(${p.phone})` : ''}{balLabel}
                      </option>
                    );
                  })}
                </select>

                {!selectedParty && (
                  <input
                    type="text"
                    placeholder="Or enter new party name..."
                    value={customPartyName}
                    onChange={(e) => setCustomPartyName(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-300 rounded-lg p-2 mt-2 bg-white focus:ring-2 focus:ring-blue-500"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone & GSTIN
                </label>
                <input
                  type="text"
                  placeholder="Phone number"
                  value={partyPhone}
                  onChange={(e) => setPartyPhone(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 bg-white mb-2"
                />
                <input
                  type="text"
                  placeholder="GSTIN (Optional)"
                  value={partyGstin}
                  onChange={(e) => setPartyGstin(e.target.value)}
                  className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white uppercase font-mono"
                />
              </div>

              <div>
                <div className="mb-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Invoice / Txn Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Invoice / Bill No.
                  </label>
                  <input
                    type="text"
                    value={txnNo}
                    onChange={(e) => setTxnNo(e.target.value)}
                    className="w-full text-xs font-mono font-bold text-blue-600 border border-slate-300 rounded-lg p-2 bg-white"
                    required
                  />
                </div>

                {/* 1. SALESMAN SELECTION (Always available for billing) */}
                <div className="mt-2.5 p-2 bg-blue-50/80 border border-blue-300 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-blue-950 flex items-center space-x-1">
                      <span>👤 Salesman / Sales Person (सेल्समैन का नाम) *</span>
                    </label>
                    {selectedSalesmanId && (
                      <span className="text-[10px] font-extrabold bg-blue-200 text-blue-900 px-2 py-0.5 rounded-full">
                        {staffList.find(s => s.id === parseInt(selectedSalesmanId))?.commission_rate || 0}% Comm.
                      </span>
                    )}
                  </div>
                  <select
                    value={selectedSalesmanId}
                    onChange={(e) => setSelectedSalesmanId(e.target.value)}
                    className="w-full text-xs font-bold border border-blue-400 rounded-md p-2 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 shadow-2xs"
                    required
                  >
                    <option value="">-- Select Salesman (सेल्समैन चुनें) --</option>
                    {staffList.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.staff_code} • {s.role}) — {s.commission_rate}% Comm.
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. BILLED BY / ACCOUNTANT */}
                {currentUser && !currentUser.is_admin && currentUser.id ? (
                  <div className="mt-2 p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[11px] font-bold text-emerald-900">
                        📝 Billed By (बिल बनाने वाला):
                      </span>
                      <span className="text-[10px] font-semibold bg-emerald-200 text-emerald-900 px-1.5 py-0.2 rounded-full">
                        {currentUser.role}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-950 bg-white p-1.5 rounded border border-emerald-200">
                      <span>{currentUser.name} ({currentUser.staff_code})</span>
                      <span className="text-emerald-700 font-extrabold">{currentUser.commission_rate}% Comm.</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-slate-700">
                        📝 Billed By / Operator:
                      </span>
                    </div>
                    <select
                      value={selectedAccountantId}
                      onChange={(e) => setSelectedAccountantId(e.target.value)}
                      className="w-full text-xs font-medium border border-slate-300 rounded p-1.5 bg-white text-slate-800"
                    >
                      <option value="">Store Admin (ADM-001)</option>
                      {staffList.map(s => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.staff_code} • {s.role})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* MyBillBook Style Billing Address Row matching screenshot 1 */}
            <div className="pt-3 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-800">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  <span>Customer Billing Address</span>
                  <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded font-semibold">myBillBook Style</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddressDetails(!showAddressDetails)}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                >
                  {showAddressDetails ? 'Hide Address Fields ▲' : '+ Show / Edit Address Fields ▼'}
                </button>
              </div>

              {showAddressDetails && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-slate-200 animate-in fade-in duration-150">
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Billing Address (Street / Area / Landmark)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Near Kashipur Chowk, Samastipur"
                      value={partyAddress}
                      onChange={(e) => setPartyAddress(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SAMASTIPUR"
                      value={partyCity}
                      onChange={(e) => setPartyCity(e.target.value)}
                      className="w-full text-xs border border-slate-300 rounded-lg p-2 uppercase focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        State
                      </label>
                      <select
                        value={partyState}
                        onChange={(e) => setPartyState(e.target.value)}
                        className="w-full text-xs border border-slate-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                      >
                        <option value="Bihar">Bihar</option>
                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                        <option value="Jharkhand">Jharkhand</option>
                        <option value="West Bengal">West Bengal</option>
                        <option value="Delhi">Delhi</option>
                        <option value="Maharashtra">Maharashtra</option>
                        <option value="Gujarat">Gujarat</option>
                        <option value="Rajasthan">Rajasthan</option>
                        <option value="Punjab">Punjab</option>
                        <option value="Haryana">Haryana</option>
                        <option value="Madhya Pradesh">Madhya Pradesh</option>
                        <option value="Odisha">Odisha</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                        Pincode
                      </label>
                      <input
                        type="text"
                        placeholder="848101"
                        maxLength={6}
                        value={partyPincode}
                        onChange={(e) => setPartyPincode(e.target.value)}
                        className="w-full text-xs font-mono border border-slate-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* E-Way Bill & Transport Section (Hidden in Payment In / Payment Out mode) */}
          {!isPaymentMode && (
          <div className={`p-4 rounded-xl border transition-all ${
            enableEwayBill 
              ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-100 shadow-xs' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="flex items-center space-x-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={enableEwayBill}
                  onChange={(e) => setEnableEwayBill(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                />
                <div className="flex items-center space-x-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${enableEwayBill ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                    <Truck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-slate-900">
                        ⚡ Generate E-Way Bill with this Bill (साथ में ई-वे बिल बनाएं)
                      </span>
                      {grandTotal >= 50000 && (
                        <span className="text-[10px] font-extrabold bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.2 rounded-full animate-pulse">
                          GST: ₹50,000+ Required
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Auto-creates Part A & Part B for transport checkposts and includes printable E-Way copy.
                    </p>
                  </div>
                </div>
              </label>

              {!enableEwayBill && grandTotal >= 50000 && (
                <button
                  type="button"
                  onClick={() => setEnableEwayBill(true)}
                  className="text-xs font-bold text-emerald-700 bg-white border border-emerald-300 hover:bg-emerald-50 px-3 py-1 rounded-lg transition shrink-0"
                >
                  + Turn On E-Way Bill
                </button>
              )}
            </div>

            {enableEwayBill && (
              <div className="mt-4 pt-3.5 border-t border-emerald-200 space-y-3 animate-in fade-in duration-150">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-slate-800">
                        E-Way Bill No. (12 Digit) *
                      </label>
                      <button
                        type="button"
                        onClick={() => setEwayBillNo(generateEwayBillNo())}
                        title="Re-generate number"
                        className="text-[10px] text-emerald-700 hover:text-emerald-900 flex items-center space-x-0.5"
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span>Regen</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={ewayBillNo}
                      onChange={(e) => setEwayBillNo(e.target.value)}
                      placeholder="e.g. 2410 8923 7192"
                      className="w-full text-xs font-mono font-bold text-emerald-950 border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                      required={enableEwayBill}
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Vehicle No. (गाड़ी नंबर) *
                    </label>
                    <input
                      type="text"
                      value={vehicleNo}
                      onChange={(e) => setVehicleNo(e.target.value.toUpperCase())}
                      placeholder="e.g. BR-06-GB-4592"
                      className="w-full text-xs font-mono font-bold uppercase border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Approx Distance (दूरी KM)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        value={approxDistance}
                        onChange={(e) => setApproxDistance(e.target.value)}
                        placeholder="85"
                        className="w-full text-xs font-bold border border-emerald-300 rounded-lg p-2 bg-white pr-9 focus:ring-2 focus:ring-emerald-500"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 font-bold">
                        KM
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Transport Mode
                    </label>
                    <select
                      value={transportMode}
                      onChange={(e) => setTransportMode(e.target.value)}
                      className="w-full text-xs font-medium border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Road">1. Road (सड़क मार्ग)</option>
                      <option value="Rail">2. Rail (रेल)</option>
                      <option value="Air">3. Air (हवाई)</option>
                      <option value="Ship">4. Ship (जल मार्ग)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Transporter Name / Company
                    </label>
                    <input
                      type="text"
                      value={transporterName}
                      onChange={(e) => setTransporterName(e.target.value)}
                      placeholder="e.g. VRL Logistics / SafeXpress / Self"
                      className="w-full text-xs border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Transporter ID / GSTIN
                    </label>
                    <input
                      type="text"
                      value={transporterId}
                      onChange={(e) => setTransporterId(e.target.value.toUpperCase())}
                      placeholder="e.g. 10AAACB1234A1Z1"
                      className="w-full text-xs font-mono uppercase border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Transporter Doc / LR / RR No.
                    </label>
                    <input
                      type="text"
                      value={transporterDocNo}
                      onChange={(e) => setTransporterDocNo(e.target.value)}
                      placeholder="e.g. LR-88214"
                      className="w-full text-xs font-mono border border-emerald-300 rounded-lg p-2 bg-white focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-emerald-800 bg-emerald-100/70 p-2 rounded-lg flex items-center justify-between font-medium">
                  <span>✓ Official E-Way Bill copy will be auto-generated with Government format (Part A & Part B).</span>
                  <span className="font-bold">Validity: ~1 Day per 200 KM</span>
                </div>
              </div>
            )}
          </div>
          )}

          {isPaymentMode ? (
            /* DUES & UNPAID BILLS SETTLEMENT SECTION (for Payment In / Payment Out) */
            <div className="border border-emerald-200 rounded-xl overflow-hidden shadow-2xs bg-white">
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 border-b border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                    <span>💰 {txnType === 'Payment Out' ? 'Vendor Payable Dues & Pending Purchase Bills' : 'Customer Dues & Pending Bills (बकाया बिल चुनें)'}</span>
                  </h3>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {selectedParty
                      ? 'Jitne bills ka payment mila hai unhe tick karein ya neeche direct amount daal kar Auto-Allocate karein.'
                      : 'Upar se Party / Customer select karte hi unke sabhi pending dues aur bills yahan dikh jaayenge.'}
                  </p>
                </div>

                {selectedParty && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <div className="bg-white border border-red-200 px-3 py-1.5 rounded-lg text-right shadow-2xs">
                      <span className="text-[10px] font-bold uppercase text-slate-500 block">Total Party Dues</span>
                      <span className="text-sm font-black text-red-600 font-mono">
                        ₹{effectiveDuesBase.toLocaleString('en-IN')}
                      </span>
                    </div>
                    {unpaidBills.length > 0 && (
                      <div className="bg-white border border-amber-200 px-3 py-1.5 rounded-lg text-right shadow-2xs">
                        <span className="text-[10px] font-bold uppercase text-slate-500 block">Pending Bills ({unpaidBills.length})</span>
                        <span className="text-sm font-black text-amber-700 font-mono">
                          ₹{totalBillsDue.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={selectAllUnpaidBills}
                      disabled={effectiveDuesBase <= 0 && unpaidBills.length === 0}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition shadow-2xs cursor-pointer"
                    >
                      ✓ Select Full Dues
                    </button>
                    <button
                      type="button"
                      onClick={clearBillSelection}
                      className="px-2.5 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {!selectedParty ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Kripya upar <span className="font-bold text-slate-800">Party / Customer Name</span> select karein taaki unke pending dues load ho sakein.
                </div>
              ) : loadingDues ? (
                <div className="p-8 text-center text-xs text-slate-500 font-semibold">
                  Customer ke pending dues load ho rahe hain...
                </div>
              ) : unpaidBills.length === 0 ? (
                <div className="p-6 text-center space-y-2 bg-slate-50/50">
                  <p className="text-xs font-bold text-slate-700">
                    {partyBalanceDue > 0
                      ? `Is party par ₹${partyBalanceDue.toLocaleString('en-IN')} ka Opening / Account Dues baaki hai (koi pending bill item nahi mila).`
                      : 'Is party ka koi pending/unpaid bill nahi hai.'}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Aap seedha neeche <span className="font-bold text-emerald-700">Amount Received / Paid (₹)</span> box me received amount daal kar receipt save kar sakte hain.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200 text-[11px]">
                      <tr>
                        <th className="py-2.5 px-3 w-10 text-center">
                          <input
                            type="checkbox"
                            checked={unpaidBills.length > 0 && unpaidBills.every(b => (selectedBillAllocations[b.id] || 0) > 0)}
                            onChange={(e) => e.target.checked ? selectAllUnpaidBills() : clearBillSelection()}
                            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                          />
                        </th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Bill Number</th>
                        <th className="py-2.5 px-3 text-right">Bill Total</th>
                        <th className="py-2.5 px-3 text-right">Already Paid</th>
                        <th className="py-2.5 px-3 text-right">Balance Due</th>
                        <th className="py-2.5 px-3 text-center">Status</th>
                        <th className="py-2.5 px-3 text-right w-40">Pay / Adjust (₹)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {unpaidBills.map((bill) => {
                        const allocVal = selectedBillAllocations[bill.id];
                        const isChecked = allocVal !== undefined && allocVal > 0;
                        return (
                          <tr
                            key={bill.id}
                            onClick={() => toggleBillSelection(bill)}
                            className={`transition cursor-pointer ${
                              isChecked ? 'bg-emerald-50/70 hover:bg-emerald-50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleBillSelection(bill)}
                                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-600">{bill.date}</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-slate-900">{bill.txn_no}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-slate-700">₹{bill.amount.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-3 text-right font-mono text-emerald-700">₹{bill.paid_amount.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-black text-red-600">₹{bill.balance_due.toLocaleString('en-IN')}</td>
                            <td className="py-2.5 px-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                bill.status === 'Partial' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-700'
                              }`}>
                                {bill.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="number"
                                min="0"
                                max={bill.balance_due}
                                step="any"
                                value={allocVal !== undefined ? allocVal : ''}
                                placeholder="0"
                                onChange={(e) => updateBillAllocation(bill, e.target.value)}
                                className="w-28 border border-slate-300 rounded-lg px-2 py-1 text-right font-mono font-bold text-emerald-700 bg-white focus:ring-2 focus:ring-emerald-500"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
          /* Items & Barcode Scanner Section */
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            
            {/* Dedicated Barcode Scanner Bar (myBillBook style auto item detection) */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50/50 p-3.5 border-b border-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex-1 flex items-center space-x-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-blue-600">
                    <ScanLine className="w-4 h-4 animate-pulse stroke-[2.5]" />
                  </div>
                  <input
                    ref={barcodeInputRef}
                    type="text"
                    placeholder="📷 Scan Barcode or Enter Code (e.g. 706421053767) - Enter dabate hi Auto Add hoga!"
                    value={barcodeQuery}
                    onChange={(e) => setBarcodeQuery(e.target.value)}
                    onKeyDown={handleBarcodeKeyDown}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-mono font-bold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 shadow-2xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleBarcodeProcess(barcodeQuery)}
                  className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1 shadow-2xs whitespace-nowrap"
                >
                  <span>+ Auto Add Item</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCameraScannerOpen(true)}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-2xs whitespace-nowrap cursor-pointer"
                  title="Scan QR Code / Barcode using Camera"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera QR/Scan</span>
                </button>
              </div>

              <div className="flex items-center flex-wrap gap-2">
                {/* 1-Click GST / Without GST Switch */}
                <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg p-0.5 text-[11px] font-bold shadow-2xs">
                  <button
                    type="button"
                    onClick={() => handleToggleGstMode(false)}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                      !isNonGst
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    With GST
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleGstMode(true)}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                      isNonGst
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Without GST
                  </button>
                </div>

                {txnType !== 'Purchase Bills' && (
                  <div className="inline-flex items-center bg-white border border-slate-300 rounded-lg p-0.5 text-[11px] font-bold shadow-2xs">
                    <button
                      type="button"
                      onClick={() => handleTogglePriceMode('retail')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        priceMode === 'retail'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Retail
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePriceMode('wholesale')}
                      className={`px-2.5 py-1 rounded-md transition cursor-pointer ${
                        priceMode === 'wholesale'
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Wholesale
                    </button>
                  </div>
                )}
                {scanFeedback && (
                  <div className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 animate-in fade-in duration-150 ${
                    scanFeedback.type === 'success' 
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs' 
                      : 'bg-red-100 text-red-800 border border-red-300 shadow-2xs'
                  }`}>
                    {scanFeedback.type === 'success' ? (
                      <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-600 stroke-[2.5]" />
                    )}
                    <span>{scanFeedback.message}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={addItemRow}
                  className="inline-flex items-center space-x-1 text-xs font-bold bg-white text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg hover:bg-slate-50 transition shadow-2xs whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>+ Manual Row</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-2.5 w-6">#</th>
                    <th className="p-2.5 min-w-[200px]">Item Description / Barcode</th>
                    <th className="p-2.5 w-20">HSN</th>
                    <th className="p-2.5 w-16">Qty</th>
                    <th className="p-2.5 w-20">Unit</th>
                    <th className="p-2.5 w-24">Rate (₹)</th>
                    <th className="p-2.5 w-20">Disc (₹)</th>
                    {!isNonGst && <th className="p-2.5 w-20">GST %</th>}
                    <th className="p-2.5 w-24 text-right">Amount (₹)</th>
                    <th className="p-2.5 w-10 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-2.5 text-slate-400 font-mono text-center">{idx + 1}</td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          placeholder="Search / enter item or barcode..."
                          list={`items-list-${idx}`}
                          value={row.item_name}
                          onChange={(e) => {
                            const val = e.target.value;
                            const matched = inventoryItems.find(i => 
                              i.name.toLowerCase() === val.toLowerCase() ||
                              (i.item_code && i.item_code.toLowerCase() === val.toLowerCase())
                            );
                            if (matched) {
                              handleItemSelect(idx, matched.id);
                            } else {
                              handleRowChange(idx, 'item_name', val);
                            }
                          }}
                          className="w-full border border-slate-200 rounded p-1.5 font-medium focus:ring-1 focus:ring-blue-500"
                          required
                        />
                        <datalist id={`items-list-${idx}`}>
                          {inventoryItems.map(inv => (
                            <option key={inv.id} value={inv.name}>
                              {inv.item_code ? `[${inv.item_code}] ` : ''}₹{inv.sale_price} (Stock: {inv.stock_qty})
                            </option>
                          ))}
                        </datalist>
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={row.hsn_code}
                          placeholder="HSN"
                          onChange={(e) => handleRowChange(idx, 'hsn_code', e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 font-mono text-[11px]"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          step="any"
                          min="0.01"
                          value={row.quantity}
                          onChange={(e) => handleRowChange(idx, 'quantity', e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 font-bold"
                          required
                        />
                      </td>
                      <td className="p-2.5">
                        <select
                          value={row.unit}
                          onChange={(e) => handleRowChange(idx, 'unit', e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 text-[11px]"
                        >
                          <option value="PCS">PCS</option>
                          <option value="BAG">BAG</option>
                          <option value="KG">KG</option>
                          <option value="BOX">BOX</option>
                          <option value="ROLL">ROLL</option>
                          <option value="LTR">LTR</option>
                        </select>
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          step="any"
                          value={row.rate}
                          onChange={(e) => handleRowChange(idx, 'rate', e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 font-semibold text-right"
                          required
                        />
                        {txnType !== 'Purchase Bills' && row.item_id && (() => {
                          const inv = inventoryItems.find(i => i.id === row.item_id);
                          if (!inv || !(inv.wholesale_price > 0)) return null;
                          const isW = parseFloat(row.rate) === parseFloat(inv.wholesale_price);
                          return (
                            <button
                              type="button"
                              onClick={() => handleRowChange(idx, 'rate', isW ? inv.sale_price : inv.wholesale_price)}
                              className={`mt-1 w-full text-[10px] font-bold px-1.5 py-0.5 rounded border transition cursor-pointer ${
                                isW
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700'
                              }`}
                              title="Click to switch between Retail and Wholesale rate"
                            >
                              {isW ? `Wholesale (Retail: ₹${inv.sale_price})` : `Use Wholesale: ₹${inv.wholesale_price}`}
                            </button>
                          );
                        })()}
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          step="any"
                          value={row.discount}
                          onChange={(e) => handleRowChange(idx, 'discount', e.target.value)}
                          className="w-full border border-slate-200 rounded p-1.5 text-right"
                        />
                      </td>
                      {!isNonGst && (
                        <td className="p-2.5">
                          <select
                            value={row.tax_rate}
                            onChange={(e) => handleRowChange(idx, 'tax_rate', e.target.value)}
                            className="w-full border border-slate-200 rounded p-1.5 font-semibold text-[11px]"
                          >
                            <option value="0">0%</option>
                            <option value="5">5%</option>
                            <option value="12">12%</option>
                            <option value="18">18%</option>
                            <option value="28">28%</option>
                          </select>
                        </td>
                      )}
                      <td className="p-2.5 text-right font-bold text-slate-900">
                        ₹{row.total.toLocaleString('en-IN')}
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="text-slate-400 hover:text-red-500 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          )}

          {/* Payment & Summary Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Notes & Payment mode */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Mode
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['Cash', 'Bank', 'Online', 'Credit'].map(mode => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentType(mode)}
                      className={`py-2 px-2 text-xs font-bold rounded-lg border transition ${
                        paymentType === mode 
                          ? 'bg-blue-50 border-blue-600 text-blue-700' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Terms / Notes
                </label>
                <textarea
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add payment notes or special terms..."
                  className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>
            </div>

            {/* Calculations Box */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5 text-xs">
              {isPaymentMode ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>Party Total Pending Dues:</span>
                    <span className="font-bold text-red-600 font-mono">₹{effectiveDuesBase.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Selected Bills Settled:</span>
                    <span className="font-bold text-slate-900">
                      {Object.values(selectedBillAllocations).filter(v => (parseFloat(v) || 0) > 0).length} Bill(s)
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>{isNonGst ? 'Subtotal (Without GST):' : 'Subtotal (Excl. Tax):'}</span>
                    <span className="font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Discount:</span>
                    <span className="font-semibold text-red-500">- ₹{totalDiscount.toLocaleString('en-IN')}</span>
                  </div>
                  {!isNonGst && (
                    <div className="flex justify-between text-slate-600">
                      <span>Total GST Tax:</span>
                      <span className="font-semibold text-blue-600">+ ₹{totalTax.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                </>
              )}

              {selectedSalesmanId && staffList.find(s => s.id === parseInt(selectedSalesmanId)) && (
                <div className="flex justify-between text-blue-800 bg-blue-50 px-2 py-1 rounded text-[11px] font-semibold border border-blue-200">
                  <span>Salesman Comm. ({staffList.find(s => s.id === parseInt(selectedSalesmanId))?.name} • {staffList.find(s => s.id === parseInt(selectedSalesmanId))?.commission_rate}%):</span>
                  <span>₹{Math.round((grandTotal * (parseFloat(staffList.find(s => s.id === parseInt(selectedSalesmanId))?.commission_rate || 0))) / 100).toLocaleString('en-IN')}</span>
                </div>
              )}

              {((currentUser && !currentUser.is_admin && currentUser.role?.toLowerCase().includes('accountant')) || selectedAccountantId) && (
                <div className="flex justify-between text-emerald-800 bg-emerald-50 px-2 py-1 rounded text-[11px] font-semibold border border-emerald-200">
                  <span>Accountant Comm. ({currentUser?.name || staffList.find(s => s.id === parseInt(selectedAccountantId))?.name} • {currentUser?.commission_rate || staffList.find(s => s.id === parseInt(selectedAccountantId))?.commission_rate || 0}%):</span>
                  <span>₹{Math.round((grandTotal * (parseFloat(currentUser?.commission_rate || staffList.find(s => s.id === parseInt(selectedAccountantId))?.commission_rate || 0))) / 100).toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between items-center text-sm font-extrabold text-slate-900">
                <span>{isPaymentMode ? (txnType === 'Payment Out' ? 'Total Payment Paid:' : 'Total Payment Received:') : 'Grand Total:'}</span>
                <span className="text-lg text-blue-700">₹{grandTotal.toLocaleString('en-IN')}</span>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-0.5">
                    {isPaymentMode ? (txnType === 'Payment Out' ? 'Paid Amount (₹) *' : 'Received Amount (₹) *') : 'Amount Received / Paid (₹)'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={paidAmount}
                    onChange={(e) => isPaymentMode ? autoAllocateAmount(e.target.value) : setPaidAmount(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-1.5 font-bold text-right text-emerald-600"
                  />
                </div>
                <div className="text-right">
                  <span className="block text-[11px] font-bold text-slate-500">
                    {isPaymentMode ? 'Remaining Dues After Payment' : 'Balance Due'}
                  </span>
                  <span className="text-base font-extrabold text-red-600">
                    ₹{balanceDue.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Modal Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || loadingEdit}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md hover:shadow-lg transition flex items-center space-x-2"
            >
              <span>
                {loadingEdit
                  ? 'Loading Bill...'
                  : isSubmitting
                    ? (editTxnId ? 'Updating...' : 'Saving...')
                    : (editTxnId ? 'Update & Save Bill' : (isPaymentMode ? 'Save Payment Receipt' : 'Save & Generate Invoice'))}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <CameraScannerModal
          isOpen={isCameraScannerOpen}
          onClose={() => setIsCameraScannerOpen(false)}
          title="Scan Item QR / Barcode"
          continuous={true}
          onScan={(code) => handleBarcodeProcess(code)}
        />
    </div>
  );
}
