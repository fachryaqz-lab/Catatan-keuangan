import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  PieChart,
  Repeat,
  Target,
  Activity,
  FlaskConical,
  Plus,
  Search,
  Download,
  Upload,
  Eye,
  EyeOff,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  CreditCard,
  Banknote,
  Landmark,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  X,
  RotateCcw,
  Smartphone,
  Monitor,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Utensils,
  Car,
  Zap,
  Film,
  ShoppingBag,
  Heart,
  GraduationCap,
  MoreHorizontal,
  Briefcase,
  Laptop,
  Gift,
  RefreshCw,
  Check,
  Clock,
  Award,
  Flame,
  Calculator,
  Calendar,
  Sliders,
  BarChart2,
  FileText,
  Database,
  Lock,
  Play,
  Layers,
} from 'lucide-react';

/* ============================================================================
 * 1. CENTRALIZED CONFIGURATION, SCHEMA VERSIONING & CALIBRATION
 * ============================================================================ */

const SCHEMA_VERSION = 2;
const STORAGE_KEY = 'monexa_os_v2_state';
const LEGACY_V1_STORAGE_KEY = 'monexa_os_state_v1';
const SAFE_MAX_AMOUNT = 1e15; // Batas aman numerik (Rp 1 Kuadriliun)

const MONEXA_CONFIG = {
  appName: 'MONEXA V2',
  appSubtitle: 'Institutional-Grade Personal Finance & Cashflow OS',
  schemaVersion: SCHEMA_VERSION,
  storageKey: STORAGE_KEY,
  locale: 'id-ID',
  currency: 'IDR',
  // Preset distribusi anggaran fleksibel (semua berjumlah 100%)
  budgetPresets: {
    classic: { id: 'classic', label: '50/30/20 Klasik', needs: 50, wants: 30, savings: 20 },
    starter: { id: 'starter', label: '70/20/10 Pemula', needs: 70, wants: 20, savings: 10 },
    fire: { id: 'fire', label: '40/20/40 FIRE', needs: 40, wants: 20, savings: 40 },
    custom: { id: 'custom', label: 'Custom', needs: 50, wants: 30, savings: 20 },
  },
  // Bobot Financial Health Score (Total = 100 poin)
  healthScoreWeights: {
    savingsRate: 25,
    budgetDiscipline: 20,
    needsBalance: 15,
    debtHealth: 20,
    emergencyRunway: 20,
  },
  budgetThresholds: { warningPct: 80, dangerPct: 100 },
  quickNominalPresets: [10000, 25000, 50000, 100000, 500000],
  // Daftar dompet default mencakup Aset & Liabilitas
  defaultWallets: [
    { id: 'cash', name: 'Dompet Tunai', kind: 'asset', type: 'cash', initialBalance: 650000, color: '#10B981', icon: 'banknote' },
    { id: 'bank', name: 'Rekening BCA', kind: 'asset', type: 'bank', initialBalance: 11250000, color: '#38BDF8', icon: 'landmark' },
    { id: 'ewallet', name: 'GoPay & DANA', kind: 'asset', type: 'ewallet', initialBalance: 1450000, color: '#A855F7', icon: 'wallet' },
    { id: 'invest', name: 'Investasi SBN & RDPU', kind: 'asset', type: 'investment', initialBalance: 22500000, color: '#F59E0B', icon: 'trending' },
    { id: 'credit', name: 'Kartu Kredit BCA', kind: 'liability', type: 'credit', initialBalance: 1650000, color: '#F43F5E', icon: 'creditcard' },
  ],
  expenseCategories: [
    { id: 'food', label: 'Makanan & Minuman', bucket: 'needs', color: '#10B981', icon: 'utensils' },
    { id: 'transport', label: 'Transportasi', bucket: 'needs', color: '#38BDF8', icon: 'car' },
    { id: 'bills', label: 'Tagihan & Utilitas', bucket: 'needs', color: '#6366F1', icon: 'zap' },
    { id: 'health', label: 'Kesehatan', bucket: 'needs', color: '#F43F5E', icon: 'heart' },
    { id: 'education', label: 'Pendidikan', bucket: 'needs', color: '#14B8A6', icon: 'graduation' },
    { id: 'entertainment', label: 'Hiburan', bucket: 'wants', color: '#A855F7', icon: 'film' },
    { id: 'shopping', label: 'Belanja', bucket: 'wants', color: '#EC4899', icon: 'shopping' },
    { id: 'savings_alloc', label: 'Alokasi Tabungan', bucket: 'savings', color: '#F59E0B', icon: 'target' },
    { id: 'other_exp', label: 'Lainnya', bucket: 'wants', color: '#94A3B8', icon: 'more' },
  ],
  incomeCategories: [
    { id: 'salary', label: 'Gaji / Uang Bulanan', bucket: 'income', color: '#10B981', icon: 'briefcase' },
    { id: 'freelance', label: 'Proyek & Freelance', bucket: 'income', color: '#38BDF8', icon: 'laptop' },
    { id: 'investment', label: 'Dividen & Kupon SBN', bucket: 'income', color: '#F59E0B', icon: 'trending' },
    { id: 'bonus', label: 'Bonus & Hadiah', bucket: 'income', color: '#A855F7', icon: 'gift' },
    { id: 'other_inc', label: 'Pemasukan Lainnya', bucket: 'income', color: '#94A3B8', icon: 'more' },
  ],
  defaultBudgets: {
    food: 2200000,
    transport: 950000,
    bills: 1950000,
    entertainment: 700000,
    shopping: 900000,
    health: 450000,
    education: 650000,
    other_exp: 400000,
  },
  monthsShortID: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  monthsFullID: [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ],
};

/* ============================================================================
 * 2. DATE HELPERS & REALISTIC INDONESIAN SAMPLE DATA GENERATOR
 * ============================================================================ */

function getMonthKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function shiftMonthKey(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  return getMonthKey(new Date(y, m - 1 + delta, 1));
}

function makeDateInMonth(monthKey, day) {
  const [y, m] = monthKey.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  return `${monthKey}-${String(Math.max(1, Math.min(day, maxDay))).padStart(2, '0')}`;
}

function generateSeedData() {
  const now = new Date();
  const cur = getMonthKey(now);
  const curDay = now.getDate();
  const m1 = shiftMonthKey(cur, -1);
  const m2 = shiftMonthKey(cur, -2);
  const m3 = shiftMonthKey(cur, -3);
  const m4 = shiftMonthKey(cur, -4);
  const m5 = shiftMonthKey(cur, -5);

  const transactions = [
    // Bulan Berjalan (mengandung surplus, transfer netral, pengeluaran kartu kredit, & 1 anomali belanja agar alert langsung hidup)
    { id: 'tx-v2-01', type: 'income', amount: 10500000, category: 'salary', walletId: 'bank', date: makeDateInMonth(cur, 1), note: 'Gaji Pokok Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-v2-02', type: 'income', amount: 2650000, category: 'freelance', walletId: 'bank', date: makeDateInMonth(cur, Math.min(curDay, 8)), note: 'Proyek Dashboard Analitik', bucket: 'income', isRecurring: false },
    { id: 'tx-v2-03', type: 'income', amount: 185000, category: 'investment', walletId: 'invest', date: makeDateInMonth(cur, Math.min(curDay, 10)), note: 'Kupon Bulanan SBN Ritel', bucket: 'income', isRecurring: true },
    { id: 'tx-v2-04', type: 'expense', amount: 1500000, category: 'bills', walletId: 'bank', date: makeDateInMonth(cur, 2), note: 'Sewa Kos & Air Bulanan', bucket: 'needs', isRecurring: true },
    { id: 'tx-v2-05', type: 'expense', amount: 385000, category: 'bills', walletId: 'ewallet', date: makeDateInMonth(cur, 4), note: 'WiFi Fiber & Token Listrik', bucket: 'needs', isRecurring: true },
    { id: 'tx-v2-06', type: 'expense', amount: 740000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(cur, Math.min(curDay, 6)), note: 'Belanja Groceries & Bahan Masak', bucket: 'needs', isRecurring: false },
    { id: 'tx-v2-07', type: 'expense', amount: 615000, category: 'food', walletId: 'cash', date: makeDateInMonth(cur, Math.min(curDay, 12)), note: 'Makan Siang & Kopi Mingguan', bucket: 'needs', isRecurring: false },
    { id: 'tx-v2-08', type: 'expense', amount: 460000, category: 'transport', walletId: 'ewallet', date: makeDateInMonth(cur, Math.min(curDay, 14)), note: 'Bensin, KRL & Gojek', bucket: 'needs', isRecurring: false },
    { id: 'tx-v2-09', type: 'expense', amount: 1250000, category: 'shopping', walletId: 'credit', date: makeDateInMonth(cur, Math.min(curDay, 16)), note: 'Keyboard Mekanikal & Aksesoris Kerja (CC)', bucket: 'wants', isRecurring: false },
    { id: 'tx-v2-10', type: 'expense', amount: 420000, category: 'entertainment', walletId: 'ewallet', date: makeDateInMonth(cur, Math.min(curDay, 18)), note: 'Bioskop IMAX & Makan Malam', bucket: 'wants', isRecurring: false },
    { id: 'tx-v2-11', type: 'expense', amount: 450000, category: 'education', walletId: 'bank', date: makeDateInMonth(cur, Math.min(curDay, 20)), note: 'Buku Kuantitatif & Kursus', bucket: 'needs', isRecurring: false },
    { id: 'tx-v2-12', type: 'expense', amount: 240000, category: 'health', walletId: 'cash', date: makeDateInMonth(cur, Math.min(curDay, 22)), note: 'Vitamin & Keanggotaan Gym', bucket: 'needs', isRecurring: false },
    { id: 'tx-v2-13', type: 'transfer', amount: 2000000, category: 'savings_alloc', walletId: 'bank', toWalletId: 'invest', date: makeDateInMonth(cur, Math.min(curDay, 5)), note: 'Auto-Invest ke SBN / RDPU', bucket: 'savings', isRecurring: true },
    { id: 'tx-v2-14', type: 'transfer', amount: 900000, category: 'savings_alloc', walletId: 'bank', toWalletId: 'credit', date: makeDateInMonth(cur, Math.min(curDay, 19)), note: 'Bayar Sebagian Tagihan Kartu Kredit', bucket: 'savings', isRecurring: false },

    // 5 Bulan Sebelumnya (untuk tren 6 bulan, MoM %, dan baseline anomali)
    { id: 'tx-m1-1', type: 'income', amount: 10500000, category: 'salary', walletId: 'bank', date: makeDateInMonth(m1, 1), note: 'Gaji Pokok Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-m1-2', type: 'income', amount: 1400000, category: 'freelance', walletId: 'bank', date: makeDateInMonth(m1, 14), note: 'Maintenance Web Klien', bucket: 'income', isRecurring: false },
    { id: 'tx-m1-3', type: 'expense', amount: 1880000, category: 'bills', walletId: 'bank', date: makeDateInMonth(m1, 3), note: 'Kos, WiFi & Listrik', bucket: 'needs', isRecurring: true },
    { id: 'tx-m1-4', type: 'expense', amount: 2050000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(m1, 15), note: 'Konsumsi Bulanan', bucket: 'needs', isRecurring: false },
    { id: 'tx-m1-5', type: 'expense', amount: 650000, category: 'shopping', walletId: 'bank', date: makeDateInMonth(m1, 20), note: 'Keperluan Pribadi', bucket: 'wants', isRecurring: false },
    { id: 'tx-m1-6', type: 'expense', amount: 780000, category: 'transport', walletId: 'ewallet', date: makeDateInMonth(m1, 24), note: 'Transportasi & Servis', bucket: 'needs', isRecurring: false },

    { id: 'tx-m2-1', type: 'income', amount: 10000000, category: 'salary', walletId: 'bank', date: makeDateInMonth(m2, 1), note: 'Gaji Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-m2-2', type: 'income', amount: 950000, category: 'investment', walletId: 'invest', date: makeDateInMonth(m2, 17), note: 'Dividen & Return RDPU', bucket: 'income', isRecurring: false },
    { id: 'tx-m2-3', type: 'expense', amount: 1850000, category: 'bills', walletId: 'bank', date: makeDateInMonth(m2, 3), note: 'Kos & Utilitas', bucket: 'needs', isRecurring: true },
    { id: 'tx-m2-4', type: 'expense', amount: 1980000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(m2, 14), note: 'Makan & Groceries', bucket: 'needs', isRecurring: false },
    { id: 'tx-m2-5', type: 'expense', amount: 520000, category: 'shopping', walletId: 'bank', date: makeDateInMonth(m2, 21), note: 'Belanja Bulanan', bucket: 'wants', isRecurring: false },
    { id: 'tx-m2-6', type: 'expense', amount: 1100000, category: 'entertainment', walletId: 'bank', date: makeDateInMonth(m2, 24), note: 'Liburan Singkat', bucket: 'wants', isRecurring: false },

    { id: 'tx-m3-1', type: 'income', amount: 10000000, category: 'salary', walletId: 'bank', date: makeDateInMonth(m3, 1), note: 'Gaji Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-m3-2', type: 'expense', amount: 1820000, category: 'bills', walletId: 'bank', date: makeDateInMonth(m3, 3), note: 'Tagihan Rutin', bucket: 'needs', isRecurring: true },
    { id: 'tx-m3-3', type: 'expense', amount: 2250000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(m3, 16), note: 'Konsumsi & Traktiran', bucket: 'needs', isRecurring: false },
    { id: 'tx-m3-4', type: 'expense', amount: 6400000, category: 'shopping', walletId: 'bank', date: makeDateInMonth(m3, 21), note: 'Perbaikan Laptop Darurat', bucket: 'wants', isRecurring: false },

    { id: 'tx-m4-1', type: 'income', amount: 9800000, category: 'salary', walletId: 'bank', date: makeDateInMonth(m4, 1), note: 'Gaji Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-m4-2', type: 'income', amount: 1800000, category: 'bonus', walletId: 'bank', date: makeDateInMonth(m4, 14), note: 'Bonus Kinerja', bucket: 'income', isRecurring: false },
    { id: 'tx-m4-3', type: 'expense', amount: 1790000, category: 'bills', walletId: 'bank', date: makeDateInMonth(m4, 4), note: 'Tagihan Rutin', bucket: 'needs', isRecurring: true },
    { id: 'tx-m4-4', type: 'expense', amount: 2100000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(m4, 18), note: 'Makan Bulanan', bucket: 'needs', isRecurring: false },
    { id: 'tx-m4-5', type: 'expense', amount: 850000, category: 'transport', walletId: 'cash', date: makeDateInMonth(m4, 24), note: 'Transportasi', bucket: 'needs', isRecurring: false },

    { id: 'tx-m5-1', type: 'income', amount: 9500000, category: 'salary', walletId: 'bank', date: makeDateInMonth(m5, 1), note: 'Gaji Bulanan', bucket: 'income', isRecurring: true },
    { id: 'tx-m5-2', type: 'expense', amount: 1750000, category: 'bills', walletId: 'bank', date: makeDateInMonth(m5, 3), note: 'Tagihan Rutin', bucket: 'needs', isRecurring: true },
    { id: 'tx-m5-3', type: 'expense', amount: 2150000, category: 'food', walletId: 'ewallet', date: makeDateInMonth(m5, 15), note: 'Makan & Minum', bucket: 'needs', isRecurring: false },
    { id: 'tx-m5-4', type: 'expense', amount: 950000, category: 'shopping', walletId: 'bank', date: makeDateInMonth(m5, 22), note: 'Kebutuhan Rumah', bucket: 'wants', isRecurring: false },
  ];

  const bills = [
    { id: 'bill-1', name: 'Sewa Kos & Air', type: 'expense', amount: 1500000, category: 'bills', walletId: 'bank', dueDay: 2, paidMonths: [cur] },
    { id: 'bill-2', name: 'WiFi Fiber & Listrik', type: 'expense', amount: 385000, category: 'bills', walletId: 'ewallet', dueDay: 5, paidMonths: [cur] },
    { id: 'bill-3', name: 'Cloud Storage & AI Pro', type: 'expense', amount: 310000, category: 'entertainment', walletId: 'credit', dueDay: 24, paidMonths: [] },
    { id: 'bill-4', name: 'Iuran BPJS & Asuransi', type: 'expense', amount: 350000, category: 'health', walletId: 'bank', dueDay: 26, paidMonths: [] },
    { id: 'bill-5', name: 'Gaji Pokok Bulanan', type: 'income', amount: 10500000, category: 'salary', walletId: 'bank', dueDay: 1, paidMonths: [cur] },
  ];

  const goals = [
    { id: 'goal-1', name: 'Dana Darurat 6 Bulan', targetAmount: 36000000, currentAmount: 24500000, deadline: `${shiftMonthKey(cur, 7)}-01`, color: '#10B981', icon: 'shield' },
    { id: 'goal-2', name: 'Portofolio SBN & Obligasi', targetAmount: 50000000, currentAmount: 22500000, deadline: `${shiftMonthKey(cur, 12)}-01`, color: '#F59E0B', icon: 'trending' },
    { id: 'goal-3', name: 'Workstation & Monitor 4K', targetAmount: 15000000, currentAmount: 15000000, deadline: `${shiftMonthKey(cur, 2)}-15`, color: '#38BDF8', icon: 'laptop' },
    { id: 'goal-4', name: 'Liburan Akhir Tahun', targetAmount: 9000000, currentAmount: 4800000, deadline: `${shiftMonthKey(cur, 4)}-20`, color: '#A855F7', icon: 'sparkles' },
  ];

  return {
    schemaVersion: SCHEMA_VERSION,
    wallets: MONEXA_CONFIG.defaultWallets,
    transactions,
    budgets: { ...MONEXA_CONFIG.defaultBudgets },
    budgetRule: { presetId: 'classic', needs: 50, wants: 30, savings: 20 },
    bills,
    goals,
    isDemoMode: true,
  };
}

function generateBlankData() {
  return {
    schemaVersion: SCHEMA_VERSION,
    wallets: MONEXA_CONFIG.defaultWallets.map((w) => ({ ...w, initialBalance: 0 })),
    transactions: [],
    budgets: { ...MONEXA_CONFIG.defaultBudgets },
    budgetRule: { presetId: 'classic', needs: 50, wants: 30, savings: 20 },
    bills: [],
    goals: [],
    isDemoMode: false,
  };
}

/* ============================================================================
 * 3. PURE DETERMINISTIC ENGINE (`CashflowEngine`)
 * ============================================================================ */

const CashflowEngine = {
  safeNum(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  },

  /**
   * Safe Math & Indonesian Shorthand Expression Parser (ZERO eval/Function).
   * Mendukung: '50rb', '5jt', '500k', '1.5m', '2,5jt', operator +, -, *, /, dan kurung ().
   * Menggunakan recursive descent dengan presedensi operator standar.
   */
  parseExpression(raw) {
    if (raw === null || raw === undefined) {
      return { ok: false, value: 0, error: 'Nominal wajib diisi.' };
    }
    const str = String(raw).trim().toLowerCase().replace(/\s+/g, '');
    if (!str) {
      return { ok: false, value: 0, error: 'Nominal wajib diisi.' };
    }
    if (!/^[0-9.,+\-*/()rbkjtm]+$/.test(str)) {
      return { ok: false, value: 0, error: 'Karakter tidak valid. Gunakan angka, +, -, *, /, atau rb/k/jt/m.' };
    }

    // Tokenisasi leksikal
    const tokens = [];
    let i = 0;
    while (i < str.length) {
      const ch = str[i];
      if ('+-*/()'.includes(ch)) {
        tokens.push({ type: 'op', val: ch });
        i += 1;
        continue;
      }
      // Baca angka + opsional suffix rb/k/jt/m
      let numBuf = '';
      while (i < str.length && /[0-9.,]/.test(str[i])) {
        numBuf += str[i];
        i += 1;
      }
      let suffix = '';
      while (i < str.length && /[rbkjtm]/.test(str[i])) {
        suffix += str[i];
        i += 1;
      }
      if (!numBuf) {
        return { ok: false, value: 0, error: `Token tidak dikenali: "${suffix}".` };
      }

      let multiplier = 1;
      if (suffix === 'rb' || suffix === 'k') multiplier = 1_000;
      else if (suffix === 'jt' || suffix === 'm') multiplier = 1_000_000;
      else if (suffix !== '') {
        return { ok: false, value: 0, error: `Satuan tidak dikenali: "${suffix}".` };
      }

      // Normalisasi format ribuan vs desimal Indonesia
      let norm = numBuf;
      if (multiplier > 1) {
        norm = numBuf.replace(',', '.');
      } else if (numBuf.includes(',') && numBuf.includes('.')) {
        norm = numBuf.replace(/\./g, '').replace(',', '.');
      } else if (numBuf.includes(',')) {
        norm = numBuf.replace(',', '.');
      } else if ((numBuf.match(/\./g) || []).length > 1) {
        norm = numBuf.replace(/\./g, '');
      } else if (numBuf.includes('.') && numBuf.split('.')[1]?.length === 3) {
        norm = numBuf.replace('.', '');
      }

      const parsedNum = Number(norm);
      if (!Number.isFinite(parsedNum)) {
        return { ok: false, value: 0, error: `Angka tidak valid: "${numBuf}".` };
      }
      tokens.push({ type: 'num', val: parsedNum * multiplier });
    }

    // Recursive descent parser: expr -> term (('+'|'-') term)* ; term -> unary (('*'|'/') unary)*
    let pos = 0;
    let divZero = false;
    let syntaxErr = '';

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpr() {
      let left = parseTerm();
      while (peek() && peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
        const op = consume().val;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      while (peek() && peek().type === 'op' && (peek().val === '*' || peek().val === '/')) {
        const op = consume().val;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) {
            divZero = true;
            return NaN;
          }
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
        const op = consume().val;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) {
        syntaxErr = 'Ekspresi matematika tidak lengkap.';
        return NaN;
      }
      if (tok.type === 'num') {
        consume();
        return tok.val;
      }
      if (tok.type === 'op' && tok.val === '(') {
        consume();
        const val = parseExpr();
        if (!peek() || peek().val !== ')') {
          syntaxErr = 'Tanda kurung tidak seimbang.';
          return NaN;
        }
        consume();
        return val;
      }
      syntaxErr = `Sintaks tidak valid di "${tok.val}".`;
      return NaN;
    }

    const result = parseExpr();
    if (divZero) {
      return { ok: false, value: 0, error: 'Pembagian dengan nol tidak diperbolehkan.' };
    }
    if (syntaxErr || pos < tokens.length || !Number.isFinite(result)) {
      return { ok: false, value: 0, error: syntaxErr || 'Ekspresi matematika tidak valid.' };
    }

    // Pembulatan presisi menghindari floating-point drift (mis. 0.1 + 0.2)
    const rounded = Math.round((result + Number.EPSILON) * 100) / 100;
    const finalInt = Math.round(rounded);

    if (finalInt <= 0) {
      return {
        ok: false,
        value: finalInt,
        error: finalInt === 0 ? 'Nominal tidak boleh Rp 0.' : 'Nominal tidak boleh bernilai negatif.',
      };
    }
    if (finalInt > SAFE_MAX_AMOUNT) {
      return { ok: false, value: finalInt, error: 'Nominal melampaui batas aman (Rp 1 Kuadriliun).' };
    }
    return { ok: true, value: finalInt, error: '' };
  },

  formatIDR(amount, options = {}) {
    const { compact = false, showSign = false, hidePrefix = false } = options;
    const num = this.safeNum(amount, 0);
    const abs = Math.abs(num);
    const sign = num > 0 ? (showSign ? '+' : '') : num < 0 ? '-' : '';
    const prefix = hidePrefix ? '' : 'Rp ';

    if (compact) {
      if (abs >= 1e12) return `${sign}${prefix}${(abs / 1e12).toFixed(2).replace('.', ',')} T`;
      if (abs >= 1e9) return `${sign}${prefix}${(abs / 1e9).toFixed(2).replace('.', ',')} M`;
      if (abs >= 1e6) return `${sign}${prefix}${(abs / 1e6).toFixed(abs >= 1e8 ? 1 : 2).replace('.', ',')} jt`;
      if (abs >= 1e3) return `${sign}${prefix}${Math.round(abs / 1e3)} rb`;
    }
    return `${sign}${prefix}${Math.round(abs).toLocaleString(MONEXA_CONFIG.locale)}`;
  },

  formatPct(pct, decimals = 1) {
    return `${this.safeNum(pct, 0).toFixed(decimals).replace('.', ',')}%`;
  },

  formatPeriodLabel(periodKey, short = false) {
    if (periodKey === 'ALL') return short ? 'Semua' : 'Semua Waktu';
    if (!periodKey || !periodKey.includes('-')) return periodKey || '-';
    const [y, m] = periodKey.split('-').map(Number);
    const arr = short ? MONEXA_CONFIG.monthsShortID : MONEXA_CONFIG.monthsFullID;
    const name = arr[(m - 1 + 12) % 12] || '';
    return short ? `${name} '${String(y).slice(-2)}` : `${name} ${y}`;
  },

  getCategoryMeta(type, categoryId) {
    if (type === 'transfer') {
      return { id: 'transfer', label: 'Transfer Dompet', bucket: 'savings', color: '#38BDF8', icon: 'transfer' };
    }
    const list = type === 'income' ? MONEXA_CONFIG.incomeCategories : MONEXA_CONFIG.expenseCategories;
    return (
      list.find((c) => c.id === categoryId) || {
        id: categoryId || 'other',
        label: 'Lainnya',
        bucket: type === 'income' ? 'income' : 'wants',
        color: '#94A3B8',
        icon: 'more',
      }
    );
  },

  /**
   * Menghitung saldo aktual tiap dompet (Aset & Liabilitas).
   * - Aset: saldo bertambah saat income/transferIn, berkurang saat expense/transferOut.
   * - Liabilitas (Kartu Kredit/Utang): saldo utang bertambah saat expense/transferOut, berkurang saat transferIn/income (pembayaran utang).
   */
  computeWalletBalances(wallets, transactions) {
    const map = {};
    for (const w of wallets || []) {
      const kind = w.kind || (w.type === 'credit' || w.type === 'debt' ? 'liability' : 'asset');
      map[w.id] = {
        ...w,
        kind,
        balance: this.safeNum(w.initialBalance, 0),
        inflow: 0,
        outflow: 0,
      };
    }

    for (const tx of transactions || []) {
      const amt = Math.max(0, this.safeNum(tx.amount, 0));
      const src = map[tx.walletId];
      const dst = tx.toWalletId ? map[tx.toWalletId] : null;

      if (tx.type === 'income' && src) {
        if (src.kind === 'liability') src.balance -= amt;
        else src.balance += amt;
        src.inflow += amt;
      } else if (tx.type === 'expense' && src) {
        if (src.kind === 'liability') src.balance += amt;
        else src.balance -= amt;
        src.outflow += amt;
      } else if (tx.type === 'transfer') {
        if (src) {
          if (src.kind === 'liability') src.balance += amt;
          else src.balance -= amt;
          src.outflow += amt;
        }
        if (dst) {
          if (dst.kind === 'liability') dst.balance -= amt;
          else dst.balance += amt;
          dst.inflow += amt;
        }
      }
    }

    return (wallets || []).map((w) => map[w.id]);
  },

  computeNetWorth(walletBalances) {
    let totalAssets = 0;
    let totalLiabilities = 0;
    for (const w of walletBalances || []) {
      const bal = this.safeNum(w.balance, 0);
      if (w.kind === 'liability') {
        if (bal > 0) totalLiabilities += bal;
        else totalAssets += Math.abs(bal); // Overpayment kredit menjadi saldo positif
      } else {
        if (bal >= 0) totalAssets += bal;
        else totalLiabilities += Math.abs(bal); // Overdraft menjadi kewajiban
      }
    }
    const netWorth = totalAssets - totalLiabilities;
    const debtToAssetRatio = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : totalLiabilities > 0 ? 100 : 0;
    return { totalAssets, totalLiabilities, netWorth, debtToAssetRatio };
  },

  /**
   * Metrik periode lengkap: Net Cashflow, Transfer-Neutrality, True Safe-to-Spend,
   * MoM Comparison, dan Deteksi Anomali.
   */
  computePeriodMetrics(transactions, bills, periodKey, budgets = {}, now = new Date()) {
    const txs = Array.isArray(transactions) ? transactions : [];
    const billList = Array.isArray(bills) ? bills : [];
    const isAll = periodKey === 'ALL';

    const periodTxs = isAll ? txs : txs.filter((t) => (t.date || '').startsWith(periodKey));

    let totalIncome = 0;
    let totalExpense = 0;
    let totalTransfer = 0;
    const spentByCat = {};

    for (const tx of periodTxs) {
      const amt = Math.max(0, this.safeNum(tx.amount, 0));
      if (tx.type === 'income') {
        totalIncome += amt;
      } else if (tx.type === 'expense') {
        totalExpense += amt;
        spentByCat[tx.category] = (spentByCat[tx.category] || 0) + amt;
      } else if (tx.type === 'transfer') {
        // KRITIS: Transfer tidak pernah masuk totalIncome atau totalExpense
        totalTransfer += amt;
      }
    }

    const netCashflow = totalIncome - totalExpense;
    const status = netCashflow > 0 ? 'SURPLUS' : netCashflow < 0 ? 'DEFISIT' : 'IMPAS';
    const savingsRate = totalIncome > 0 ? (netCashflow / totalIncome) * 100 : 0;

    // Hitung hari berjalan & sisa hari untuk Burn Rate & True Safe-to-Spend
    const curMonthKey = getMonthKey(now);
    let daysInMonth = 30;
    let elapsedDays = 15;
    let remainingDays = 15;

    if (!isAll && periodKey.includes('-')) {
      const [y, m] = periodKey.split('-').map(Number);
      daysInMonth = new Date(y, m, 0).getDate();
      if (periodKey === curMonthKey) {
        elapsedDays = Math.max(1, now.getDate());
        remainingDays = Math.max(1, daysInMonth - now.getDate() + 1);
      } else if (periodKey < curMonthKey) {
        elapsedDays = daysInMonth;
        remainingDays = 1;
      } else {
        elapsedDays = 1;
        remainingDays = daysInMonth;
      }
    } else {
      const uniqueMonths = new Set(txs.map((t) => (t.date || '').slice(0, 7)).filter(Boolean));
      elapsedDays = Math.max(1, uniqueMonths.size * 30);
      remainingDays = 30;
    }

    const burnRateDaily = Math.round(totalExpense / Math.max(1, elapsedDays));

    // Tagihan rutin pengeluaran yang belum dibayar pada periode aktif
    const activeBillMonth = isAll ? curMonthKey : periodKey;
    const unpaidBills = billList.filter(
      (b) => b.type === 'expense' && !(b.paidMonths || []).includes(activeBillMonth)
    );
    const unpaidBillsTotal = unpaidBills.reduce((s, b) => s + Math.max(0, this.safeNum(b.amount, 0)), 0);

    // True Safe-to-Spend per hari (memotong komitmen tagihan belum terbayar!)
    const safePool = Math.max(0, netCashflow - unpaidBillsTotal);
    const trueSafeToSpendDaily = Math.floor(safePool / Math.max(1, remainingDays));

    // Perbandingan Month-over-Month (MoM %) terhadap bulan sebelumnya
    let mom = null;
    if (!isAll && periodKey.includes('-')) {
      const prevKey = shiftMonthKey(periodKey, -1);
      let prevInc = 0;
      let prevExp = 0;
      for (const tx of txs) {
        if ((tx.date || '').startsWith(prevKey)) {
          const amt = Math.max(0, this.safeNum(tx.amount, 0));
          if (tx.type === 'income') prevInc += amt;
          else if (tx.type === 'expense') prevExp += amt;
        }
      }
      const prevNet = prevInc - prevExp;
      mom = {
        prevKey,
        incomePct: prevInc > 0 ? ((totalIncome - prevInc) / prevInc) * 100 : null,
        expensePct: prevExp > 0 ? ((totalExpense - prevExp) / prevExp) * 100 : null,
        netDelta: netCashflow - prevNet,
      };
    }

    // Anomaly Detection: kategori melebihi plafon anggaran ATAU > 1.5x rata-rata 3 bulan sebelumnya
    const anomalies = [];
    if (!isAll && periodKey.includes('-')) {
      const histMonths = [shiftMonthKey(periodKey, -1), shiftMonthKey(periodKey, -2), shiftMonthKey(periodKey, -3)];
      const histTotals = {};
      const histCounts = {};
      for (const mKey of histMonths) {
        const mMap = {};
        for (const tx of txs) {
          if (tx.type === 'expense' && (tx.date || '').startsWith(mKey)) {
            mMap[tx.category] = (mMap[tx.category] || 0) + Math.max(0, this.safeNum(tx.amount, 0));
          }
        }
        for (const [catId, val] of Object.entries(mMap)) {
          histTotals[catId] = (histTotals[catId] || 0) + val;
          histCounts[catId] = (histCounts[catId] || 0) + 1;
        }
      }

      for (const [catId, spent] of Object.entries(spentByCat)) {
        const meta = this.getCategoryMeta('expense', catId);
        const cap = this.safeNum(budgets[catId], 0);
        const avg = histCounts[catId] ? histTotals[catId] / histCounts[catId] : 0;

        if (cap > 0 && spent > cap) {
          anomalies.push({
            id: `anom-cap-${catId}`,
            severity: 'danger',
            category: meta.label,
            message: `${meta.label} menembus plafon (${this.formatIDR(spent)} vs batas ${this.formatIDR(cap)}).`,
          });
        } else if (avg > 0 && spent > avg * 1.5) {
          const ratio = spent / avg;
          anomalies.push({
            id: `anom-spike-${catId}`,
            severity: 'warning',
            category: meta.label,
            message: `Lonjakan ${meta.label}: ${ratio.toFixed(1).replace('.', ',')}x lipat dari rata-rata 3 bulan terakhir.`,
          });
        }
      }
    }

    // Kalimat diagnostik otomatis
    let diagnosticMessage = '';
    if (totalIncome === 0 && totalExpense === 0) {
      diagnosticMessage = `Belum ada arus kas di ${this.formatPeriodLabel(periodKey)}. Catat pemasukan atau pengeluaran pertama (tekan N) untuk mengaktifkan analisis otomatis.`;
    } else if (status === 'SURPLUS') {
      diagnosticMessage = `Arus kas ${this.formatPeriodLabel(periodKey)} SURPLUS ${this.formatIDR(netCashflow)} (rasio tabungan ${this.formatPct(savingsRate)}). Setelah menyisihkan ${this.formatIDR(unpaidBillsTotal)} tagihan belum terbayar, True Safe-to-Spend kamu ${this.formatIDR(trueSafeToSpendDaily)}/hari.`;
    } else if (status === 'DEFISIT') {
      diagnosticMessage = `Peringatan DEFISIT ${this.formatIDR(Math.abs(netCashflow))}. Pengeluaran melampaui pemasukan dengan burn rate ${this.formatIDR(burnRateDaily)}/hari. Evaluasi pos Keinginan dan anomali kategori segera.`;
    } else {
      diagnosticMessage = `Arus kas tepat IMPAS (Rp 0). Seluruh pemasukan terserap pengeluaran tanpa margin tabungan.`;
    }

    return {
      periodKey,
      txCount: periodTxs.length,
      totalIncome,
      totalExpense,
      totalTransfer,
      netCashflow,
      status,
      savingsRate,
      burnRateDaily,
      unpaidBillsTotal,
      unpaidBillsCount: unpaidBills.length,
      remainingDays,
      daysInMonth,
      trueSafeToSpendDaily,
      mom,
      anomalies,
      diagnosticMessage,
    };
  },

  computeBudgetRuleAnalysis(transactions, periodKey, totalIncome, budgetRule) {
    const isAll = periodKey === 'ALL';
    const expenses = (transactions || []).filter(
      (t) => t.type === 'expense' && (isAll || (t.date || '').startsWith(periodKey))
    );
    let needs = 0;
    let wants = 0;
    let explicitSavings = 0;
    for (const tx of expenses) {
      const amt = Math.max(0, this.safeNum(tx.amount, 0));
      const b = tx.bucket || this.getCategoryMeta('expense', tx.category).bucket || 'wants';
      if (b === 'needs') needs += amt;
      else if (b === 'savings') explicitSavings += amt;
      else wants += amt;
    }
    const netSurplus = Math.max(0, totalIncome - (needs + wants + explicitSavings));
    const totalSavings = explicitSavings + netSurplus;
    const base = totalIncome > 0 ? totalIncome : Math.max(1, needs + wants + explicitSavings);

    const tNeeds = this.safeNum(budgetRule?.needs, 50);
    const tWants = this.safeNum(budgetRule?.wants, 30);
    const tSavings = this.safeNum(budgetRule?.savings, 20);

    return {
      needs: { amount: needs, pct: (needs / base) * 100, targetPct: tNeeds, deltaPct: (needs / base) * 100 - tNeeds },
      wants: { amount: wants, pct: (wants / base) * 100, targetPct: tWants, deltaPct: (wants / base) * 100 - tWants },
      savings: {
        amount: totalSavings,
        pct: totalIncome > 0 ? (totalSavings / totalIncome) * 100 : (explicitSavings / base) * 100,
        targetPct: tSavings,
        deltaPct: (totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0) - tSavings,
      },
    };
  },

  computeBudgetEnvelopes(transactions, budgets, periodKey) {
    const isAll = periodKey === 'ALL';
    const spentMap = {};
    for (const tx of transactions || []) {
      if (tx.type === 'expense' && (isAll || (tx.date || '').startsWith(periodKey))) {
        spentMap[tx.category] = (spentMap[tx.category] || 0) + Math.max(0, this.safeNum(tx.amount, 0));
      }
    }
    return MONEXA_CONFIG.expenseCategories
      .filter((c) => c.id !== 'savings_alloc')
      .map((cat) => {
        const limit = Math.max(0, this.safeNum(budgets?.[cat.id], 0));
        const spent = spentMap[cat.id] || 0;
        const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
        let state = 'safe';
        if ((limit > 0 && pct > MONEXA_CONFIG.budgetThresholds.dangerPct) || (limit === 0 && spent > 0)) {
          state = 'danger';
        } else if (limit > 0 && pct >= MONEXA_CONFIG.budgetThresholds.warningPct) {
          state = 'warning';
        }
        return { ...cat, limit, spent, remaining: limit - spent, pct, state };
      });
  },

  computeCategoryBreakdown(transactions, periodKey) {
    const isAll = periodKey === 'ALL';
    const totals = {};
    let grand = 0;
    for (const tx of transactions || []) {
      if (tx.type === 'expense' && (isAll || (tx.date || '').startsWith(periodKey))) {
        const amt = Math.max(0, this.safeNum(tx.amount, 0));
        totals[tx.category] = (totals[tx.category] || 0) + amt;
        grand += amt;
      }
    }
    return Object.entries(totals)
      .map(([catId, amount]) => {
        const meta = this.getCategoryMeta('expense', catId);
        return { id: catId, label: meta.label, color: meta.color, amount, pct: grand > 0 ? (amount / grand) * 100 : 0 };
      })
      .sort((a, b) => b.amount - a.amount);
  },

  compute6MonthSeries(transactions, referencePeriodKey) {
    const anchor = referencePeriodKey === 'ALL' ? getMonthKey(new Date()) : referencePeriodKey;
    const out = [];
    for (let i = -5; i <= 0; i++) {
      const mKey = shiftMonthKey(anchor, i);
      let income = 0;
      let expense = 0;
      for (const tx of transactions || []) {
        if ((tx.date || '').startsWith(mKey)) {
          const amt = Math.max(0, this.safeNum(tx.amount, 0));
          if (tx.type === 'income') income += amt;
          else if (tx.type === 'expense') expense += amt;
        }
      }
      out.push({
        monthKey: mKey,
        label: this.formatPeriodLabel(mKey, true),
        fullLabel: this.formatPeriodLabel(mKey, false),
        income,
        expense,
        net: income - expense,
      });
    }
    return out;
  },

  computeGoalMetrics(goal, now = new Date()) {
    const target = Math.max(1, this.safeNum(goal?.targetAmount, 1));
    const current = Math.max(0, this.safeNum(goal?.currentAmount, 0));
    const remaining = Math.max(0, target - current);
    const isCompleted = current >= target;
    const pct = isCompleted ? 100 : Math.min(100, (current / target) * 100);

    let monthsLeft = 1;
    if (goal?.deadline) {
      const d = new Date(goal.deadline);
      if (!Number.isNaN(d.getTime())) {
        monthsLeft = Math.max(1, (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth()));
      }
    }
    const requiredMonthly = remaining > 0 ? Math.ceil(remaining / monthsLeft) : 0;
    return { target, current, remaining, pct, monthsLeft, requiredMonthly, isCompleted };
  },

  computeHealthScore(metrics, netWorth, budgetEnvelopes, ruleAnalysis, sixMonthSeries) {
    const w = MONEXA_CONFIG.healthScoreWeights;

    // 1. Rasio Tabungan (target >= 20%)
    const sr = Math.max(0, Math.min(20, this.safeNum(metrics.savingsRate, 0)));
    const savingsScore = Math.round((sr / 20) * w.savingsRate);

    // 2. Disiplin Anggaran
    const activeEnvelopes = (budgetEnvelopes || []).filter((b) => b.limit > 0);
    const compliant = activeEnvelopes.filter((b) => b.spent <= b.limit).length;
    const budgetScore = Math.round((activeEnvelopes.length > 0 ? compliant / activeEnvelopes.length : 1) * w.budgetDiscipline);

    // 3. Keseimbangan Kebutuhan sesuai target preset aktif
    const targetNeeds = ruleAnalysis?.needs?.targetPct || 50;
    const actualNeeds = ruleAnalysis?.needs?.pct || 0;
    let needsScore = w.needsBalance;
    if (metrics.totalIncome === 0 && metrics.totalExpense === 0) {
      needsScore = Math.round(w.needsBalance * 0.5);
    } else if (actualNeeds > targetNeeds) {
      const excess = Math.min(50, actualNeeds - targetNeeds);
      needsScore = Math.round(Math.max(0, 1 - excess / 50) * w.needsBalance);
    }

    // 4. Kesehatan Utang (Debt-to-Asset Ratio <= 20% = penuh)
    const dar = this.safeNum(netWorth?.debtToAssetRatio, 0);
    let debtScore = w.debtHealth;
    if (dar > 20) {
      debtScore = Math.round(Math.max(0, 1 - (dar - 20) / 80) * w.debtHealth);
    }

    // 5. Emergency Runway (>= 6 bulan = penuh)
    const nonZero = (sixMonthSeries || []).filter((s) => s.expense > 0);
    const avgMonthlyExpense =
      nonZero.length > 0
        ? nonZero.reduce((a, s) => a + s.expense, 0) / nonZero.length
        : metrics.totalExpense;
    const liquidAssets = Math.max(0, this.safeNum(netWorth?.totalAssets, 0));
    const runwayMonths = avgMonthlyExpense > 0 ? liquidAssets / avgMonthlyExpense : liquidAssets > 0 ? 12 : 0;
    const runwayScore = Math.round(Math.min(1, runwayMonths / 6) * w.emergencyRunway);

    const totalScore = Math.max(0, Math.min(100, savingsScore + budgetScore + needsScore + debtScore + runwayScore));
    let grade = 'Kritis';
    let gradeColor = '#F43F5E';
    if (totalScore >= 82) { grade = 'Institusional'; gradeColor = '#10B981'; }
    else if (totalScore >= 68) { grade = 'Sehat'; gradeColor = '#38BDF8'; }
    else if (totalScore >= 48) { grade = 'Waspada'; gradeColor = '#F59E0B'; }

    const pillars = [
      { id: 'savings', label: 'Rasio Tabungan', score: savingsScore, max: w.savingsRate, metric: this.formatPct(metrics.savingsRate) },
      { id: 'budget', label: 'Disiplin Amplop', score: budgetScore, max: w.budgetDiscipline, metric: `${compliant}/${activeEnvelopes.length} aman` },
      { id: 'needs', label: `Proporsi Kebutuhan (≤${targetNeeds}%)`, score: needsScore, max: w.needsBalance, metric: this.formatPct(actualNeeds) },
      { id: 'debt', label: 'Rasio Utang / Aset', score: debtScore, max: w.debtHealth, metric: this.formatPct(dar) },
      { id: 'runway', label: 'Runway Dana Darurat', score: runwayScore, max: w.emergencyRunway, metric: avgMonthlyExpense > 0 ? `${runwayMonths.toFixed(1).replace('.', ',')} bln` : 'N/A' },
    ];

    return { totalScore, grade, gradeColor, avgMonthlyExpense, runwayMonths, pillars };
  },

  /**
   * Quant Compounding & FIRE Simulator (Menangani years=0, return=0%, return negatif -15%, inflasi 15%).
   */
  simulateWealth({ initialPrincipal, monthlyContribution, annualReturnPct, annualInflationPct, years, avgMonthlyExpense = 5000000 }) {
    const start = Math.max(0, this.safeNum(initialPrincipal, 0));
    const monthly = Math.max(0, this.safeNum(monthlyContribution, 0));
    const rAnnual = Math.max(-15, Math.min(30, this.safeNum(annualReturnPct, 0))) / 100;
    const infAnnual = Math.max(0, Math.min(15, this.safeNum(annualInflationPct, 0))) / 100;
    const totalYears = Math.max(0, Math.min(40, Math.round(this.safeNum(years, 0))));

    const runCurve = (rateAnnual) => {
      const rMonthly = rateAnnual / 12;
      const pts = [{ year: 0, nominal: Math.round(start), real: Math.round(start), contributed: Math.round(start) }];
      let bal = start;
      let contrib = start;

      for (let y = 1; y <= totalYears; y++) {
        for (let m = 1; m <= 12; m++) {
          bal = Math.max(0, bal * (1 + rMonthly) + monthly);
          contrib += monthly;
        }
        const infFactor = Math.pow(1 + infAnnual, y);
        const realVal = infFactor > 0 ? bal / infFactor : bal;
        pts.push({
          year: y,
          nominal: Math.round(bal),
          real: Math.round(realVal),
          contributed: Math.round(contrib),
        });
      }
      return pts;
    };

    const points = runCurve(rAnnual);
    const last = points[points.length - 1];

    const scenarios = [
      { id: 'conservative', label: 'Konservatif (SBN/RDPU 6%)', rate: 6, color: '#38BDF8', result: runCurve(0.06).slice(-1)[0] },
      { id: 'moderate', label: 'Moderat (Campuran 10%)', rate: 10, color: '#10B981', result: runCurve(0.10).slice(-1)[0] },
      { id: 'aggressive', label: 'Agresif (Ekuitas 14%)', rate: 14, color: '#A855F7', result: runCurve(0.14).slice(-1)[0] },
    ];

    const annualExpense = Math.max(0, this.safeNum(avgMonthlyExpense, 0)) * 12;
    const fireNumber = annualExpense * 25; // Aturan 4% Withdrawal (25x Pengeluaran Tahunan)
    const emergencyRunwayMonths = avgMonthlyExpense > 0 ? start / avgMonthlyExpense : 0;

    return {
      points,
      finalNominal: last.nominal,
      finalReal: last.real,
      totalContributed: last.contributed,
      totalGain: last.nominal - last.contributed,
      realLossToInflation: Math.max(0, last.nominal - last.real),
      scenarios,
      fireNumber,
      fireProgressPct: fireNumber > 0 ? Math.min(100, (last.real / fireNumber) * 100) : 0,
      emergencyRunwayMonths,
    };
  },

  buildCSV(transactions, wallets) {
    const wMap = Object.fromEntries((wallets || []).map((w) => [w.id, w.name]));
    const headers = ['ID', 'Tanggal', 'Tipe', 'Kategori', 'Bucket', 'Dompet Asal', 'Dompet Tujuan', 'Nominal (IDR)', 'Catatan'];
    const esc = (v) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = (transactions || []).map((tx) => {
      const meta = this.getCategoryMeta(tx.type, tx.category);
      return [
        tx.id,
        tx.date,
        tx.type === 'income' ? 'Pemasukan' : tx.type === 'expense' ? 'Pengeluaran' : 'Transfer',
        meta.label,
        tx.bucket || '-',
        wMap[tx.walletId] || tx.walletId,
        tx.toWalletId ? wMap[tx.toWalletId] || tx.toWalletId : '-',
        this.safeNum(tx.amount, 0),
        tx.note || '',
      ]
        .map(esc)
        .join(',');
    });
    return '\uFEFF' + [headers.join(','), ...rows].join('\n');
  },
};

/* ============================================================================
 * 4. STORAGE ENGINE (FNV-1a 32-BIT CHECKSUM, MIGRATION v1->v2, DEDUPLICATION)
 * ============================================================================ */

const StorageEngine = {
  /**
   * Deterministik FNV-1a 32-bit checksum atas payload state tanpa field checksum.
   */
  computeChecksum(payloadObj) {
    const clean = {
      schemaVersion: payloadObj?.schemaVersion ?? SCHEMA_VERSION,
      wallets: payloadObj?.wallets ?? [],
      transactions: payloadObj?.transactions ?? [],
      budgets: payloadObj?.budgets ?? {},
      budgetRule: payloadObj?.budgetRule ?? MONEXA_CONFIG.budgetPresets.classic,
      bills: payloadObj?.bills ?? [],
      goals: payloadObj?.goals ?? [],
    };
    const str = JSON.stringify(clean);
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0').toUpperCase();
  },

  createSignedBackup(state) {
    const core = {
      schemaVersion: SCHEMA_VERSION,
      wallets: state.wallets,
      transactions: state.transactions,
      budgets: state.budgets,
      budgetRule: state.budgetRule,
      bills: state.bills,
      goals: state.goals,
    };
    return {
      ...core,
      app: 'MONEXA_V2',
      exportedAt: new Date().toISOString(),
      checksum: this.computeChecksum(core),
    };
  },

  migrateSchema(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const version = Number(raw.schemaVersion) || 1;
    const wallets = Array.isArray(raw.wallets) && raw.wallets.length > 0
      ? raw.wallets.map((w) => ({
          ...w,
          kind: w.kind || (w.type === 'credit' || w.type === 'debt' ? 'liability' : 'asset'),
        }))
      : MONEXA_CONFIG.defaultWallets;

    return {
      schemaVersion: SCHEMA_VERSION,
      wallets,
      transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
      budgets: raw.budgets && typeof raw.budgets === 'object' ? raw.budgets : { ...MONEXA_CONFIG.defaultBudgets },
      budgetRule: raw.budgetRule && typeof raw.budgetRule === 'object'
        ? raw.budgetRule
        : { presetId: 'classic', needs: 50, wants: 30, savings: 20 },
      bills: Array.isArray(raw.bills) ? raw.bills : Array.isArray(raw.recurringItems) ? raw.recurringItems : [],
      goals: Array.isArray(raw.goals) ? raw.goals : [],
      isDemoMode: Boolean(raw.isDemoMode),
      migratedFrom: version < SCHEMA_VERSION ? version : undefined,
    };
  },

  validateAndRestoreBackup(rawInput, existingTransactions = []) {
    let parsed = rawInput;
    if (typeof rawInput === 'string') {
      try {
        parsed = JSON.parse(rawInput);
      } catch {
        return { ok: false, error: 'JSON corrupt: gagal mem-parsing struktur file backup.' };
      }
    }
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.wallets)) {
      return { ok: false, error: 'Skema tidak valid: properti wallets dan transactions wajib berupa array.' };
    }

    // Jika file backup memiliki checksum, wajib diverifikasi ketat (tolak tampering!)
    if (typeof parsed.checksum === 'string' && parsed.checksum.trim() !== '') {
      const expected = this.computeChecksum(parsed);
      if (expected !== parsed.checksum.trim().toUpperCase()) {
        return {
          ok: false,
          error: `Checksum tidak cocok (diharapkan ${expected}, ditemukan ${parsed.checksum}). File mungkin rusak atau dimodifikasi.`,
        };
      }
    }

    // Validasi setiap transaksi & deduplikasi otomatis
    const existingIds = new Set((existingTransactions || []).map((t) => t.id));
    const seenIds = new Set();
    const seenSigs = new Set();
    const cleanTxs = [];
    let skippedDuplicates = 0;

    for (const tx of parsed.transactions) {
      const amt = Number(tx?.amount);
      if (
        !tx ||
        typeof tx.id !== 'string' ||
        !['income', 'expense', 'transfer'].includes(tx.type) ||
        !Number.isFinite(amt) ||
        amt <= 0 ||
        amt > SAFE_MAX_AMOUNT ||
        typeof tx.date !== 'string'
      ) {
        return { ok: false, error: 'Ditemukan entri transaksi tidak valid atau nominal di luar batas aman.' };
      }
      const sig = `${tx.date}|${tx.type}|${amt}|${tx.walletId}|${(tx.note || '').trim()}`;
      if (seenIds.has(tx.id) || seenSigs.has(sig) || existingIds.has(tx.id)) {
        skippedDuplicates += 1;
        continue;
      }
      seenIds.add(tx.id);
      seenSigs.add(sig);
      cleanTxs.push({ ...tx, amount: Math.round(amt) });
    }

    const migrated = this.migrateSchema({ ...parsed, transactions: cleanTxs, isDemoMode: false });
    return { ok: true, data: migrated, skippedDuplicates, error: '' };
  },
};

/* ============================================================================
 * 5. LIVE AUTOMATED 20-TEST UNIT VERIFICATION SUITE (`runEngineAuditSuite`)
 * ============================================================================ */

function runEngineAuditSuite() {
  const startAll = performance.now();
  const tests = [];

  const test = (id, category, name, fn) => {
    const t0 = performance.now();
    try {
      const detail = fn();
      tests.push({ id, category, name, passed: true, detail, ms: Math.max(0.01, performance.now() - t0) });
    } catch (err) {
      tests.push({ id, category, name, passed: false, detail: err.message || String(err), ms: Math.max(0.01, performance.now() - t0) });
    }
  };

  const assert = (cond, msg) => {
    if (!cond) throw new Error(msg);
  };

  // 1-5: Parser & Edge Cases
  test(1, 'Parser', 'Nominal nol ditolak secara aman', () => {
    const r = CashflowEngine.parseExpression('0');
    assert(!r.ok && r.value === 0, `Diharapkan ok:false, dapat ${JSON.stringify(r)}`);
    return 'Input "0" ditolak dengan pesan jelas.';
  });

  test(2, 'Parser', 'Input negatif ditolak secara aman', () => {
    const r1 = CashflowEngine.parseExpression('-50000');
    const r2 = CashflowEngine.parseExpression('10rb - 50rb');
    assert(!r1.ok && !r2.ok, 'Input negatif seharusnya ditolak');
    return 'Ekspresi negatif "-50000" & "10rb-50rb" ditolak.';
  });

  test(3, 'Parser', 'Input nominal sangat besar (>1e15) ditolak', () => {
    const huge = CashflowEngine.parseExpression('9999999999999999');
    const safe = CashflowEngine.parseExpression('500jt');
    assert(!huge.ok && safe.ok && safe.value === 500000000, 'Cap 1e15 gagal diterapkan');
    return 'Cap aman Rp 1 Kuadriliun aktif; 500jt = 500.000.000.';
  });

  test(4, 'Parser', 'Shorthand Indonesia & presedensi (* sebelum +)', () => {
    const a = CashflowEngine.parseExpression('50rb');
    const b = CashflowEngine.parseExpression('5jt');
    const c = CashflowEngine.parseExpression('500k');
    const d = CashflowEngine.parseExpression('50rb+25rb*2');
    const e = CashflowEngine.parseExpression('2,5jt');
    assert(a.value === 50000 && b.value === 5000000 && c.value === 500000 && d.value === 100000 && e.value === 2500000, 'Hasil shorthand salah');
    return '50rb+25rb*2 = 100.000; 2,5jt = 2.500.000.';
  });

  test(5, 'Parser', 'Input huruf tidak valid & pembagian nol ditolak', () => {
    const bad = CashflowEngine.parseExpression('abc123');
    const div0 = CashflowEngine.parseExpression('100000/0');
    assert(!bad.ok && !div0.ok, 'Invalid text / div-by-zero tidak tertangkap');
    return 'Teks acak & 100000/0 tertolak tanpa exception.';
  });

  // 6-11: Cashflow & Accounting Invariants
  test(6, 'Cashflow', 'Surplus nol terdeteksi sebagai IMPAS', () => {
    const txs = [
      { id: '1', type: 'income', amount: 1000000, category: 'salary', walletId: 'bank', date: '2026-11-01' },
      { id: '2', type: 'expense', amount: 1000000, category: 'food', walletId: 'bank', date: '2026-11-02' },
    ];
    const m = CashflowEngine.computePeriodMetrics(txs, [], '2026-11');
    assert(m.netCashflow === 0 && m.status === 'IMPAS', `Status salah: ${m.status}`);
    return 'Net Rp 0 → Status IMPAS.';
  });

  test(7, 'Cashflow', 'Pengeluaran > Pemasukan terdeteksi DEFISIT', () => {
    const txs = [
      { id: '1', type: 'income', amount: 1000000, category: 'salary', walletId: 'bank', date: '2026-11-01' },
      { id: '2', type: 'expense', amount: 1500000, category: 'food', walletId: 'bank', date: '2026-11-02' },
    ];
    const m = CashflowEngine.computePeriodMetrics(txs, [], '2026-11');
    assert(m.netCashflow === -500000 && m.status === 'DEFISIT', `Status salah: ${m.status}`);
    return 'Net -Rp 500.000 → Status DEFISIT.';
  });

  test(8, 'Cashflow', 'Transaksi kosong aman tanpa NaN', () => {
    const m = CashflowEngine.computePeriodMetrics([], [], '2026-11');
    assert(Number.isFinite(m.netCashflow) && Number.isFinite(m.savingsRate) && m.status === 'IMPAS', 'Ada NaN pada array kosong');
    return 'Array kosong → semua KPI 0 valid.';
  });

  test(9, 'Cashflow', 'Pembagian nol pada rasio tabungan & Debt-to-Asset', () => {
    const txs = [{ id: '1', type: 'expense', amount: 300000, category: 'food', walletId: 'cash', date: '2026-11-02' }];
    const m = CashflowEngine.computePeriodMetrics(txs, [], '2026-11');
    const nw = CashflowEngine.computeNetWorth([{ id: 'c', kind: 'asset', balance: 0 }]);
    assert(m.savingsRate === 0 && nw.debtToAssetRatio === 0, 'Div-by-zero bocor');
    return 'Income 0 → savingsRate 0%; Assets 0 → DAR 0%.';
  });

  test(10, 'Precision', 'Presisi pembulatan floating point', () => {
    const r = CashflowEngine.parseExpression('1.5jt * 3 + 0.1 * 1000 + 0.2 * 1000');
    assert(r.ok && r.value === 4500300, `Expected 4500300 got ${r.value}`);
    return '1.5jt*3 + 300 = tepat 4.500.300.';
  });

  test(11, 'Accounting', 'Netralitas Transfer Antar Dompet', () => {
    const wallets = [
      { id: 'bank', kind: 'asset', initialBalance: 5000000 },
      { id: 'invest', kind: 'asset', initialBalance: 1000000 },
    ];
    const txs = [{ id: 'tr1', type: 'transfer', amount: 2000000, walletId: 'bank', toWalletId: 'invest', date: '2026-11-05' }];
    const m = CashflowEngine.computePeriodMetrics(txs, [], '2026-11');
    const wb = CashflowEngine.computeWalletBalances(wallets, txs);
    assert(m.totalIncome === 0 && m.totalExpense === 0 && wb[0].balance === 3000000 && wb[1].balance === 3000000, 'Transfer mengganggu arus kas atau saldo');
    return 'Income=0, Expense=0; Bank 3jt, Invest 3jt.';
  });

  // 12-15: Quant Simulator Edge Cases
  test(12, 'Simulator', 'Return 0% menghasilkan pertumbuhan linear eksak', () => {
    const s = CashflowEngine.simulateWealth({ initialPrincipal: 1000000, monthlyContribution: 500000, annualReturnPct: 0, annualInflationPct: 0, years: 2 });
    assert(s.finalNominal === 13000000 && s.totalGain === 0, `Got ${s.finalNominal}`);
    return '1jt + (500rb × 24 bln) = tepat Rp 13.000.000.';
  });

  test(13, 'Simulator', 'Return negatif (-10%) terhitung tanpa NaN', () => {
    const s = CashflowEngine.simulateWealth({ initialPrincipal: 10000000, monthlyContribution: 0, annualReturnPct: -10, annualInflationPct: 0, years: 3 });
    assert(Number.isFinite(s.finalNominal) && s.finalNominal < 10000000 && s.finalNominal > 0, `Got ${s.finalNominal}`);
    return `Return -10%/thn → nilai menyusut aman ke ${CashflowEngine.formatIDR(s.finalNominal)}.`;
  });

  test(14, 'Simulator', 'Inflasi tinggi (15%) mendiskon Nilai Riil < Nominal', () => {
    const s = CashflowEngine.simulateWealth({ initialPrincipal: 10000000, monthlyContribution: 1000000, annualReturnPct: 6, annualInflationPct: 15, years: 5 });
    assert(s.finalReal < s.finalNominal && s.realLossToInflation > 0, 'Diskon inflasi gagal');
    return `Nominal ${CashflowEngine.formatIDR(s.finalNominal, { compact: true })} → Riil ${CashflowEngine.formatIDR(s.finalReal, { compact: true })}.`;
  });

  test(15, 'Simulator', 'Durasi 0 tahun mengembalikan modal awal persis', () => {
    const s = CashflowEngine.simulateWealth({ initialPrincipal: 7500000, monthlyContribution: 1000000, annualReturnPct: 12, annualInflationPct: 4, years: 0 });
    assert(s.points.length === 1 && s.finalNominal === 7500000 && s.finalReal === 7500000, 'Durasi 0 tahun salah');
    return 'Years=0 → 1 titik, Nominal=Riil=Rp 7.500.000.';
  });

  // 16-18: Storage Integrity & Security
  test(16, 'Storage', 'Restore JSON corrupt ditolak', () => {
    const res = StorageEngine.validateAndRestoreBackup('{invalid_json:::');
    assert(!res.ok, 'JSON corrupt seharusnya ditolak');
    return 'File rusak ditolak sebelum menyentuh state.';
  });

  test(17, 'Storage', 'Tampered checksum pada backup ditolak', () => {
    const seed = generateSeedData();
    const signed = StorageEngine.createSignedBackup(seed);
    const tampered = { ...signed, transactions: [{ ...signed.transactions[0], amount: 999999999 }] };
    const res = StorageEngine.validateAndRestoreBackup(tampered);
    assert(!res.ok && res.error.includes('Checksum'), 'Tampering tidak terdeteksi!');
    return 'Modifikasi 1 field memicu penolakan FNV-1a checksum.';
  });

  test(18, 'Storage', 'Deteksi & deduplikasi duplikat transaksi saat restore', () => {
    const dupTx = { id: 'tx-dup-1', type: 'expense', amount: 50000, category: 'food', walletId: 'cash', date: '2026-11-10', note: 'Kopi' };
    const payload = { schemaVersion: 2, wallets: MONEXA_CONFIG.defaultWallets, transactions: [dupTx, { ...dupTx }] };
    const res = StorageEngine.validateAndRestoreBackup(payload, []);
    assert(res.ok && res.data.transactions.length === 1 && res.skippedDuplicates === 1, 'Deduplikasi gagal');
    return '2 entri identik → 1 disimpan, 1 duplikat dilewati.';
  });

  // 19-20: Goals & Net Worth
  test(19, 'Goals', 'Target tabungan sudah tercapai (capped 100%, sisa 0)', () => {
    const g = CashflowEngine.computeGoalMetrics({ targetAmount: 5000000, currentAmount: 6500000, deadline: '2027-01-01' });
    assert(g.pct === 100 && g.remaining === 0 && g.isCompleted && g.requiredMonthly === 0, 'Goal selesai salah');
    return 'Current 6.5jt / Target 5jt → 100%, sisa Rp 0.';
  });

  test(20, 'NetWorth', 'Perhitungan Net Worth (Aset - Liabilitas) akurat', () => {
    const wallets = [
      { id: 'bank', kind: 'asset', initialBalance: 10000000 },
      { id: 'cc', kind: 'liability', initialBalance: 2000000 },
    ];
    const txs = [
      { id: 'e1', type: 'expense', amount: 500000, walletId: 'cc', date: '2026-11-05' }, // Utang CC naik ke 2.5jt
      { id: 't1', type: 'transfer', amount: 1000000, walletId: 'bank', toWalletId: 'cc', date: '2026-11-06' }, // Bank 9jt, CC turun ke 1.5jt
    ];
    const wb = CashflowEngine.computeWalletBalances(wallets, txs);
    const nw = CashflowEngine.computeNetWorth(wb);
    assert(nw.totalAssets === 9000000 && nw.totalLiabilities === 1500000 && nw.netWorth === 7500000, `NW salah: ${JSON.stringify(nw)}`);
    return 'Aset 9jt - Liabilitas 1.5jt = Net Worth Rp 7.500.000.';
  });

  const passedCount = tests.filter((t) => t.passed).length;
  return {
    tests,
    passedCount,
    totalCount: tests.length,
    totalMs: Math.max(0.1, performance.now() - startAll),
    timestamp: new Date().toLocaleTimeString('id-ID'),
  };
}

/* ============================================================================
 * 6. REACT ERROR BOUNDARY WITH SAFE RECOVERY UI
 * ============================================================================ */

class MonexaErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Terjadi kesalahan runtime tak terduga.' };
  }

  handleExportRaw = () => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY) || '{}';
      const blob = new Blob([raw], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `monexa-emergency-recovery-${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Abaikan jika browser memblokir storage
    }
  };

  handleSafeReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Abaikan
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#060913] text-slate-100 flex items-center justify-center p-5">
          <div className="max-w-md w-full rounded-3xl bg-[#0D1322] border border-rose-500/35 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-base font-bold text-white">MONEXA Safe Recovery Mode</h1>
                <p className="text-xs text-slate-400">Error Boundary melindungi data lokal Anda</p>
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs font-mono text-rose-300 break-words">
              {this.state.errorMessage}
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={this.handleExportRaw}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 hover:bg-cyan-500/30"
              >
                1. Ekspor Data Mentah (JSON Recovery)
              </button>
              <button
                type="button"
                onClick={this.handleSafeReset}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-200 border border-rose-500/30 hover:bg-rose-500/30"
              >
                2. Reset Aman & Muat Ulang Aplikasi
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================================================================
 * 7. UI PRIMITIVES & INTERACTIVE CUSTOM SVG CHARTS
 * ============================================================================ */

function CategoryIcon({ name, className = 'w-4 h-4' }) {
  switch (name) {
    case 'utensils': return <Utensils className={className} />;
    case 'car': return <Car className={className} />;
    case 'zap': return <Zap className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'graduation': return <GraduationCap className={className} />;
    case 'film': return <Film className={className} />;
    case 'shopping': return <ShoppingBag className={className} />;
    case 'target': return <Target className={className} />;
    case 'briefcase': return <Briefcase className={className} />;
    case 'laptop': return <Laptop className={className} />;
    case 'trending': return <TrendingUp className={className} />;
    case 'gift': return <Gift className={className} />;
    case 'transfer': return <ArrowLeftRight className={className} />;
    case 'banknote': return <Banknote className={className} />;
    case 'landmark': return <Landmark className={className} />;
    case 'wallet': return <Wallet className={className} />;
    case 'creditcard': return <CreditCard className={className} />;
    case 'shield': return <Shield className={className} />;
    case 'sparkles': return <Sparkles className={className} />;
    default: return <MoreHorizontal className={className} />;
  }
}

function MoneyValue({ value, privacyMode, compact = false, showSign = false, className = '' }) {
  return (
    <span
      className={`tabular-nums transition-all duration-200 ${privacyMode ? 'blur-[7px] select-none opacity-80' : ''} ${className}`}
    >
      {CashflowEngine.formatIDR(value, { compact, showSign })}
    </span>
  );
}

function Cashflow6MonthChart({ series, privacyMode }) {
  const [activeIdx, setActiveIdx] = useState(series.length - 1);
  const width = 620;
  const height = 240;
  const padL = 54;
  const padR = 16;
  const padT = 20;
  const padB = 32;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = Math.max(1000000, ...series.map((s) => Math.max(s.income, s.expense, Math.abs(s.net))));
  const minVal = Math.min(0, ...series.map((s) => s.net));
  const range = Math.max(1, maxVal - minVal);
  const yOf = (val) => padT + ((maxVal - val) / range) * chartH;
  const zeroY = yOf(0);
  const groupW = chartW / Math.max(1, series.length);
  const barW = Math.min(20, groupW * 0.24);
  const netPoints = series.map((s, idx) => `${padL + idx * groupW + groupW / 2},${yOf(s.net)}`).join(' ');
  const active = series[Math.min(activeIdx, series.length - 1)] || series[series.length - 1];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-3.5 text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Masuk</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-rose-400" /> Keluar</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-cyan-400" /> Net</span>
        </div>
        {active && (
          <div className="flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-white/10">
            <span className="font-semibold text-white">{active.fullLabel}:</span>
            <span className="text-emerald-400">+<MoneyValue value={active.income} privacyMode={privacyMode} compact /></span>
            <span className="text-rose-400">-<MoneyValue value={active.expense} privacyMode={privacyMode} compact /></span>
            <span className={`font-bold ${active.net >= 0 ? 'text-cyan-300' : 'text-rose-300'}`}>
              <MoneyValue value={active.net} privacyMode={privacyMode} compact showSign />
            </span>
          </div>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none" role="img" aria-label="Grafik Arus Kas 6 Bulan">
        <defs>
          <linearGradient id="v2IncGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.3" />
          </linearGradient>
          <linearGradient id="v2ExpGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#E11D48" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const val = minVal + range * (1 - t);
          const y = padT + t * chartH;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748B" fontSize="10" className="tabular-nums">
                {privacyMode ? '•••' : CashflowEngine.formatIDR(val, { compact: true, hidePrefix: true })}
              </text>
            </g>
          );
        })}

        <line x1={padL} y1={zeroY} x2={width - padR} y2={zeroY} stroke="rgba(148,163,184,0.35)" strokeWidth="1" />

        {series.map((s, idx) => {
          const cx = padL + idx * groupW + groupW / 2;
          const incTop = yOf(s.income);
          const expTop = yOf(s.expense);
          const isSel = idx === activeIdx;
          return (
            <g key={s.monthKey} className="cursor-pointer" onMouseEnter={() => setActiveIdx(idx)} onClick={() => setActiveIdx(idx)}>
              <rect
                x={padL + idx * groupW + 4}
                y={padT - 4}
                width={groupW - 8}
                height={chartH + 8}
                rx="10"
                fill={isSel ? 'rgba(56,189,248,0.08)' : 'transparent'}
                stroke={isSel ? 'rgba(56,189,248,0.22)' : 'transparent'}
              />
              <rect x={cx - barW - 2.5} y={incTop} width={barW} height={Math.max(2, zeroY - incTop)} rx="4" fill="url(#v2IncGrad)" opacity={isSel ? 1 : 0.72} />
              <rect x={cx + 2.5} y={expTop} width={barW} height={Math.max(2, zeroY - expTop)} rx="4" fill="url(#v2ExpGrad)" opacity={isSel ? 1 : 0.72} />
              <text x={cx} y={height - 8} textAnchor="middle" fill={isSel ? '#F8FAFC' : '#94A3B8'} fontWeight={isSel ? '600' : '400'} fontSize="11">
                {s.label}
              </text>
            </g>
          );
        })}

        <polyline fill="none" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" points={netPoints} />
        {series.map((s, idx) => {
          const cx = padL + idx * groupW + groupW / 2;
          const cy = yOf(s.net);
          const isSel = idx === activeIdx;
          return (
            <circle
              key={`dot-${s.monthKey}`}
              cx={cx}
              cy={cy}
              r={isSel ? 5 : 3.2}
              fill={s.net >= 0 ? '#22D3EE' : '#FB7185'}
              stroke="#060913"
              strokeWidth="2"
              className="cursor-pointer"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
            />
          );
        })}
      </svg>
    </div>
  );
}

function CategoryDonutChart({ breakdown, totalExpense, privacyMode }) {
  const [hoveredId, setHoveredId] = useState(null);
  const active = breakdown.find((b) => b.id === hoveredId) || null;
  const size = 180;
  const strokeW = 22;
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  if (breakdown.length === 0 || totalExpense <= 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <PieChart className="w-8 h-8 text-slate-600 mb-2" />
        <p className="text-xs text-slate-400">Belum ada pengeluaran pada periode ini</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative flex-shrink-0">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" role="img" aria-label="Distribusi Pengeluaran">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeW} />
          {breakdown.map((item) => {
            const len = (item.pct / 100) * circ;
            const dashOffset = -offset;
            offset += len;
            const isHov = hoveredId === item.id;
            return (
              <circle
                key={item.id}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={item.color}
                strokeWidth={isHov ? strokeW + 5 : strokeW}
                strokeDasharray={`${Math.max(2, len - 2)} ${circ}`}
                strokeDashoffset={dashOffset}
                className="cursor-pointer transition-all duration-200"
                opacity={hoveredId && !isHov ? 0.35 : 1}
                onMouseEnter={() => setHoveredId(item.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => setHoveredId(isHov ? null : item.id)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 truncate max-w-[105px]">
            {active ? active.label : 'Total Keluar'}
          </span>
          <span className="text-sm font-bold text-white mt-0.5">
            <MoneyValue value={active ? active.amount : totalExpense} privacyMode={privacyMode} compact />
          </span>
          {active && <span className="text-[11px] font-semibold text-cyan-300 tabular-nums">{CashflowEngine.formatPct(active.pct)}</span>}
        </div>
      </div>

      <div className="flex-1 w-full space-y-1.5 max-h-[196px] overflow-y-auto pr-1 custom-scroll">
        {breakdown.map((item) => {
          const isHov = hoveredId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setHoveredId(isHov ? null : item.id)}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left transition-all ${
                isHov ? 'bg-white/10 border border-white/15' : 'bg-white/[0.02] border border-transparent hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-slate-200 truncate">{item.label}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 text-xs">
                <span className="text-slate-400 tabular-nums">{CashflowEngine.formatPct(item.pct)}</span>
                <span className="font-semibold text-white"><MoneyValue value={item.amount} privacyMode={privacyMode} compact /></span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function HealthScoreGauge({ health }) {
  const size = 152;
  const strokeW = 13;
  const r = (size - strokeW) / 2;
  const circ = 2 * Math.PI * r;
  const arcLen = circ * (240 / 360);
  const progLen = arcLen * (health.totalScore / 100);

  return (
    <div className="flex flex-col md:flex-row items-center gap-5">
      <div className="relative flex-shrink-0 flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[150deg]" role="img" aria-label={`Skor Kesehatan Finansial ${health.totalScore}`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={strokeW} strokeDasharray={`${arcLen} ${circ}`} strokeLinecap="round" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={health.gradeColor}
            strokeWidth={strokeW}
            strokeDasharray={`${progLen} ${circ}`}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 8px ${health.gradeColor}66)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="text-3xl font-extrabold text-white tabular-nums">{health.totalScore}</span>
          <span className="text-[10px] text-slate-400">dari 100</span>
          <span className="text-[11px] font-bold mt-1 px-2.5 py-0.5 rounded-full" style={{ backgroundColor: `${health.gradeColor}20`, color: health.gradeColor }}>
            {health.grade}
          </span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-2">
        {health.pillars.map((p) => {
          const pct = p.max > 0 ? (p.score / p.max) * 100 : 0;
          return (
            <div key={p.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">{p.label}</span>
                <span className="tabular-nums font-semibold text-white">
                  {p.metric} <span className="text-slate-500">({p.score}/{p.max})</span>
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: pct >= 75 ? '#10B981' : pct >= 50 ? '#38BDF8' : '#F59E0B' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WealthProjectionChart({ projection, privacyMode }) {
  const { points } = projection;
  const [activeIdx, setActiveIdx] = useState(points.length - 1);

  useEffect(() => {
    setActiveIdx(points.length - 1);
  }, [points.length]);

  const width = 640;
  const height = 250;
  const padL = 62;
  const padR = 18;
  const padT = 20;
  const padB = 32;
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;

  const maxVal = Math.max(1000000, ...points.map((p) => Math.max(p.nominal, p.contributed)));
  const xOf = (idx) => (points.length <= 1 ? padL + chartW / 2 : padL + (idx / (points.length - 1)) * chartW);
  const yOf = (val) => padT + ((maxVal - val) / Math.max(1, maxVal)) * chartH;

  const nominalPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.nominal)}`).join(' ');
  const nominalArea = points.length > 1 ? `${nominalPath} L ${xOf(points.length - 1)} ${padT + chartH} L ${xOf(0)} ${padT + chartH} Z` : '';
  const realPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.real)}`).join(' ');
  const contribPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i)} ${yOf(p.contributed)}`).join(' ');
  const curIdx = Math.min(activeIdx, points.length - 1);
  const cur = points[curIdx] || points[0];
  const labelStep = Math.max(1, Math.ceil(points.length / 8));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3.5 text-slate-300">
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-emerald-400" /> Nominal</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 border-t-2 border-dashed border-cyan-400" /> Riil (Pasca Inflasi)</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 border-t-2 border-dotted border-slate-400" /> Pokok Disetor</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-white/10">
          <span className="font-semibold text-white">Thn {cur.year}:</span>
          <span className="text-emerald-400">Nom <MoneyValue value={cur.nominal} privacyMode={privacyMode} compact /></span>
          <span className="text-cyan-300">Riil <MoneyValue value={cur.real} privacyMode={privacyMode} compact /></span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto select-none" role="img" aria-label="Kurva Proyeksi Kekayaan">
        <defs>
          <linearGradient id="v2WealthArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((t, i) => {
          const val = maxVal * (1 - t);
          const y = padT + t * chartH;
          return (
            <g key={i}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fill="#64748B" fontSize="10" className="tabular-nums">
                {privacyMode ? '•••' : CashflowEngine.formatIDR(val, { compact: true, hidePrefix: true })}
              </text>
            </g>
          );
        })}

        {nominalArea && <path d={nominalArea} fill="url(#v2WealthArea)" />}
        {points.length > 1 && <path d={contribPath} fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="2 4" />}
        {points.length > 1 && <path d={realPath} fill="none" stroke="#22D3EE" strokeWidth="2.3" strokeDasharray="6 4" />}
        {points.length > 1 && <path d={nominalPath} fill="none" stroke="#10B981" strokeWidth="2.6" strokeLinecap="round" />}

        <line x1={xOf(curIdx)} y1={padT} x2={xOf(curIdx)} y2={padT + chartH} stroke="rgba(255,255,255,0.2)" strokeDasharray="3 3" />

        {points.map((p, idx) => {
          const cx = xOf(idx);
          const isSel = idx === curIdx;
          const showLabel = idx === 0 || idx === points.length - 1 || idx % labelStep === 0;
          return (
            <g key={p.year} className="cursor-pointer" onMouseEnter={() => setActiveIdx(idx)} onClick={() => setActiveIdx(idx)}>
              <rect x={cx - Math.max(8, chartW / Math.max(1, points.length) / 2)} y={padT} width={Math.max(16, chartW / Math.max(1, points.length))} height={chartH + 22} fill="transparent" />
              {(isSel || points.length <= 12) && (
                <>
                  <circle cx={cx} cy={yOf(p.nominal)} r={isSel ? 5.5 : 2.8} fill="#10B981" stroke="#060913" strokeWidth="1.8" />
                  <circle cx={cx} cy={yOf(p.real)} r={isSel ? 4.5 : 2.4} fill="#22D3EE" stroke="#060913" strokeWidth="1.5" />
                </>
              )}
              {showLabel && (
                <text x={cx} y={height - 8} textAnchor="middle" fill={isSel ? '#FFFFFF' : '#94A3B8'} fontWeight={isSel ? '600' : '400'} fontSize="10">
                  T{p.year}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ============================================================================
 * 8. MODALS (TRANSACTION CRUD, ADD WALLET, PWA GUIDE, RESET DATA)
 * ============================================================================ */

function TransactionModal({ isOpen, onClose, onSave, editingTx, wallets, currentMetrics, privacyMode, selectedPeriod, defaultType = 'expense' }) {
  const [type, setType] = useState(defaultType);
  const [rawAmount, setRawAmount] = useState('');
  const [category, setCategory] = useState('food');
  const [bucket, setBucket] = useState('needs');
  const [walletId, setWalletId] = useState('ewallet');
  const [toWalletId, setToWalletId] = useState('invest');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (editingTx) {
      setType(editingTx.type);
      setRawAmount(String(editingTx.amount));
      setCategory(editingTx.category);
      setBucket(editingTx.bucket || 'needs');
      setWalletId(editingTx.walletId);
      setToWalletId(editingTx.toWalletId || wallets.find((w) => w.id !== editingTx.walletId)?.id || 'invest');
      setDate(editingTx.date);
      setNote(editingTx.note || '');
      setIsRecurring(Boolean(editingTx.isRecurring));
    } else {
      setType(defaultType);
      setRawAmount('');
      setCategory(defaultType === 'income' ? 'salary' : defaultType === 'transfer' ? 'savings_alloc' : 'food');
      setBucket(defaultType === 'expense' ? 'needs' : defaultType === 'income' ? 'income' : 'savings');
      setWalletId(wallets[1]?.id || wallets[0]?.id || 'bank');
      setToWalletId(wallets[3]?.id || wallets[0]?.id || 'invest');
      const todayKey = getMonthKey(new Date());
      setDate(selectedPeriod === 'ALL' || selectedPeriod === todayKey ? new Date().toISOString().slice(0, 10) : makeDateInMonth(selectedPeriod, 15));
      setNote('');
      setIsRecurring(false);
    }
  }, [isOpen, editingTx, wallets, selectedPeriod, defaultType]);

  const handleTypeChange = (next) => {
    setType(next);
    setErrorMsg('');
    if (next === 'expense') { setCategory('food'); setBucket('needs'); }
    else if (next === 'income') { setCategory('salary'); setBucket('income'); }
    else {
      setCategory('savings_alloc');
      setBucket('savings');
      if (toWalletId === walletId) {
        const alt = wallets.find((w) => w.id !== walletId);
        if (alt) setToWalletId(alt.id);
      }
    }
  };

  const parsed = useMemo(() => CashflowEngine.parseExpression(rawAmount), [rawAmount]);

  const projectedImpact = useMemo(() => {
    let baseNet = currentMetrics.netCashflow;
    const activePeriod = currentMetrics.periodKey;
    const isAll = activePeriod === 'ALL';
    if (editingTx && (isAll || (editingTx.date || '').startsWith(activePeriod))) {
      if (editingTx.type === 'income') baseNet -= editingTx.amount;
      if (editingTx.type === 'expense') baseNet += editingTx.amount;
    }
    const matchesPeriod = isAll || (date || '').startsWith(activePeriod);
    if (!parsed.ok || !matchesPeriod || type === 'transfer') {
      return { matchesPeriod, nextNet: baseNet, nextStatus: baseNet > 0 ? 'SURPLUS' : baseNet < 0 ? 'DEFISIT' : 'IMPAS' };
    }
    const nextNet = baseNet + (type === 'income' ? parsed.value : -parsed.value);
    return { matchesPeriod, nextNet, nextStatus: nextNet > 0 ? 'SURPLUS' : nextNet < 0 ? 'DEFISIT' : 'IMPAS' };
  }, [currentMetrics, editingTx, parsed, type, date]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!parsed.ok) { setErrorMsg(parsed.error); return; }
    if (!date) { setErrorMsg('Tanggal transaksi wajib diisi.'); return; }
    if (type === 'transfer' && walletId === toWalletId) { setErrorMsg('Dompet asal dan tujuan tidak boleh sama.'); return; }
    onSave({
      id: editingTx ? editingTx.id : `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      amount: parsed.value,
      category: type === 'transfer' ? 'savings_alloc' : category,
      bucket: type === 'expense' ? bucket : type === 'income' ? 'income' : 'savings',
      walletId,
      toWalletId: type === 'transfer' ? toWalletId : undefined,
      date,
      note: note.trim() || (type === 'transfer' ? 'Transfer Antar Dompet' : CashflowEngine.getCategoryMeta(type, category).label),
      isRecurring,
    });
    onClose();
  };

  if (!isOpen) return null;
  const activeCats = type === 'income' ? MONEXA_CONFIG.incomeCategories : MONEXA_CONFIG.expenseCategories;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingTx ? 'Edit Transaksi' : 'Catat Transaksi'}
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0D1322] border border-white/10 shadow-2xl custom-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0D1322]/95 backdrop-blur-md border-b border-white/10">
          <div>
            <h2 className="text-base font-bold text-white">{editingTx ? 'Edit Transaksi' : 'Catat Transaksi Cepat'}</h2>
            <p className="text-xs text-slate-400">Mendukung ekspresi matematika: 50rb+25rb*2, 2,5jt</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup modal" className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-950 border border-white/10">
            {[
              { id: 'expense', label: 'Pengeluaran', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
              { id: 'income', label: 'Pemasukan', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
              { id: 'transfer', label: 'Transfer', cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTypeChange(t.id)}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${type === t.id ? t.cls : 'border-transparent text-slate-400 hover:text-slate-200'}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label className="text-slate-300 font-medium">Nominal / Ekspresi Matematika</label>
              {parsed.ok && <span className="text-emerald-400 font-bold tabular-nums">= {CashflowEngine.formatIDR(parsed.value)}</span>}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">Rp</span>
              <input
                type="text"
                value={rawAmount}
                onChange={(e) => { setRawAmount(e.target.value); setErrorMsg(''); }}
                placeholder="Contoh: 50rb+25rb*2 atau 1.5jt"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-950 border border-white/10 focus:border-cyan-400/60 focus:outline-none text-lg font-bold text-white tabular-nums placeholder:text-slate-600"
                autoFocus
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {MONEXA_CONFIG.quickNominalPresets.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => { setRawAmount(String((parsed.ok ? parsed.value : 0) + v)); setErrorMsg(''); }}
                  className="px-2.5 py-1 rounded-xl text-xs font-medium bg-white/[0.04] hover:bg-white/10 text-slate-300 border border-white/10 tabular-nums"
                >
                  +{v / 1000}rb
                </button>
              ))}
              {rawAmount && (
                <button type="button" onClick={() => setRawAmount('')} className="px-2.5 py-1 rounded-xl text-xs font-medium bg-rose-500/15 text-rose-300 border border-rose-500/25">
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="text-slate-300 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              {type === 'transfer' ? 'Transfer bersifat balance-neutral (tidak mengubah Surplus/Defisit).' : 'Pratinjau Dampak Arus Kas:'}
            </span>
            {type !== 'transfer' && projectedImpact.matchesPeriod && (
              <span
                className={`px-2.5 py-1 rounded-full font-bold tabular-nums flex-shrink-0 ${
                  projectedImpact.nextStatus === 'SURPLUS'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : projectedImpact.nextStatus === 'DEFISIT'
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-slate-700/50 text-slate-200 border border-white/10'
                }`}
              >
                {projectedImpact.nextStatus} <MoneyValue value={projectedImpact.nextNet} privacyMode={privacyMode} showSign />
              </span>
            )}
          </div>

          {type !== 'transfer' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Kategori</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeCats.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => { setCategory(cat.id); if (type === 'expense') setBucket(cat.bucket); }}
                    className={`flex items-center gap-2 p-2 rounded-xl text-xs font-medium border text-left transition-all ${
                      category === cat.id ? 'bg-white/10 border-cyan-400/60 text-white' : 'bg-white/[0.02] border-white/5 text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${cat.color}25`, color: cat.color }}>
                      <CategoryIcon name={cat.icon} className="w-3.5 h-3.5" />
                    </span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {type === 'expense' && (
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'needs', label: 'Kebutuhan' },
                { id: 'wants', label: 'Keinginan' },
                { id: 'savings', label: 'Tabungan' },
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBucket(b.id)}
                  className={`py-2 rounded-xl text-xs font-semibold border ${
                    bucket === b.id ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-white/[0.02] border-white/10 text-slate-400'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-slate-300">{type === 'transfer' ? 'Dari Dompet' : 'Dompet / Rekening'}</label>
              <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none">
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name} ({w.kind === 'liability' ? 'Liabilitas' : 'Aset'})</option>
                ))}
              </select>
            </div>
            {type === 'transfer' ? (
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Ke Dompet Tujuan</label>
                <select value={toWalletId} onChange={(e) => setToWalletId(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none">
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>{w.name} ({w.kind === 'liability' ? 'Liabilitas' : 'Aset'})</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-xs text-slate-300">Tanggal</label>
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none" />
              </div>
            )}
          </div>

          {type === 'transfer' && (
            <div className="space-y-1">
              <label className="text-xs text-slate-300">Tanggal Transfer</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:outline-none" />
            </div>
          )}

          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Catatan (mis. Makan siang, Bayar tagihan CC...)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white placeholder:text-slate-600 focus:border-cyan-400/60 focus:outline-none"
          />

          {errorMsg && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-200">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button type="submit" className="w-full py-3 rounded-2xl font-bold text-sm text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:brightness-110 transition-all">
            {editingTx ? 'Simpan Perubahan' : 'Simpan & Kalkulasi Otomatis'}
          </button>
        </form>
      </div>
    </div>
  );
}

function InstallPWAModal({ isOpen, onClose }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-3xl bg-[#0D1322] border border-white/10 p-5 space-y-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white">Panduan Install MONEXA V2 (PWA)</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-xl bg-white/5 text-slate-300"><X className="w-4 h-4" /></button>
        </div>
        <div className="space-y-3 text-xs text-slate-300">
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
            <p className="font-bold text-emerald-300">Android (Chrome / Edge)</p>
            <p>Buka URL HTTPS hasil deploy (Vercel/Netlify) → Ketuk menu (⋮) → pilih <strong>"Install app"</strong> atau <strong>"Tambahkan ke Layar Utama"</strong>.</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
            <p className="font-bold text-cyan-300">iOS / iPhone (Safari)</p>
            <p>Buka di Safari → Ketuk tombol <strong>Share</strong> → gulir ke bawah → pilih <strong>"Add to Home Screen"</strong>.</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
            <p className="font-bold text-purple-300">Desktop (Windows / macOS)</p>
            <p>Klik ikon <strong>Install</strong> di ujung kanan address bar Chrome/Edge agar terbuka sebagai jendela aplikasi standalone.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. MAIN MONEXA V2 APPLICATION SHELL
 * ============================================================================ */

function MonexaAppCore() {
  const [appState, setAppState] = useState(() => {
    try {
      const savedV2 = window.localStorage.getItem(STORAGE_KEY);
      if (savedV2) {
        const migrated = StorageEngine.migrateSchema(JSON.parse(savedV2));
        if (migrated) return migrated;
      }
      const savedV1 = window.localStorage.getItem(LEGACY_V1_STORAGE_KEY);
      if (savedV1) {
        const migrated = StorageEngine.migrateSchema(JSON.parse(savedV1));
        if (migrated) return migrated;
      }
    } catch {
      // Fallback aman ke seed data
    }
    return generateSeedData();
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(() => getMonthKey(new Date()));

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txDefaultType, setTxDefaultType] = useState('expense');
  const [editingTx, setEditingTx] = useState(null);
  const [pwaModalOpen, setPwaModalOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [newBillModalOpen, setNewBillModalOpen] = useState(false);
  const [newGoalModalOpen, setNewGoalModalOpen] = useState(false);
  const [depositGoal, setDepositGoal] = useState(null);

  // Form states
  const [walletForm, setWalletForm] = useState({ name: '', kind: 'asset', type: 'bank', initialBalance: '0', color: '#38BDF8' });
  const [billForm, setBillForm] = useState({ name: '', type: 'expense', amount: '', category: 'bills', walletId: 'bank', dueDay: 15 });
  const [goalForm, setGoalForm] = useState({ name: '', targetAmount: '', currentAmount: '0', deadline: `${shiftMonthKey(getMonthKey(), 6)}-01`, color: '#10B981' });
  const [depositAmount, setDepositAmount] = useState('');
  const [editingCapCat, setEditingCapCat] = useState(null);
  const [editingCapVal, setEditingCapVal] = useState('');

  // Ledger filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterWallet, setFilterWallet] = useState('all');
  const searchInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Simulator controls
  const [simUseCustomModal, setSimUseCustomModal] = useState(false);
  const [simModalAwal, setSimModalAwal] = useState(25000000);
  const [simUseCustomSaving, setSimUseCustomSaving] = useState(false);
  const [simMonthlySaving, setSimMonthlySaving] = useState(3500000);
  const [simReturnPct, setSimReturnPct] = useState(10);
  const [simInflationPct, setSimInflationPct] = useState(3.5);
  const [simYears, setSimYears] = useState(10);

  // Live Audit Runner state
  const [auditReport, setAuditReport] = useState(() => runEngineAuditSuite());

  // Undo Toast (6s)
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch {
      // Abaikan jika quota storage penuh
    }
  }, [appState]);

  useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);

  const showToast = useCallback((message, variant = 'success', undoAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, variant, undoAction });
    toastTimerRef.current = setTimeout(() => setToast(null), 6000);
  }, []);

  // Global Keyboard Shortcuts: N (new tx), / (focus search), P (privacy), Esc (close modals)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setTxModalOpen(false);
        setPwaModalOpen(false);
        setWalletModalOpen(false);
        setNewBillModalOpen(false);
        setNewGoalModalOpen(false);
        setDepositGoal(null);
        return;
      }
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setEditingTx(null);
        setTxDefaultType('expense');
        setTxModalOpen(true);
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        setPrivacyMode((v) => !v);
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveTab('transactions');
        setTimeout(() => searchInputRef.current?.focus(), 60);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /* -------------------- PURE DERIVED METRICS -------------------- */

  const walletBalances = useMemo(
    () => CashflowEngine.computeWalletBalances(appState.wallets, appState.transactions),
    [appState.wallets, appState.transactions]
  );

  const netWorth = useMemo(() => CashflowEngine.computeNetWorth(walletBalances), [walletBalances]);

  const metrics = useMemo(
    () => CashflowEngine.computePeriodMetrics(appState.transactions, appState.bills, selectedPeriod, appState.budgets),
    [appState.transactions, appState.bills, selectedPeriod, appState.budgets]
  );

  const ruleAnalysis = useMemo(
    () => CashflowEngine.computeBudgetRuleAnalysis(appState.transactions, selectedPeriod, metrics.totalIncome, appState.budgetRule),
    [appState.transactions, selectedPeriod, metrics.totalIncome, appState.budgetRule]
  );

  const budgetEnvelopes = useMemo(
    () => CashflowEngine.computeBudgetEnvelopes(appState.transactions, appState.budgets, selectedPeriod),
    [appState.transactions, appState.budgets, selectedPeriod]
  );

  const categoryBreakdown = useMemo(
    () => CashflowEngine.computeCategoryBreakdown(appState.transactions, selectedPeriod),
    [appState.transactions, selectedPeriod]
  );

  const sixMonthSeries = useMemo(
    () => CashflowEngine.compute6MonthSeries(appState.transactions, selectedPeriod),
    [appState.transactions, selectedPeriod]
  );

  const healthScore = useMemo(
    () => CashflowEngine.computeHealthScore(metrics, netWorth, budgetEnvelopes, ruleAnalysis, sixMonthSeries),
    [metrics, netWorth, budgetEnvelopes, ruleAnalysis, sixMonthSeries]
  );

  const effectiveSimModal = simUseCustomModal ? simModalAwal : Math.max(0, netWorth.netWorth);
  const effectiveSimSaving = simUseCustomSaving ? simMonthlySaving : Math.max(0, metrics.netCashflow);

  const wealthProjection = useMemo(
    () =>
      CashflowEngine.simulateWealth({
        initialPrincipal: effectiveSimModal,
        monthlyContribution: effectiveSimSaving,
        annualReturnPct: simReturnPct,
        annualInflationPct: simInflationPct,
        years: simYears,
        avgMonthlyExpense: Math.max(1000000, healthScore.avgMonthlyExpense),
      }),
    [effectiveSimModal, effectiveSimSaving, simReturnPct, simInflationPct, simYears, healthScore.avgMonthlyExpense]
  );

  const liveChecksum = useMemo(() => StorageEngine.computeChecksum(appState), [appState]);
  const storageSizeKB = useMemo(() => (new Blob([JSON.stringify(appState)]).size / 1024).toFixed(1), [appState]);
  const walletMap = useMemo(() => Object.fromEntries(walletBalances.map((w) => [w.id, w])), [walletBalances]);

  const filteredTxs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appState.transactions
      .filter((tx) => {
        if (selectedPeriod !== 'ALL' && !(tx.date || '').startsWith(selectedPeriod)) return false;
        if (filterType !== 'all' && tx.type !== filterType) return false;
        if (filterCategory !== 'all' && tx.category !== filterCategory) return false;
        if (filterWallet !== 'all' && tx.walletId !== filterWallet && tx.toWalletId !== filterWallet) return false;
        if (q) {
          const cat = CashflowEngine.getCategoryMeta(tx.type, tx.category).label.toLowerCase();
          if (!(tx.note || '').toLowerCase().includes(q) && !cat.includes(q) && !String(tx.amount).includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || b.id.localeCompare(a.id));
  }, [appState.transactions, selectedPeriod, filterType, filterCategory, filterWallet, searchQuery]);

  /* -------------------- HANDLERS -------------------- */

  const handleSaveTx = (txData) => {
    setAppState((prev) => {
      const exists = prev.transactions.some((t) => t.id === txData.id);
      return {
        ...prev,
        transactions: exists ? prev.transactions.map((t) => (t.id === txData.id ? txData : t)) : [txData, ...prev.transactions],
        isDemoMode: false,
      };
    });
    showToast(editingTx ? 'Transaksi diperbarui.' : 'Transaksi tercatat & arus kas dihitung ulang.');
    setEditingTx(null);
  };

  const handleDeleteTx = (tx) => {
    setAppState((prev) => ({ ...prev, transactions: prev.transactions.filter((t) => t.id !== tx.id) }));
    showToast(`"${tx.note}" dihapus.`, 'info', () => {
      setAppState((prev) => (prev.transactions.some((t) => t.id === tx.id) ? prev : { ...prev, transactions: [tx, ...prev.transactions] }));
      setToast(null);
    });
  };

  const handleAddWallet = (e) => {
    e.preventDefault();
    if (!walletForm.name.trim()) { showToast('Nama dompet wajib diisi.', 'error'); return; }
    const balParsed = walletForm.initialBalance.trim() === '0' || walletForm.initialBalance.trim() === ''
      ? { ok: true, value: 0 }
      : CashflowEngine.parseExpression(walletForm.initialBalance);
    if (!balParsed.ok) { showToast(balParsed.error, 'error'); return; }

    const newW = {
      id: `w-${Date.now()}`,
      name: walletForm.name.trim(),
      kind: walletForm.kind,
      type: walletForm.type,
      initialBalance: balParsed.value,
      color: walletForm.color,
      icon: walletForm.kind === 'liability' ? 'creditcard' : walletForm.type === 'bank' ? 'landmark' : walletForm.type === 'investment' ? 'trending' : 'wallet',
    };
    setAppState((prev) => ({ ...prev, wallets: [...prev.wallets, newW], isDemoMode: false }));
    setWalletForm({ name: '', kind: 'asset', type: 'bank', initialBalance: '0', color: '#38BDF8' });
    setWalletModalOpen(false);
    showToast(`Dompet "${newW.name}" ditambahkan ke Net Worth.`);
  };

  const handleUpdateCustomBudgetRule = (field, rawVal) => {
    const val = Math.max(0, Math.min(100, Number(rawVal) || 0));
    setAppState((prev) => {
      const cur = prev.budgetRule || { needs: 50, wants: 30, savings: 20 };
      const rem = 100 - val;
      const others = ['needs', 'wants', 'savings'].filter((k) => k !== field);
      const sumOthers = cur[others[0]] + cur[others[1]];
      let o1 = sumOthers > 0 ? Math.round((cur[others[0]] / sumOthers) * rem) : Math.floor(rem / 2);
      const o2 = rem - o1;
      return {
        ...prev,
        budgetRule: { presetId: 'custom', [field]: val, [others[0]]: o1, [others[1]]: o2 },
      };
    });
  };

  const handlePayBill = (bill) => {
    const targetMonth = selectedPeriod === 'ALL' ? getMonthKey(new Date()) : selectedPeriod;
    if ((bill.paidMonths || []).includes(targetMonth)) return;
    const newTx = {
      id: `tx-bill-${Date.now()}`,
      type: bill.type,
      amount: bill.amount,
      category: bill.category,
      bucket: bill.type === 'expense' ? CashflowEngine.getCategoryMeta('expense', bill.category).bucket : 'income',
      walletId: bill.walletId,
      date: makeDateInMonth(targetMonth, bill.dueDay),
      note: `${bill.name} (Tagihan Rutin)`,
      isRecurring: true,
    };
    setAppState((prev) => ({
      ...prev,
      transactions: [newTx, ...prev.transactions],
      bills: prev.bills.map((b) => (b.id === bill.id ? { ...b, paidMonths: [...(b.paidMonths || []), targetMonth] } : b)),
      isDemoMode: false,
    }));
    showToast(`${bill.name} lunas & tercatat otomatis ke Buku Kas.`);
  };

  const handleAddBill = (e) => {
    e.preventDefault();
    const parsed = CashflowEngine.parseExpression(billForm.amount);
    if (!billForm.name.trim() || !parsed.ok) { showToast(parsed.error || 'Nama tagihan wajib diisi.', 'error'); return; }
    setAppState((prev) => ({
      ...prev,
      bills: [
        ...prev.bills,
        { id: `bill-${Date.now()}`, name: billForm.name.trim(), type: billForm.type, amount: parsed.value, category: billForm.category, walletId: billForm.walletId, dueDay: Math.max(1, Math.min(28, Number(billForm.dueDay) || 1)), paidMonths: [] },
      ],
      isDemoMode: false,
    }));
    setNewBillModalOpen(false);
    setBillForm({ name: '', type: 'expense', amount: '', category: 'bills', walletId: 'bank', dueDay: 15 });
    showToast('Jadwal tagihan rutin ditambahkan.');
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    const tParsed = CashflowEngine.parseExpression(goalForm.targetAmount);
    const cParsed = goalForm.currentAmount.trim() === '0' || !goalForm.currentAmount.trim() ? { ok: true, value: 0 } : CashflowEngine.parseExpression(goalForm.currentAmount);
    if (!goalForm.name.trim() || !tParsed.ok || !cParsed.ok) { showToast(tParsed.error || cParsed.error || 'Lengkapi data target.', 'error'); return; }
    setAppState((prev) => ({
      ...prev,
      goals: [...prev.goals, { id: `goal-${Date.now()}`, name: goalForm.name.trim(), targetAmount: tParsed.value, currentAmount: cParsed.value, deadline: goalForm.deadline, color: goalForm.color, icon: 'target' }],
      isDemoMode: false,
    }));
    setNewGoalModalOpen(false);
    setGoalForm({ name: '', targetAmount: '', currentAmount: '0', deadline: `${shiftMonthKey(getMonthKey(), 6)}-01`, color: '#10B981' });
    showToast('Target tabungan baru dibuat.');
  };

  const handleTopUpGoal = (e) => {
    e.preventDefault();
    if (!depositGoal) return;
    const parsed = CashflowEngine.parseExpression(depositAmount);
    if (!parsed.ok) { showToast(parsed.error, 'error'); return; }
    setAppState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === depositGoal.id ? { ...g, currentAmount: g.currentAmount + parsed.value } : g)),
      isDemoMode: false,
    }));
    showToast(`Top-up ${CashflowEngine.formatIDR(parsed.value)} ke ${depositGoal.name} berhasil!`);
    setDepositGoal(null);
    setDepositAmount('');
  };

  const downloadFile = (content, filename, mime) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportSignedBackup = () => {
    const signed = StorageEngine.createSignedBackup(appState);
    downloadFile(JSON.stringify(signed, null, 2), `monexa-v2-backup-${signed.checksum}.json`, 'application/json');
    showToast(`Backup JSON terverifikasi (Checksum: ${signed.checksum}) diunduh.`);
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = StorageEngine.validateAndRestoreBackup(String(reader.result), []);
      if (!res.ok) { showToast(res.error, 'error'); return; }
      setAppState(res.data);
      showToast(`Restore sukses! ${res.data.transactions.length} transaksi dimuat${res.skippedDuplicates ? ` (${res.skippedDuplicates} duplikat dilewati)` : ''}.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /* -------------------- NAVIGATION ITEMS (7 COMPLETE MODULES) -------------------- */

  const navItems = [
    { id: 'dashboard', label: 'Beranda', short: 'Beranda', icon: LayoutDashboard },
    { id: 'transactions', label: 'Buku Kas', short: 'Kas', icon: Receipt },
    { id: 'wallets', label: 'Dompet & Aset', short: 'Aset', icon: Wallet },
    { id: 'budgets', label: 'Anggaran Fleksibel', short: 'Budget', icon: PieChart },
    { id: 'bills_goals', label: 'Tagihan & Target', short: 'Target', icon: Target },
    { id: 'simulator', label: 'Simulator Quant', short: 'Quant', icon: Activity },
    { id: 'audit', label: 'Lab Engine & Audit', short: 'Audit', icon: FlaskConical },
  ];

  const verdictStyle =
    metrics.status === 'SURPLUS'
      ? { bg: 'from-emerald-500/20 via-teal-500/10 to-[#0D1322]', border: 'border-emerald-400/35', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40', text: 'text-emerald-400', Icon: TrendingUp }
      : metrics.status === 'DEFISIT'
      ? { bg: 'from-rose-500/20 via-red-500/10 to-[#0D1322]', border: 'border-rose-500/40', badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40', text: 'text-rose-400', Icon: TrendingDown }
      : { bg: 'from-slate-600/20 via-slate-800/10 to-[#0D1322]', border: 'border-slate-500/35', badge: 'bg-slate-600/30 text-slate-200 border-slate-400/40', text: 'text-slate-200', Icon: ArrowLeftRight };
  const VerdictIcon = verdictStyle.Icon;

  /* -------------------- TAB 1: BERANDA (EXECUTIVE DASHBOARD) -------------------- */
  const renderDashboard = () => (
    <div className="space-y-5">
      {/* Hero Cashflow Verdict */}
      <section className={`rounded-3xl bg-gradient-to-br ${verdictStyle.bg} border ${verdictStyle.border} p-5 sm:p-6`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${verdictStyle.badge}`}>
                <VerdictIcon className="w-3.5 h-3.5" /> ARUS KAS: {metrics.status}
              </span>
              <span className="text-xs text-slate-300 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                {CashflowEngine.formatPeriodLabel(selectedPeriod)} • {metrics.txCount} entri
              </span>
              {metrics.mom && metrics.mom.netDelta !== 0 && (
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${metrics.mom.netDelta > 0 ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-rose-500/15 text-rose-300 border-rose-500/30'}`}>
                  MoM Net: <MoneyValue value={metrics.mom.netDelta} privacyMode={privacyMode} compact showSign />
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${verdictStyle.text}`}>
                <MoneyValue value={metrics.netCashflow} privacyMode={privacyMode} showSign />
              </h1>
              <span className="text-xs text-slate-400">Transfer antar dompet tidak mendistorsi arus kas</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed">{metrics.diagnosticMessage}</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 lg:min-w-[300px]">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10">
              <span className="text-[11px] text-slate-400 block">True Safe-to-Spend / Hari</span>
              <span className="text-lg font-extrabold text-cyan-300 block">
                <MoneyValue value={metrics.trueSafeToSpendDaily} privacyMode={privacyMode} compact />
              </span>
              <span className="text-[10px] text-slate-400">
                Pasca potong {metrics.unpaidBillsCount} tagihan ({CashflowEngine.formatIDR(metrics.unpaidBillsTotal, { compact: true })})
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/10">
              <span className="text-[11px] text-slate-400 block">Rasio Tabungan</span>
              <span className={`text-lg font-extrabold tabular-nums ${metrics.savingsRate >= 20 ? 'text-emerald-400' : 'text-amber-300'}`}>
                {CashflowEngine.formatPct(metrics.savingsRate)}
              </span>
              <span className="text-[10px] text-slate-400 block">Burn: <MoneyValue value={metrics.burnRateDaily} privacyMode={privacyMode} compact />/hr</span>
            </div>
            <div className="col-span-2 p-3 rounded-2xl bg-slate-950/60 border border-white/10 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">Masuk / Keluar</span>
                <span className="text-emerald-400 font-bold">+<MoneyValue value={metrics.totalIncome} privacyMode={privacyMode} compact /></span>
                <span className="text-slate-600 mx-1.5">/</span>
                <span className="text-rose-400 font-bold">-<MoneyValue value={metrics.totalExpense} privacyMode={privacyMode} compact /></span>
              </div>
              <button
                type="button"
                onClick={() => { setEditingTx(null); setTxDefaultType('expense'); setTxModalOpen(true); }}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold border border-white/15"
              >
                + Catat (N)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Net Worth Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Kekayaan Bersih (Net Worth)', val: netWorth.netWorth, sub: 'Total Aset − Total Liabilitas', cls: 'text-white', icon: ShieldCheck, icls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' },
          { label: 'Total Aset Likuid & Investasi', val: netWorth.totalAssets, sub: `${walletBalances.filter((w) => w.kind === 'asset').length} dompet aset`, cls: 'text-emerald-300', icon: Landmark, icls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
          { label: 'Total Liabilitas / Utang', val: netWorth.totalLiabilities, sub: `Debt-to-Asset: ${CashflowEngine.formatPct(netWorth.debtToAssetRatio)}`, cls: 'text-rose-300', icon: CreditCard, icls: 'bg-rose-500/15 text-rose-400 border-rose-500/30' },
          { label: 'Skor Kesehatan & Audit', val: null, custom: `${healthScore.totalScore}/100 (${healthScore.grade})`, sub: `Engine Audit: ${auditReport.passedCount}/${auditReport.totalCount} PASS`, cls: 'text-amber-300', icon: Award, icls: 'bg-amber-500/15 text-amber-400 border-amber-500/30' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400">{card.label}</span>
                <span className={`w-8 h-8 rounded-xl border flex items-center justify-center ${card.icls}`}><Icon className="w-4 h-4" /></span>
              </div>
              <div className={`text-lg font-extrabold ${card.cls}`}>
                {card.custom ? card.custom : <MoneyValue value={card.val} privacyMode={privacyMode} />}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{card.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Smart Insights & Anomaly Alerts */}
      {metrics.anomalies.length > 0 && (
        <section className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <AlertTriangle className="w-4 h-4" /> Deteksi Anomali Pengeluaran ({metrics.anomalies.length} Temuan)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {metrics.anomalies.map((a) => (
              <div key={a.id} className={`text-xs px-3 py-2 rounded-xl border ${a.severity === 'danger' ? 'bg-rose-500/15 border-rose-500/30 text-rose-200' : 'bg-amber-500/15 border-amber-500/30 text-amber-100'}`}>
                {a.message}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Charts Grid */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2"><BarChart2 className="w-4 h-4 text-emerald-400" /> Tren Arus Kas 6 Bulan</h2>
            <span className="text-[11px] text-slate-400">Transfer tidak dihitung sebagai pengeluaran</span>
          </div>
          <Cashflow6MonthChart series={sixMonthSeries} privacyMode={privacyMode} />
        </div>
        <div className="xl:col-span-5 rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-3"><PieChart className="w-4 h-4 text-purple-400" /> Distribusi Kategori</h2>
          <CategoryDonutChart breakdown={categoryBreakdown} totalExpense={metrics.totalExpense} privacyMode={privacyMode} />
        </div>
      </section>

      {/* Financial Health Score 5 Pillars */}
      <section className="rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2"><Award className="w-4 h-4 text-amber-400" /> Financial Health Score (5 Pilar Transparan)</h2>
            <p className="text-xs text-slate-400">Rasio tabungan, disiplin amplop, proporsi kebutuhan, rasio utang, dan emergency runway</p>
          </div>
          <button type="button" onClick={() => setActiveTab('audit')} className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
            Buka Lab Audit →
          </button>
        </div>
        <HealthScoreGauge health={healthScore} />
      </section>
    </div>
  );

  /* -------------------- TAB 2: BUKU KAS (LEDGER & TRANSFER) -------------------- */
  const renderTransactions = () => (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">Buku Kas & Transfer</h1>
          <p className="text-xs text-slate-400">Tekan <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">/</kbd> untuk mencari, <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white">N</kbd> untuk transaksi baru</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { downloadFile(CashflowEngine.buildCSV(appState.transactions, appState.wallets), `monexa-v2-${selectedPeriod}.csv`, 'text/csv;charset=utf-8;'); showToast('CSV diekspor.'); }} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            <FileText className="w-3.5 h-3.5 text-emerald-400" /> Export CSV
          </button>
          <button type="button" onClick={handleExportSignedBackup} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            <Download className="w-3.5 h-3.5 text-cyan-400" /> Backup Signed JSON
          </button>
          <button type="button" onClick={() => fileInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200">
            <Upload className="w-3.5 h-3.5 text-purple-400" /> Restore JSON
          </button>
          <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleRestoreBackup} className="hidden" />
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan, kategori, nominal..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white focus:border-cyan-400/60 focus:outline-none"
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white">
          <option value="all">Semua Tipe</option>
          <option value="income">Pemasukan</option>
          <option value="expense">Pengeluaran</option>
          <option value="transfer">Transfer Dompet</option>
        </select>
        <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white">
          <option value="all">Semua Kategori</option>
          {MONEXA_CONFIG.expenseCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          {MONEXA_CONFIG.incomeCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select value={filterWallet} onChange={(e) => setFilterWallet(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-xs text-white">
          <option value="all">Semua Dompet</option>
          {walletBalances.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </div>

      {/* Ledger List */}
      <div className="rounded-3xl bg-[#0D1322] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.05]">
        {filteredTxs.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">Tidak ada transaksi sesuai filter.</div>
        ) : (
          filteredTxs.map((tx) => {
            const cat = CashflowEngine.getCategoryMeta(tx.type, tx.category);
            const fromW = walletMap[tx.walletId]?.name || tx.walletId;
            const toW = tx.toWalletId ? walletMap[tx.toWalletId]?.name || tx.toWalletId : null;
            return (
              <div key={tx.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3.5 hover:bg-white/[0.03]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${cat.color}20`, color: cat.color }}>
                    <CategoryIcon name={cat.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{tx.note}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {tx.date} • {cat.label} • {toW ? `${fromW} → ${toW}` : fromW}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-400' : tx.type === 'expense' ? 'text-rose-400' : 'text-cyan-300'}`}>
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : '⇄ '}
                    <MoneyValue value={tx.amount} privacyMode={privacyMode} />
                  </span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => { setEditingTx(tx); setTxModalOpen(true); }} aria-label="Edit transaksi" className="p-2 rounded-xl text-slate-400 hover:text-cyan-300 hover:bg-cyan-500/10">
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button type="button" onClick={() => handleDeleteTx(tx)} aria-label="Hapus transaksi" className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  /* -------------------- TAB 3: DOMPET & ASET (NET WORTH) -------------------- */
  const renderWallets = () => {
    const assetPct = netWorth.totalAssets + netWorth.totalLiabilities > 0
      ? (netWorth.totalAssets / (netWorth.totalAssets + netWorth.totalLiabilities)) * 100
      : 100;
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-white">Dompet, Aset & Liabilitas (Net Worth)</h1>
            <p className="text-xs text-slate-400">Pantau posisi kekayaan bersih real-time lintas rekening, investasi, dan kartu kredit</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setEditingTx(null); setTxDefaultType('transfer'); setTxModalOpen(true); }} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30 hover:bg-cyan-500/30">
              ⇄ Transfer Cepat
            </button>
            <button type="button" onClick={() => setWalletModalOpen(true)} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950">
              + Tambah Dompet
            </button>
          </div>
        </div>

        {/* Asset vs Liability Ratio Bar */}
        <div className="rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-xs text-slate-400 block">Kekayaan Bersih (Net Worth)</span>
              <span className="text-2xl sm:text-3xl font-extrabold text-white"><MoneyValue value={netWorth.netWorth} privacyMode={privacyMode} /></span>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="text-emerald-400 font-semibold">Aset: <MoneyValue value={netWorth.totalAssets} privacyMode={privacyMode} compact /></span>
              <span className="text-rose-400 font-semibold">Liabilitas: <MoneyValue value={netWorth.totalLiabilities} privacyMode={privacyMode} compact /></span>
            </div>
          </div>
          <div className="h-3 w-full rounded-full bg-rose-500/40 overflow-hidden flex">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-500" style={{ width: `${assetPct}%` }} />
          </div>
          <p className="text-xs text-slate-400">
            Debt-to-Asset Ratio: <strong className="text-white">{CashflowEngine.formatPct(netWorth.debtToAssetRatio)}</strong> (zona aman institusional ≤ 20%).
          </p>
        </div>

        {/* Wallets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {walletBalances.map((w) => (
            <div key={w.id} className={`rounded-2xl bg-[#0D1322] border p-4 space-y-3 ${w.kind === 'liability' ? 'border-rose-500/30' : 'border-white/[0.08]'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${w.color}22`, color: w.color }}>
                    <CategoryIcon name={w.icon} className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{w.name}</p>
                    <p className="text-[11px] text-slate-400 uppercase">{w.kind === 'liability' ? 'Liabilitas / Utang' : 'Aset'} • {w.type}</p>
                  </div>
                </div>
              </div>
              <div className={`text-xl font-extrabold ${w.kind === 'liability' ? 'text-rose-400' : 'text-white'}`}>
                {w.kind === 'liability' && w.balance > 0 ? '-' : ''}
                <MoneyValue value={w.balance} privacyMode={privacyMode} />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-white/5">
                <span>Masuk: <MoneyValue value={w.inflow} privacyMode={privacyMode} compact /></span>
                <span>Keluar: <MoneyValue value={w.outflow} privacyMode={privacyMode} compact /></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* -------------------- TAB 4: ANGGARAN FLEKSIBEL -------------------- */
  const renderBudgets = () => (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Anggaran Fleksibel & Amplop Kategori</h1>
        <p className="text-xs text-slate-400">Pilih preset alokasi atau geser slider Custom (otomatis terkalibrasi ke 100%)</p>
      </div>

      {/* Preset Switcher + Custom Sliders */}
      <section className="rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.values(MONEXA_CONFIG.budgetPresets).map((preset) => {
            const active = appState.budgetRule?.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  setAppState((prev) => ({
                    ...prev,
                    budgetRule: preset.id === 'custom' ? { ...prev.budgetRule, presetId: 'custom' } : { presetId: preset.id, needs: preset.needs, wants: preset.wants, savings: preset.savings },
                  }))
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                  active ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' : 'bg-white/[0.03] text-slate-400 border-white/10 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {appState.budgetRule?.presetId === 'custom' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-950 border border-white/10">
            {[
              { id: 'needs', label: 'Target Kebutuhan', color: 'accent-emerald-400' },
              { id: 'wants', label: 'Target Keinginan', color: 'accent-purple-400' },
              { id: 'savings', label: 'Target Tabungan', color: 'accent-cyan-400' },
            ].map((s) => (
              <div key={s.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{s.label}</span>
                  <span className="font-bold text-white tabular-nums">{appState.budgetRule[s.id]}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={appState.budgetRule[s.id]}
                  onChange={(e) => handleUpdateCustomBudgetRule(s.id, e.target.value)}
                  className={`w-full cursor-pointer ${s.color}`}
                />
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            { key: 'needs', title: 'Kebutuhan Pokok', data: ruleAnalysis.needs, ok: ruleAnalysis.needs.pct <= ruleAnalysis.needs.targetPct, bar: 'bg-emerald-400' },
            { key: 'wants', title: 'Keinginan & Gaya Hidup', data: ruleAnalysis.wants, ok: ruleAnalysis.wants.pct <= ruleAnalysis.wants.targetPct, bar: 'bg-purple-400' },
            { key: 'savings', title: 'Tabungan & Investasi', data: ruleAnalysis.savings, ok: ruleAnalysis.savings.pct >= ruleAnalysis.savings.targetPct, bar: 'bg-cyan-400' },
          ].map((item) => (
            <div key={item.key} className="rounded-2xl bg-slate-950/70 border border-white/10 p-4 space-y-2.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-white">{item.title}</span>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${item.ok ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  Target {item.data.targetPct}%
                </span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-xl font-extrabold text-white tabular-nums">{CashflowEngine.formatPct(item.data.pct)}</span>
                <span className="text-xs text-slate-300"><MoneyValue value={item.data.amount} privacyMode={privacyMode} /></span>
              </div>
              <div className="relative h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${item.ok ? item.bar : 'bg-rose-400'}`} style={{ width: `${Math.min(100, item.data.pct)}%` }} />
                <div className="absolute top-0 bottom-0 w-0.5 bg-white/80" style={{ left: `${item.data.targetPct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Envelopes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {budgetEnvelopes.map((b) => {
          const isEdit = editingCapCat === b.id;
          return (
            <div key={b.id} className={`rounded-2xl bg-[#0D1322] border p-4 space-y-2.5 ${b.state === 'danger' ? 'border-rose-500/40' : b.state === 'warning' ? 'border-amber-500/35' : 'border-white/[0.08]'}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${b.color}20`, color: b.color }}>
                    <CategoryIcon name={b.icon} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">{b.label}</p>
                    <p className="text-[11px] text-slate-400">
                      {b.remaining >= 0 ? 'Sisa ' : 'Overspend '}
                      <MoneyValue value={Math.abs(b.remaining)} privacyMode={privacyMode} />
                    </p>
                  </div>
                </div>
                {!isEdit ? (
                  <button type="button" onClick={() => { setEditingCapCat(b.id); setEditingCapVal(String(b.limit)); }} className="px-2.5 py-1.5 rounded-xl text-xs bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10">
                    Edit Plafon
                  </button>
                ) : (
                  <div className="flex items-center gap-1">
                    <input type="text" value={editingCapVal} onChange={(e) => setEditingCapVal(e.target.value)} className="w-24 px-2 py-1 rounded-lg bg-slate-950 border border-cyan-400/50 text-xs text-white" autoFocus />
                    <button
                      type="button"
                      onClick={() => {
                        const p = editingCapVal.trim() === '0' ? { ok: true, value: 0 } : CashflowEngine.parseExpression(editingCapVal);
                        if (!p.ok) { showToast(p.error, 'error'); return; }
                        setAppState((prev) => ({ ...prev, budgets: { ...prev.budgets, [b.id]: p.value } }));
                        setEditingCapCat(null);
                        showToast('Plafon amplop diperbarui.');
                      }}
                      className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <div className="flex justify-between text-xs tabular-nums">
                <span className="font-semibold text-white"><MoneyValue value={b.spent} privacyMode={privacyMode} /></span>
                <span className="text-slate-400">Plafon <MoneyValue value={b.limit} privacyMode={privacyMode} /> ({CashflowEngine.formatPct(b.pct, 0)})</span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${b.state === 'danger' ? 'bg-rose-500' : b.state === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${Math.min(100, b.pct)}%` }} />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );

  /* -------------------- TAB 5: TAGIHAN & TARGET -------------------- */
  const renderBillsAndGoals = () => {
    const activeBillMonth = selectedPeriod === 'ALL' ? getMonthKey(new Date()) : selectedPeriod;
    return (
      <div className="space-y-6">
        {/* Recurring Bills */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-bold text-white">Tagihan Rutin & Target Tabungan</h1>
              <p className="text-xs text-slate-400">Tagihan belum terbayar otomatis memotong True Safe-to-Spend harian</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setNewBillModalOpen(true)} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-white border border-white/10">+ Tagihan Rutin</button>
              <button type="button" onClick={() => setNewGoalModalOpen(true)} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950">+ Target Baru</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {appState.bills.map((bill) => {
              const isPaid = (bill.paidMonths || []).includes(activeBillMonth);
              return (
                <div key={bill.id} className={`rounded-2xl bg-[#0D1322] border p-4 flex flex-col justify-between gap-3 ${isPaid ? 'border-emerald-500/25' : 'border-amber-500/30'}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-white">{bill.name}</p>
                      <p className="text-xs text-slate-400">Tgl {bill.dueDay} • {walletMap[bill.walletId]?.name || bill.walletId}</p>
                    </div>
                    <button type="button" onClick={() => setAppState((p) => ({ ...p, bills: p.bills.filter((b) => b.id !== bill.id) }))} className="p-1.5 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className={`text-sm font-extrabold ${bill.type === 'income' ? 'text-emerald-400' : 'text-white'}`}>
                      {bill.type === 'income' ? '+' : '-'}<MoneyValue value={bill.amount} privacyMode={privacyMode} />
                    </span>
                    <button
                      type="button"
                      disabled={isPaid}
                      onClick={() => handlePayBill(bill)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold ${isPaid ? 'bg-emerald-500/15 text-emerald-300 cursor-not-allowed' : 'bg-cyan-400 text-slate-950 hover:brightness-110'}`}
                    >
                      {isPaid ? 'Lunas ✓' : bill.type === 'income' ? 'Catat Terima' : 'Bayar Sekarang'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Savings Goals */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2"><Target className="w-4 h-4 text-emerald-400" /> Target Tabungan (Savings Goals)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {appState.goals.map((goal) => {
              const m = CashflowEngine.computeGoalMetrics(goal);
              return (
                <div key={goal.id} className="rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{goal.name}</h3>
                        {m.isCompleted && <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">TERCAPAI 100%</span>}
                      </div>
                      <p className="text-xs text-slate-400">Tenggat: {goal.deadline} ({m.monthsLeft} bln)</p>
                    </div>
                    <button type="button" onClick={() => setAppState((p) => ({ ...p, goals: p.goals.filter((g) => g.id !== goal.id) }))} className="p-1.5 text-slate-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-extrabold text-white"><MoneyValue value={m.current} privacyMode={privacyMode} /></span>
                    <span className="text-xs font-bold tabular-nums" style={{ color: goal.color }}>{CashflowEngine.formatPct(m.pct, 1)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${m.pct}%`, backgroundColor: goal.color }} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Target <MoneyValue value={m.target} privacyMode={privacyMode} /></span>
                    <span>{m.isCompleted ? 'Sisa Rp 0' : <>Butuh <MoneyValue value={m.requiredMonthly} privacyMode={privacyMode} compact />/bln</>}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setDepositGoal(goal); setDepositAmount(String(m.requiredMonthly || 500000)); }}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-white/[0.06] hover:bg-white/12 text-white border border-white/10"
                  >
                    + Top-Up Target
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  };

  /* -------------------- TAB 6: SIMULATOR QUANT & FIRE -------------------- */
  const renderSimulator = () => (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Simulator Quant, Inflasi & FIRE Target</h1>
        <p className="text-xs text-slate-400">Mendukung stress-test return negatif (-15%), inflasi tinggi (15%), 3 skenario, dan target FIRE 25x</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2"><Sliders className="w-4 h-4 text-cyan-400" /> Kontrol Parameter</h2>
            <button
              type="button"
              onClick={() => { setSimUseCustomSaving(false); setSimUseCustomModal(false); showToast('Parameter disinkronkan ke Net Worth & Surplus aktif.'); }}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
            >
              Sync Surplus Aktif
            </button>
          </div>

          {[
            { label: 'Modal Awal', val: effectiveSimModal, min: 0, max: 200000000, step: 1000000, disp: <MoneyValue value={effectiveSimModal} privacyMode={privacyMode} compact />, onChange: (v) => { setSimUseCustomModal(true); setSimModalAwal(v); }, acc: 'accent-cyan-400' },
            { label: 'Tabungan / Bulan', val: effectiveSimSaving, min: 0, max: 30000000, step: 250000, disp: <MoneyValue value={effectiveSimSaving} privacyMode={privacyMode} compact />, onChange: (v) => { setSimUseCustomSaving(true); setSimMonthlySaving(v); }, acc: 'accent-emerald-400' },
            { label: 'Return Tahunan (-15% s.d. 30%)', val: simReturnPct, min: -15, max: 30, step: 0.5, disp: `${simReturnPct}%`, onChange: setSimReturnPct, acc: simReturnPct < 0 ? 'accent-rose-400' : 'accent-cyan-400' },
            { label: 'Inflasi Tahunan (0% s.d. 15%)', val: simInflationPct, min: 0, max: 15, step: 0.5, disp: `${simInflationPct}%`, onChange: setSimInflationPct, acc: 'accent-amber-400' },
            { label: 'Durasi (0 s.d. 40 Tahun)', val: simYears, min: 0, max: 40, step: 1, disp: `${simYears} Thn`, onChange: setSimYears, acc: 'accent-purple-400' },
          ].map((s) => (
            <div key={s.label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{s.label}</span>
                <span className="font-bold text-white tabular-nums">{s.disp}</span>
              </div>
              <input type="range" min={s.min} max={s.max} step={s.step} value={s.val} onChange={(e) => s.onChange(Number(e.target.value))} className={`w-full cursor-pointer ${s.acc}`} />
            </div>
          ))}

          {/* FIRE & Emergency Runway Box */}
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400 flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-amber-400" /> Target FIRE (25x Thn)</span>
              <span className="font-bold text-amber-300"><MoneyValue value={wealthProjection.fireNumber} privacyMode={privacyMode} compact /></span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Progres FIRE (Nilai Riil)</span>
              <span className="font-bold text-emerald-400 tabular-nums">{CashflowEngine.formatPct(wealthProjection.fireProgressPct)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Emergency Runway</span>
              <span className="font-bold text-cyan-300 tabular-nums">{wealthProjection.emergencyRunwayMonths.toFixed(1).replace('.', ',')} Bulan</span>
            </div>
          </div>
        </div>

        <div className="xl:col-span-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4">
              <span className="text-xs text-emerald-200/80">Proyeksi Nominal ({simYears} Thn)</span>
              <p className="text-xl font-extrabold text-emerald-400 mt-1"><MoneyValue value={wealthProjection.finalNominal} privacyMode={privacyMode} compact /></p>
            </div>
            <div className="rounded-2xl bg-cyan-500/10 border border-cyan-500/25 p-4">
              <span className="text-xs text-cyan-200/80">Nilai Riil (Pasca Inflasi)</span>
              <p className="text-xl font-extrabold text-cyan-300 mt-1"><MoneyValue value={wealthProjection.finalReal} privacyMode={privacyMode} compact /></p>
            </div>
            <div className="rounded-2xl bg-purple-500/10 border border-purple-500/25 p-4">
              <span className="text-xs text-purple-200/80">Imbal Hasil Bersih</span>
              <p className={`text-xl font-extrabold mt-1 ${wealthProjection.totalGain >= 0 ? 'text-purple-300' : 'text-rose-400'}`}>
                <MoneyValue value={wealthProjection.totalGain} privacyMode={privacyMode} compact showSign />
              </p>
            </div>
          </div>

          <div className="rounded-3xl bg-[#0D1322] border border-white/[0.08] p-5">
            <WealthProjectionChart projection={wealthProjection} privacyMode={privacyMode} />
          </div>

          {/* 3-Scenario Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {wealthProjection.scenarios.map((sc) => (
              <div key={sc.id} className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4 space-y-1">
                <span className="text-xs font-bold" style={{ color: sc.color }}>{sc.label}</span>
                <p className="text-base font-extrabold text-white"><MoneyValue value={sc.result.nominal} privacyMode={privacyMode} compact /></p>
                <p className="text-[11px] text-slate-400">Riil: <MoneyValue value={sc.result.real} privacyMode={privacyMode} compact /></p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  /* -------------------- TAB 7: LAB ENGINE & LIVE 20-TEST AUDIT -------------------- */
  const renderAuditLab = () => (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-cyan-400" /> Lab Engine & Automated Audit Suite
          </h1>
          <p className="text-xs text-slate-400">Verifikasi deterministik real-time atas 20 skenario edge-case finansial & integritas storage</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setAuditReport(runEngineAuditSuite()); showToast('20 unit test engine selesai dieksekusi.'); }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950"
          >
            <Play className="w-3.5 h-3.5" /> Jalankan Ulang Audit
          </button>
          <button type="button" onClick={() => setPwaModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-white/10 text-white border border-white/10">
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" /> Panduan PWA
          </button>
        </div>
      </div>

      {/* Telemetry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-[#0D1322] border border-emerald-500/30 p-4">
          <span className="text-[11px] text-slate-400">Hasil Unit Test</span>
          <p className="text-xl font-extrabold text-emerald-400 tabular-nums mt-1">{auditReport.passedCount} / {auditReport.totalCount} PASS</p>
          <span className="text-[10px] text-slate-500">Durasi: {auditReport.totalMs.toFixed(2)} ms ({auditReport.timestamp})</span>
        </div>
        <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4">
          <span className="text-[11px] text-slate-400">Schema Version</span>
          <p className="text-xl font-extrabold text-white tabular-nums mt-1">v{SCHEMA_VERSION}.0</p>
          <span className="text-[10px] text-slate-500">Auto-migrasi v1 → v2 aktif</span>
        </div>
        <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4">
          <span className="text-[11px] text-slate-400">Live FNV-1a Checksum</span>
          <p className="text-lg font-extrabold font-mono text-cyan-300 mt-1">{liveChecksum}</p>
          <span className="text-[10px] text-slate-500">Deteksi tampering backup</span>
        </div>
        <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4">
          <span className="text-[11px] text-slate-400">Telemetri LocalStorage</span>
          <p className="text-xl font-extrabold text-purple-300 tabular-nums mt-1">{storageSizeKB} KB</p>
          <span className="text-[10px] text-slate-500">{appState.transactions.length} tx • {appState.wallets.length} dompet</span>
        </div>
      </div>

      {/* 20 Live Test Results Table */}
      <div className="rounded-3xl bg-[#0D1322] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 bg-white/[0.03] border-b border-white/10 flex items-center justify-between text-xs font-bold text-white">
          <span>Daftar 20 Uji Deterministik (CashflowEngine & StorageEngine)</span>
          <span className="text-emerald-400">Zero Eval • Zero NaN</span>
        </div>
        <div className="divide-y divide-white/[0.05] max-h-[420px] overflow-y-auto custom-scroll">
          {auditReport.tests.map((t) => (
            <div key={t.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 text-xs">
              <div className="flex items-start gap-2.5 min-w-0">
                {t.passed ? <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">#{t.id} {t.name}</span>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-slate-400">{t.category}</span>
                  </div>
                  <p className="text-slate-400 text-[11px] mt-0.5">{t.detail}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-[10px] text-slate-500 tabular-nums">{t.ms.toFixed(2)} ms</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${t.passed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'}`}>
                  {t.passed ? 'PASS' : 'FAIL'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Privacy Threat Model & Data Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4 space-y-2 text-xs text-slate-300">
          <h3 className="font-bold text-white flex items-center gap-2"><Lock className="w-4 h-4 text-cyan-400" /> Privacy Threat Model (Local-First)</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-400">
            <li><strong className="text-slate-200">Zero Cloud Telemetry:</strong> 100% data finansial tersimpan di <code className="text-cyan-300">localStorage</code> perangkat Anda, tidak dikirim ke server pihak ketiga.</li>
            <li><strong className="text-slate-200">Risiko Perangkat Bersama:</strong> Gunakan Mode Privasi (<kbd className="px-1 rounded bg-white/10">P</kbd>) saat membuka di tempat umum, dan ekspor Backup Signed JSON secara berkala sebelum membersihkan cache browser.</li>
            <li><strong className="text-slate-200">Proteksi Error Boundary:</strong> Jika terjadi anomali runtime, Safe Recovery Mode memungkinkan penyelamatan raw JSON tanpa kehilangan catatan.</li>
          </ul>
        </div>
        <div className="rounded-2xl bg-[#0D1322] border border-white/[0.08] p-4 space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2"><Database className="w-4 h-4 text-amber-400" /> Manajemen Dataset</h3>
            <p className="text-xs text-slate-400 mt-1">Muat ulang data sampel Indonesia untuk pengujian, atau kosongkan seluruh saldo untuk mulai dari Rp 0.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { setAppState(generateSeedData()); setSelectedPeriod(getMonthKey(new Date())); showToast('Data demo V2 dimuat ulang.'); }} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
              Muat Data Demo V2
            </button>
            <button type="button" onClick={() => { setAppState(generateBlankData()); setSelectedPeriod(getMonthKey(new Date())); showToast('Seluruh data dikosongkan (Rp 0).', 'info'); }} className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-200 border border-rose-500/30">
              Kosongkan Data (Rp 0)
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'transactions': return renderTransactions();
      case 'wallets': return renderWallets();
      case 'budgets': return renderBudgets();
      case 'bills_goals': return renderBillsAndGoals();
      case 'simulator': return renderSimulator();
      case 'audit': return renderAuditLab();
      default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#060913] text-slate-100 flex overflow-x-hidden relative selection:bg-cyan-500/30">
      <style>{`
        .custom-scroll::-webkit-scrollbar { width: 5px; height: 5px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.22); border-radius: 999px; }
        .tabular-nums { font-variant-numeric: tabular-nums; }
      `}</style>

      {/* Desktop Left Sidebar */}
      <aside className={`hidden lg:flex flex-col sticky top-0 h-screen z-20 bg-[#090E1B]/95 border-r border-white/[0.07] transition-all duration-300 ${sidebarCollapsed ? 'w-[74px]' : 'w-[240px]'}`}>
        <div className="flex items-center justify-between px-4 h-16 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm flex-shrink-0">M2</div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-sm font-black tracking-wider text-white">MONEXA V2</p>
                <p className="text-[10px] text-cyan-400 truncate">Institutional OS</p>
              </div>
            )}
          </div>
          <button type="button" onClick={() => setSidebarCollapsed((c) => !c)} aria-label="Toggle sidebar" className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10">
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-2.5 space-y-1 overflow-y-auto" aria-label="Navigasi Utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                  active ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/15 text-white border border-cyan-400/30' : 'text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-cyan-300' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => { setEditingTx(null); setTxDefaultType('expense'); setTxModalOpen(true); }}
            className="w-full py-2.5 px-3 rounded-2xl font-bold text-xs text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:brightness-110 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Catat (N)</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-8">
        <header className="sticky top-0 z-20 h-16 px-3.5 sm:px-6 bg-[#060913]/90 backdrop-blur-xl border-b border-white/[0.07] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="lg:hidden w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-xs flex-shrink-0">M2</div>
            <div className="flex items-center bg-[#0D1322] border border-white/10 rounded-xl p-0.5">
              {selectedPeriod !== 'ALL' && (
                <button type="button" onClick={() => setSelectedPeriod((p) => shiftMonthKey(p, -1))} aria-label="Bulan sebelumnya" className="p-1.5 rounded-lg text-slate-400 hover:text-white">
                  <ChevronLeft className="w-4 h-4" />
                </button>
              )}
              <span className="px-2 sm:px-3 text-xs font-bold text-white whitespace-nowrap">
                {CashflowEngine.formatPeriodLabel(selectedPeriod, false)}
              </span>
              {selectedPeriod !== 'ALL' && (
                <button type="button" onClick={() => setSelectedPeriod((p) => shiftMonthKey(p, 1))} aria-label="Bulan berikutnya" className="p-1.5 rounded-lg text-slate-400 hover:text-white">
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSelectedPeriod((p) => (p === 'ALL' ? getMonthKey(new Date()) : 'ALL'))}
              className={`hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border ${
                selectedPeriod === 'ALL' ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40' : 'bg-[#0D1322] text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              {selectedPeriod === 'ALL' ? 'Mode: Semua Waktu' : 'Semua Waktu'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setPrivacyMode((p) => !p)}
              aria-label="Toggle Mode Privasi"
              className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold border ${
                privacyMode ? 'bg-purple-500/20 text-purple-200 border-purple-400/40' : 'bg-[#0D1322] text-slate-300 border-white/10'
              }`}
            >
              {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span className="hidden md:inline">{privacyMode ? 'Privasi (P)' : 'Privasi'}</span>
            </button>
            <button
              type="button"
              onClick={() => { setEditingTx(null); setTxDefaultType('expense'); setTxModalOpen(true); }}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:brightness-110"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Catat Transaksi</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 py-5">
          {renderActiveTab()}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Zero Horizontal Overflow at 360px) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#090E1B]/95 backdrop-blur-xl border-t border-white/10 px-1 py-1.5" aria-label="Navigasi Mobile">
        <div className="grid grid-cols-7 gap-0.5 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-xl min-h-[44px] ${active ? 'text-cyan-300 bg-cyan-500/10' : 'text-slate-400'}`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[9px] font-semibold truncate w-full text-center">{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      <TransactionModal
        isOpen={txModalOpen}
        onClose={() => { setTxModalOpen(false); setEditingTx(null); }}
        onSave={handleSaveTx}
        editingTx={editingTx}
        wallets={walletBalances}
        currentMetrics={metrics}
        privacyMode={privacyMode}
        selectedPeriod={selectedPeriod}
        defaultType={txDefaultType}
      />

      <InstallPWAModal isOpen={pwaModalOpen} onClose={() => setPwaModalOpen(false)} />

      {/* Modal Tambah Dompet */}
      {walletModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setWalletModalOpen(false)}>
          <form onSubmit={handleAddWallet} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-[#0D1322] border border-white/10 p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white">Tambah Dompet / Liabilitas</h2>
              <button type="button" onClick={() => setWalletModalOpen(false)} className="p-1.5 rounded-xl bg-white/5 text-slate-300"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[{ id: 'asset', label: 'Aset (Kas/Bank/Invest)' }, { id: 'liability', label: 'Liabilitas (CC/Utang)' }].map((k) => (
                <button key={k.id} type="button" onClick={() => setWalletForm((f) => ({ ...f, kind: k.id, type: k.id === 'liability' ? 'credit' : 'bank' }))} className={`py-2 rounded-xl text-xs font-bold border ${walletForm.kind === k.id ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200' : 'bg-white/5 border-white/10 text-slate-400'}`}>
                  {k.label}
                </button>
              ))}
            </div>
            <input type="text" value={walletForm.name} onChange={(e) => setWalletForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nama dompet (mis. Bank Mandiri, Bibit, Cicilan)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" required />
            <input type="text" value={walletForm.initialBalance} onChange={(e) => setWalletForm((f) => ({ ...f, initialBalance: e.target.value }))} placeholder="Saldo awal / Sisa utang (mis. 5jt atau 0)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white tabular-nums" />
            <button type="submit" className="w-full py-3 rounded-2xl text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400">Simpan Dompet</button>
          </form>
        </div>
      )}

      {/* Modal Tambah Tagihan */}
      {newBillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setNewBillModalOpen(false)}>
          <form onSubmit={handleAddBill} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-[#0D1322] border border-white/10 p-5 space-y-3.5">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white">Tambah Tagihan / Pemasukan Rutin</h2>
              <button type="button" onClick={() => setNewBillModalOpen(false)} className="p-1.5 rounded-xl bg-white/5 text-slate-300"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={billForm.name} onChange={(e) => setBillForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nama tagihan (mis. WiFi, Listrik)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" required />
            <div className="grid grid-cols-2 gap-2.5">
              <input type="text" value={billForm.amount} onChange={(e) => setBillForm((f) => ({ ...f, amount: e.target.value }))} placeholder="Nominal (mis. 350rb)" className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" required />
              <input type="number" min="1" max="28" value={billForm.dueDay} onChange={(e) => setBillForm((f) => ({ ...f, dueDay: e.target.value }))} placeholder="Tgl (1-28)" className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" />
            </div>
            <select value={billForm.walletId} onChange={(e) => setBillForm((f) => ({ ...f, walletId: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white">
              {walletBalances.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <button type="submit" className="w-full py-3 rounded-2xl text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400">Simpan Jadwal</button>
          </form>
        </div>
      )}

      {/* Modal Tambah Goal */}
      {newGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setNewGoalModalOpen(false)}>
          <form onSubmit={handleAddGoal} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-3xl bg-[#0D1322] border border-white/10 p-5 space-y-3.5">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white">Buat Target Tabungan</h2>
              <button type="button" onClick={() => setNewGoalModalOpen(false)} className="p-1.5 rounded-xl bg-white/5 text-slate-300"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={goalForm.name} onChange={(e) => setGoalForm((f) => ({ ...f, name: e.target.value }))} placeholder="Nama target (mis. Dana Darurat)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" required />
            <div className="grid grid-cols-2 gap-2.5">
              <input type="text" value={goalForm.targetAmount} onChange={(e) => setGoalForm((f) => ({ ...f, targetAmount: e.target.value }))} placeholder="Target (mis. 20jt)" className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" required />
              <input type="text" value={goalForm.currentAmount} onChange={(e) => setGoalForm((f) => ({ ...f, currentAmount: e.target.value }))} placeholder="Terkumpul (mis. 2jt)" className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" />
            </div>
            <input type="date" value={goalForm.deadline} onChange={(e) => setGoalForm((f) => ({ ...f, deadline: e.target.value }))} className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white" />
            <button type="submit" className="w-full py-3 rounded-2xl text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400">Simpan Target</button>
          </form>
        </div>
      )}

      {/* Modal Top-Up Goal */}
      {depositGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4" onClick={() => setDepositGoal(null)}>
          <form onSubmit={handleTopUpGoal} onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-3xl bg-[#0D1322] border border-white/10 p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-sm font-bold text-white">Top-Up: {depositGoal.name}</h2>
              <button type="button" onClick={() => setDepositGoal(null)} className="p-1.5 rounded-xl bg-white/5 text-slate-300"><X className="w-4 h-4" /></button>
            </div>
            <input type="text" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="Nominal (mis. 500rb)" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-base font-bold text-white tabular-nums" autoFocus required />
            <button type="submit" className="w-full py-3 rounded-2xl text-xs font-bold text-slate-950 bg-gradient-to-r from-emerald-400 to-cyan-400">Konfirmasi Top-Up</button>
          </form>
        </div>
      )}

      {/* Undo Toast Notification */}
      {toast && (
        <div role="status" className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:min-w-[320px] z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#11192E]/95 backdrop-blur-xl border border-white/15 shadow-2xl">
          <div className="flex items-center gap-2 text-xs text-white">
            {toast.variant === 'error' ? <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" /> : toast.variant === 'info' ? <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {toast.undoAction && (
              <button type="button" onClick={toast.undoAction} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30">
                Undo
              </button>
            )}
            <button type="button" onClick={() => setToast(null)} aria-label="Tutup notifikasi" className="text-slate-400 hover:text-white"><X className="w-3.5 h-3.5" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MonexaErrorBoundary>
      <MonexaAppCore />
    </MonexaErrorBoundary>
  );
}
