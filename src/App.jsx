import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Bell,
  ChevronDown,
  CircleHelp,
  CreditCard,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  PiggyBank,
  Plus,
  ReceiptText,
  Search,
  Settings,
  Target,
  Trash2,
  TrendingUp,
  WalletCards,
  X,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "./context/AuthContext";
import { useFinanceData } from "./hooks/useFinanceData";
import { plannedInvestment } from "./workbookData";

const navItems = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Transactions", icon: ReceiptText },
  { label: "Budgets", icon: Target },
  { label: "Payables", icon: HandCoins },
  { label: "Savings", icon: PiggyBank },
];

const categoryIcons = {
  Income: Banknote,
  Housing: WalletCards,
  Food: ReceiptText,
  Utilities: CreditCard,
  Transport: ArrowRight,
  Lifestyle: PiggyBank,
  Other: ReceiptText,
};

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

const shortPeso = (value) => `₱${Math.abs(value).toLocaleString("en-PH")}`;

function Modal({ title, children, onClose }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">Quick entry</span>
            <h2>{title}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close modal"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function App() {
  const { user, signOut } = useAuth();
  const finance = useFinanceData(user);
  const [activeView, setActiveView] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [modal, setModal] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [search, setSearch] = useState("");
  const { transactions, budgets, payables, savings, create, update, remove } = finance;
  const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Lord Arcamo";
  const initials = displayName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const importedAllocation = user?.id === "local-demo-user" ? plannedInvestment.amount : 0;
  const isImportedWorkbook = importedAllocation > 0;

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    const saved = savings.reduce((sum, item) => sum + item.balance, 0);
    const coreBudget = budgets.reduce((sum, item) => sum + item.limit, 0);
    const expenseBudget = budgets.filter((item) => item.section === "Expense").reduce((sum, item) => sum + item.limit, 0);
    const billBudget = budgets.filter((item) => item.section === "Bill").reduce((sum, item) => sum + item.limit, 0);
    const julyPayables = payables
      .filter((item) => item.month === "July")
      .reduce((sum, item) => sum + Math.max(item.amount - item.paid, 0), 0);
    const junePayables = payables
      .filter((item) => item.month === "June")
      .reduce((sum, item) => sum + Math.max(item.amount - item.paid, 0), 0);
    const julyCashNeeded = coreBudget + julyPayables + importedAllocation;
    return { income, expenses, balance: income - expenses, saved, coreBudget, expenseBudget, billBudget, junePayables, julyPayables, julyCashNeeded };
  }, [transactions, budgets, payables, savings, importedAllocation]);

  const annualData = useMemo(() => {
    const months = [
      ["Jan", "January"], ["Feb", "February"], ["Mar", "March"], ["Apr", "April"],
      ["May", "May"], ["Jun", "June"], ["Jul", "July"], ["Aug", "August"],
      ["Sep", "September"], ["Oct", "October"], ["Nov", "November"], ["Dec", "December"],
    ];
    return months.map(([month, fullMonth]) => {
      const payableTotal = payables
        .filter((item) => item.month === fullMonth)
        .reduce((sum, item) => sum + Math.max(item.amount - item.paid, 0), 0);
      return {
        month,
        core: totals.coreBudget,
        total: totals.coreBudget + payableTotal + (month === "Jul" ? importedAllocation : 0),
      };
    });
  }, [payables, totals.coreBudget, importedAllocation]);

  const spending = useMemo(() => budgets.map((budget) => ({
    ...budget,
    spent: transactions
      .filter((item) => {
        if (item.type !== "expense") return false;
        const budgetIdStillExists = item.budgetId && budgets.some((entry) => entry.id === item.budgetId);
        return budgetIdStillExists
          ? item.budgetId === budget.id
          : item.category === budget.category;
      })
      .reduce((sum, item) => sum + item.amount, 0),
  })), [budgets, transactions]);

  const hasActualSpending = spending.some((item) => item.spent > 0);
  const pieData = spending.map((item) => ({
    name: item.category,
    value: hasActualSpending ? item.spent : item.limit,
    color: item.color,
  })).filter((item) => item.value > 0);

  const filteredTransactions = transactions.filter((item) =>
    `${item.title} ${item.category} ${item.account}`.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredPayables = payables.filter((item) =>
    `${item.title} ${item.month} ${item.status} ${item.priority}`.toLowerCase().includes(search.toLowerCase()),
  );
  const payableOptions = payables.filter((item) => item.status !== "Paid" && item.status !== "Cancelled");

  async function addTransaction(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const categoryValue = form.get("category");
    const selectedBudget = budgets.find((item) => item.id === categoryValue);
    await create("transactions", {
      title: form.get("title"),
      category: selectedBudget?.category || categoryValue,
      budgetId: selectedBudget?.id || null,
      account: form.get("account"),
      type: form.get("type"),
      amount: Number(form.get("amount")),
      date: form.get("date"),
    });
    setModal(null);
  }

  async function addSavings(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const bank = form.get("bank");
    const amount = Number(form.get("amount"));
    const account = savings.find((item) => item.id === bank);
    await update("savings", bank, { balance: account.balance + amount });
    setModal(null);
  }

  async function saveBudget(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      category: form.get("category"),
      section: form.get("section"),
      limit: Number(form.get("limit")),
      color: selectedItem?.color || "#1f5d49",
    };
    if (selectedItem) await update("budgets", selectedItem.id, values);
    else await create("budgets", values);
    closeModal();
  }

  async function savePayable(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = {
      month: form.get("month"),
      title: form.get("title"),
      amount: Number(form.get("amount")),
      paid: selectedItem?.paid || 0,
      status: form.get("status"),
      priority: form.get("priority"),
    };
    if (selectedItem) await update("payables", selectedItem.id, values);
    else await create("payables", values);
    closeModal();
  }

  async function saveGoal(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const bank = form.get("bank");
    const values = {
      bank,
      label: form.get("label"),
      balance: Number(form.get("balance")),
      target: Number(form.get("target")),
      color: selectedItem?.color || (bank.toLowerCase().includes("bpi") ? "#a92532" : "#176da8"),
      tint: selectedItem?.tint || "#eef7fd",
    };
    if (selectedItem) await update("savings", selectedItem.id, values);
    else await create("savings", values);
    closeModal();
  }

  async function recordPayablePayment(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payableId = form.get("payable");
    const payment = Number(form.get("amount"));
    const payable = payables.find((item) => item.id === payableId);
    const paid = Math.min(payable.paid + payment, payable.amount);
    await update("payables", payableId, { paid, status: paid >= payable.amount ? "Paid" : "Partial" });
    setModal(null);
  }

  function openModal(type, item = null) {
    setSelectedItem(item);
    setModal(type);
  }

  function closeModal() {
    setModal(null);
    setSelectedItem(null);
  }

  async function deleteItem(collection, item) {
    if (!window.confirm(`Delete "${item.category || item.title || item.label}"?`)) return;
    await remove(collection, item.id);
  }

  if (finance.loading) return <div className="route-loader">Loading your financial workspace...</div>;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">P</div>
          <div><strong>Peso</strong><span>personal finance</span></div>
        </div>
        <button className="mobile-close" onClick={() => setMenuOpen(false)}><X /></button>
        <nav>
          <p className="nav-label">Workspace</p>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={activeView === label ? "active" : ""}
              onClick={() => { setActiveView(label); setMenuOpen(false); }}
            >
              <Icon size={19} strokeWidth={1.8} /> {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button><CircleHelp size={19} /> Help center</button>
          <button><Settings size={19} /> Settings</button>
          <div className="profile">
            <div className="avatar">{initials}</div>
            <div><strong>{displayName}</strong><span>{user?.email}</span></div>
            <button className="profile-logout" onClick={signOut} aria-label="Log out"><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <main>
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="search">
            <Search size={18} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search your tracker..." />
          </div>
          <div className="top-actions">
            <button className="icon-button"><Bell size={20} /></button>
            <button className="primary-button" onClick={() => openModal("transaction")}><Plus size={18} /> Add transaction</button>
          </div>
        </header>

        <div className="content">
          {finance.error && <div className="data-error">Could not sync with Supabase: {finance.error}</div>}
          {activeView === "Overview" && (
            <>
              <section className="page-heading">
                <div>
                  <span className="eyebrow">July 2026 plan</span>
                  <h1>Your budget, clearly mapped.</h1>
                  <p>{isImportedWorkbook ? "Built from your expense, payables, and investment workbook." : "Your budgets, payables, transactions, and savings in one place."}</p>
                </div>
                <button className="secondary-button">This month <ChevronDown size={16} /></button>
              </section>

              <section className="stat-grid">
                <article className="stat-card dark">
                  <div className="stat-icon"><WalletCards size={21} /></div>
                  <span>Total cash needed</span>
                  <strong>{peso.format(totals.julyCashNeeded)}</strong>
                  <small><TrendingUp size={14} /> July plan from your workbook</small>
                </article>
                <article className="stat-card">
                  <div className="stat-icon green"><ArrowDownLeft size={21} /></div>
                  <span>Core monthly budget</span>
                  <strong>{peso.format(totals.coreBudget)}</strong>
                  <small className="positive">{peso.format(totals.expenseBudget)} expenses + {peso.format(totals.billBudget)} bills</small>
                </article>
                <article className="stat-card">
                  <div className="stat-icon orange"><ArrowUpRight size={21} /></div>
                  <span>July payables</span>
                  <strong>{peso.format(totals.julyPayables)}</strong>
                  <small>{isImportedWorkbook ? "₱9,500 payable removed as requested" : "Outstanding July balances"}</small>
                </article>
                <article className="stat-card">
                  <div className="stat-icon blue"><PiggyBank size={21} /></div>
                  <span>{isImportedWorkbook ? "Planned allocation" : "Total savings"}</span>
                  <strong>{peso.format(isImportedWorkbook ? importedAllocation : totals.saved)}</strong>
                  <small className="positive">{isImportedWorkbook ? `July · ${plannedInvestment.source}` : "Across your savings goals"}</small>
                </article>
              </section>

              <section className="dashboard-grid">
                <article className="panel cashflow-panel">
                  <div className="panel-heading">
                    <div><h2>Annual cash requirement</h2><p>Core budget versus total planned need</p></div>
                    <div className="legend"><span className="income-dot" /> Core <span className="expense-dot" /> Total need</div>
                  </div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={annualData} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}>
                        <defs>
                          <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#1f5d49" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="#1f5d49" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} stroke="#e8e5de" />
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#77766f", fontSize: 12 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: "#77766f", fontSize: 12 }} tickFormatter={(value) => `₱${Math.round(value / 1000)}k`} />
                        <Tooltip formatter={(value) => [peso.format(value)]} contentStyle={{ borderRadius: 12, border: "1px solid #ddd8ce" }} />
                        <Area type="monotone" dataKey="core" name="Core budget" stroke="#1f5d49" strokeWidth={2.5} fill="url(#incomeFill)" />
                        <Area type="monotone" dataKey="total" name="Total cash needed" stroke="#d9893e" strokeWidth={2.5} fill="transparent" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </article>

                <article className="panel spending-panel">
                  <div className="panel-heading"><div><h2>{hasActualSpending ? "Actual spending" : "Budget allocation"}</h2><p>{hasActualSpending ? "By category this month" : "Your planned monthly categories"}</p></div></div>
                  <div className="spending-content">
                    <div className="donut">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={pieData} innerRadius={58} outerRadius={82} paddingAngle={3} dataKey="value" stroke="none">
                            {pieData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="donut-center"><span>{hasActualSpending ? "Actual" : "Budget"}</span><strong>{shortPeso(hasActualSpending ? totals.expenses : totals.coreBudget)}</strong></div>
                    </div>
                    <div className="category-list">
                      {spending.slice(0, 6).map((item) => (
                        <div key={item.category}><span className="color-dot" style={{ background: item.color }} /><span>{item.category}</span><strong>{shortPeso(hasActualSpending ? item.spent : item.limit)}</strong></div>
                      ))}
                    </div>
                  </div>
                </article>
              </section>

              <section className="bottom-grid">
                <article className="panel">
                  <div className="panel-heading">
                    <div><h2>July payables</h2><p>Pending obligations from the workbook</p></div>
                    <button className="text-button" onClick={() => setActiveView("Payables")}>View all <ArrowRight size={15} /></button>
                  </div>
                  <PayableList payables={filteredPayables.filter((item) => item.month === "July").slice(0, 5)} />
                </article>
                <article className="panel savings-panel">
                  <div className="panel-heading">
                    <div><h2>Savings goals</h2><p>Your bank progress</p></div>
                    <button className="round-add" onClick={() => openModal(savings.length ? "savings" : "goal")}><Plus size={18} /></button>
                  </div>
                  <div className="bank-list">
                    {savings.map((account) => {
                      const progress = Math.min((account.balance / account.target) * 100, 100);
                      return (
                        <div className="bank-card" key={account.id} style={{ background: account.tint }}>
                          <div className="bank-logo" style={{ color: account.color }}>{account.bank.slice(0, 1)}</div>
                          <div className="bank-main">
                            <div><strong>{account.bank}</strong><span>{account.label}</span></div>
                            <strong>{peso.format(account.balance)}</strong>
                          </div>
                          <div className="progress"><span style={{ width: `${progress}%`, background: account.color }} /></div>
                          <small>{Math.round(progress)}% of {peso.format(account.target)}</small>
                        </div>
                      );
                    })}
                  </div>
                </article>
              </section>
            </>
          )}

          {activeView === "Transactions" && (
            <section>
              <section className="page-heading">
                <div><span className="eyebrow">Money activity</span><h1>Transactions</h1><p>Every peso in and out, all in one place.</p></div>
                <button className="primary-button" onClick={() => openModal("transaction")}><Plus size={18} /> Add transaction</button>
              </section>
              <article className="panel full-panel"><TransactionList transactions={filteredTransactions} expanded /></article>
            </section>
          )}

          {activeView === "Budgets" && (
            <section>
              <section className="page-heading">
                <div><span className="eyebrow">Monthly plan</span><h1>Budgets</h1><p>Keep your spending limits realistic and visible.</p></div>
                <button className="primary-button" onClick={() => openModal("budget")}><Plus size={18} /> Add budget</button>
              </section>
              <div className="budget-grid">
                {spending.length === 0 && <div className="panel empty-state empty-card">No budgets yet. Add your first monthly category.</div>}
                {spending.map((item) => {
                  const progress = Math.min((item.spent / Math.max(item.limit, 1)) * 100, 100);
                  return (
                    <article className="panel budget-card" key={item.id}>
                      <div className="budget-top"><span className="color-dot large" style={{ background: item.color }} /><h2>{item.category}</h2><span className="section-tag">{item.section}</span></div>
                      <div className="budget-amount"><strong>{peso.format(item.spent)}</strong><span>of {peso.format(item.limit)}</span></div>
                      <div className="progress big"><span style={{ width: `${progress}%`, background: item.color }} /></div>
                      <div className="card-actions">
                        <span>{Math.round(progress)}% used</span>
                        <button onClick={() => openModal("budget", item)}><Pencil size={15} /> Edit</button>
                        <button className="danger-action" onClick={() => deleteItem("budgets", item)}><Trash2 size={15} /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {activeView === "Payables" && (
            <section>
              <section className="page-heading">
                <div><span className="eyebrow">June and July obligations</span><h1>Payables</h1><p>Track balances, priority, and payment status from your workbook.</p></div>
                <div className="heading-actions">
                  <button className="secondary-button" disabled={!payableOptions.length} onClick={() => openModal("payable-payment")}><HandCoins size={18} /> Record payment</button>
                  <button className="primary-button" onClick={() => openModal("payable-form")}><Plus size={18} /> Add payable</button>
                </div>
              </section>
              <div className="payable-summary">
                <div><span>June outstanding</span><strong>{peso.format(totals.junePayables)}</strong><small>{isImportedWorkbook ? "Workbook stated: ₱111,000" : "Current unpaid balance"}</small></div>
                <div><span>July outstanding</span><strong>{peso.format(totals.julyPayables)}</strong><small>{isImportedWorkbook ? "Workbook stated: ₱46,000" : "Current unpaid balance"}</small></div>
                <div><span>{isImportedWorkbook ? "July variance" : "Total outstanding"}</span><strong>{peso.format(isImportedWorkbook ? totals.julyPayables - 46000 : totals.junePayables + totals.julyPayables)}</strong><small>{isImportedWorkbook ? "Calculated less stated total" : "June and July combined"}</small></div>
              </div>
              <article className="panel full-panel">
                <div className="panel-heading">
                  <div><h2>All payables</h2><p>Cancelled entries remain visible for an accurate record.</p></div>
                </div>
                <PayableList payables={filteredPayables} expanded onEdit={(item) => openModal("payable-form", item)} onDelete={(item) => deleteItem("payables", item)} />
              </article>
            </section>
          )}

          {activeView === "Savings" && (
            <section>
              <section className="page-heading">
                <div><span className="eyebrow">Future funds</span><h1>Savings</h1><p>Build goals across BPI, Metrobank, or any account you choose.</p></div>
                <button className="primary-button" onClick={() => openModal("goal")}><Plus size={18} /> Add savings goal</button>
              </section>
              <div className="savings-hero">
                <div><span>Total savings</span><strong>{peso.format(totals.saved)}</strong><p>You’re building momentum. Keep the habit going.</p></div>
                <PiggyBank size={74} strokeWidth={1.2} />
              </div>
              {importedAllocation > 0 && <div className="planned-callout">
                <div className="stat-icon orange"><TrendingUp size={21} /></div>
                <div><span>Workbook allocation</span><strong>{peso.format(importedAllocation)} planned for {plannedInvestment.source} in July</strong></div>
                <small>Kept separate from your BPI and Metrobank balances until you record an actual deposit.</small>
              </div>}
              <div className="savings-grid">
                {savings.length === 0 && <div className="panel empty-state empty-card">No savings goals yet. Add a bank or account to begin.</div>}
                {savings.map((account) => {
                  const progress = Math.min((account.balance / account.target) * 100, 100);
                  return (
                    <article className="panel account-card" key={account.id}>
                      <div className="account-head">
                        <div className="bank-logo large-logo" style={{ color: account.color, background: account.tint }}>{account.bank.slice(0, 1)}</div>
                        <div><span>{account.bank}</span><h2>{account.label}</h2></div>
                      </div>
                      <strong className="account-balance">{peso.format(account.balance)}</strong>
                      <div className="progress big"><span style={{ width: `${progress}%`, background: account.color }} /></div>
                      <div className="account-meta"><span>{Math.round(progress)}% funded</span><span>Goal: {peso.format(account.target)}</span></div>
                      <div className="goal-actions">
                        <button className="secondary-button" onClick={() => openModal("savings", account)}>Add deposit <Plus size={16} /></button>
                        <button className="icon-button" onClick={() => openModal("goal", account)} aria-label="Edit goal"><Pencil size={16} /></button>
                        <button className="icon-button danger-action" onClick={() => deleteItem("savings", account)} aria-label="Delete goal"><Trash2 size={16} /></button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {modal === "transaction" && (
        <Modal title="Add a transaction" onClose={closeModal}>
          <form className="entry-form" onSubmit={addTransaction}>
            <label>Description<input name="title" required placeholder="e.g. Grocery run" /></label>
            <div className="form-row">
              <label>Amount<input name="amount" type="number" min="1" required placeholder="0" /></label>
              <label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
            </div>
            <div className="form-row">
              <label>Category<select name="category">{budgets.map((item) => <option value={item.id} key={item.id}>{item.category}</option>)}<option value="Income">Income</option><option value="Other">Other</option></select></label>
              <label>Account<select name="account"><option>BPI</option><option>Metrobank</option><option>Cash</option></select></label>
            </div>
            <label>Date<input name="date" type="date" defaultValue="2026-06-09" required /></label>
            <button className="primary-button form-submit" type="submit">Save transaction</button>
          </form>
        </Modal>
      )}

      {modal === "budget" && (
        <Modal title={selectedItem ? "Edit budget" : "Add a budget"} onClose={closeModal}>
          <form className="entry-form" onSubmit={saveBudget}>
            <label>Category<input name="category" required defaultValue={selectedItem?.category || ""} placeholder="e.g. Groceries" /></label>
            <div className="form-row">
              <label>Section<select name="section" defaultValue={selectedItem?.section || "Expense"}><option>Expense</option><option>Bill</option></select></label>
              <label>Monthly limit<input name="limit" type="number" min="0" required defaultValue={selectedItem?.limit || ""} placeholder="0" /></label>
            </div>
            <button className="primary-button form-submit" type="submit">{selectedItem ? "Save changes" : "Create budget"}</button>
          </form>
        </Modal>
      )}

      {modal === "payable-form" && (
        <Modal title={selectedItem ? "Edit payable" : "Add a payable"} onClose={closeModal}>
          <form className="entry-form" onSubmit={savePayable}>
            <label>Payable name<input name="title" required defaultValue={selectedItem?.title || ""} placeholder="e.g. Credit card balance" /></label>
            <div className="form-row">
              <label>Month<select name="month" defaultValue={selectedItem?.month || "July"}>{["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((month) => <option key={month}>{month}</option>)}</select></label>
              <label>Amount due<input name="amount" type="number" min="0" required defaultValue={selectedItem?.amount ?? ""} placeholder="0" /></label>
            </div>
            <div className="form-row">
              <label>Status<select name="status" defaultValue={selectedItem?.status || "Pending"}>{["Pending", "Partial", "Paid", "Cancelled"].map((status) => <option key={status}>{status}</option>)}</select></label>
              <label>Priority<select name="priority" defaultValue={selectedItem?.priority || "Normal"}><option>Normal</option><option>High</option><option>Low</option></select></label>
            </div>
            <button className="primary-button form-submit" type="submit">{selectedItem ? "Save changes" : "Create payable"}</button>
          </form>
        </Modal>
      )}

      {modal === "payable-payment" && (
        <Modal title="Record a payable payment" onClose={closeModal}>
          <form className="entry-form" onSubmit={recordPayablePayment}>
            <label>Payable<select name="payable">{payableOptions.map((item) => <option value={item.id} key={item.id}>{item.month} · {item.title} · {peso.format(item.amount - item.paid)}</option>)}</select></label>
            <label>Payment amount<input name="amount" type="number" min="1" required placeholder="0" /></label>
            <div className="saving-note"><HandCoins size={20} /><span>The payment reduces the selected balance and marks it partial or paid.</span></div>
            <button className="primary-button form-submit" type="submit">Record payment</button>
          </form>
        </Modal>
      )}

      {modal === "goal" && (
        <Modal title={selectedItem ? "Edit savings goal" : "Add a savings goal"} onClose={closeModal}>
          <form className="entry-form" onSubmit={saveGoal}>
            <div className="form-row">
              <label>Bank or account<input name="bank" required defaultValue={selectedItem?.bank || ""} placeholder="e.g. BPI" /></label>
              <label>Goal name<input name="label" required defaultValue={selectedItem?.label || ""} placeholder="Emergency fund" /></label>
            </div>
            <div className="form-row">
              <label>Current balance<input name="balance" type="number" min="0" required defaultValue={selectedItem?.balance ?? 0} /></label>
              <label>Target amount<input name="target" type="number" min="1" required defaultValue={selectedItem?.target || ""} placeholder="50000" /></label>
            </div>
            <button className="primary-button form-submit" type="submit">{selectedItem ? "Save changes" : "Create savings goal"}</button>
          </form>
        </Modal>
      )}

      {modal === "savings" && (
        <Modal title="Add to savings" onClose={closeModal}>
          <form className="entry-form" onSubmit={addSavings}>
            <label>Bank<select name="bank" defaultValue={selectedItem?.id}>{savings.map((item) => <option value={item.id} key={item.id}>{item.bank} · {item.label}</option>)}</select></label>
            <label>Deposit amount<input name="amount" type="number" min="1" required placeholder="0" /></label>
            <div className="saving-note"><PiggyBank size={20} /><span>This records your progress only. It does not connect to or move money from your bank.</span></div>
            <button className="primary-button form-submit" type="submit">Record deposit</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function TransactionList({ transactions, expanded = false }) {
  return (
    <div className={`transaction-list ${expanded ? "expanded" : ""}`}>
      {transactions.length === 0 && <div className="empty-state">No matching transactions found.</div>}
      {transactions.map((item) => {
        const Icon = categoryIcons[item.category] || ReceiptText;
        return (
          <div className="transaction" key={item.id}>
            <div className={`transaction-icon ${item.type}`}><Icon size={18} /></div>
            <div className="transaction-name"><strong>{item.title}</strong><span>{item.category} · {item.account}</span></div>
            {expanded && <span className="transaction-date">{new Date(`${item.date}T00:00:00`).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}</span>}
            <strong className={item.type === "income" ? "money income" : "money"}>
              {item.type === "income" ? "+" : "−"}{shortPeso(item.amount)}
            </strong>
          </div>
        );
      })}
    </div>
  );
}

function PayableList({ payables, expanded = false, onEdit, onDelete }) {
  return (
    <div className={`payable-list ${expanded ? "expanded" : ""}`}>
      {payables.length === 0 && <div className="empty-state">No matching payables found.</div>}
      {payables.map((item) => {
        const balance = Math.max(item.amount - item.paid, 0);
        return (
          <div className={`payable-row ${item.status.toLowerCase()}`} key={item.id}>
            <div className="payable-icon"><HandCoins size={18} /></div>
            <div className="transaction-name">
              <strong>{item.title}</strong>
              <span>{item.month} · {item.priority} priority</span>
            </div>
            {expanded && <span className={`status-pill ${item.status.toLowerCase()}`}>{item.status}</span>}
            {expanded && <span className="paid-copy">Paid {peso.format(item.paid)}</span>}
            <strong className="money">{peso.format(balance)}</strong>
            {expanded && onEdit && <div className="row-actions"><button onClick={() => onEdit(item)} aria-label="Edit payable"><Pencil size={15} /></button><button className="danger-action" onClick={() => onDelete(item)} aria-label="Delete payable"><Trash2 size={15} /></button></div>}
          </div>
        );
      })}
    </div>
  );
}

export default App;
