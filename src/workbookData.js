export const initialTransactions = [];

export const initialBudgets = [
  { id: "budget-coffee", category: "Coffee", section: "Expense", limit: 4000, color: "#9b6b43" },
  { id: "budget-food-grocery", category: "Food/Grocery", section: "Expense", limit: 4000, color: "#d58a3a" },
  { id: "budget-outside-food", category: "Outside Food", section: "Expense", limit: 3000, color: "#e2ad66" },
  { id: "budget-diesel", category: "Diesel", section: "Expense", limit: 10000, color: "#4f7893" },
  { id: "budget-date-date", category: "Date Date", section: "Expense", limit: 3000, color: "#a46b88" },
  { id: "budget-pickleball", category: "PickleBall", section: "Expense", limit: 2000, color: "#668f67" },
  { id: "budget-rent", category: "Rent", section: "Bill", limit: 9500, color: "#1f5d49" },
  { id: "budget-internet", category: "Internet", section: "Bill", limit: 1699, color: "#5e72a1" },
  { id: "budget-kuryente", category: "Kuryente", section: "Bill", limit: 2000, color: "#d4a72c" },
  { id: "budget-miming", category: "Miming", section: "Bill", limit: 5000, color: "#8c6baa" },
  { id: "budget-mama", category: "Mama", section: "Bill", limit: 8000, color: "#b65c58" },
  { id: "budget-daddy", category: "Daddy", section: "Bill", limit: 3000, color: "#5a7568" },
];

export const initialPayables = [
  { id: "jun-1", month: "June", title: "Payable 1", amount: 7350, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-2", month: "June", title: "Payable 2", amount: 9500, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-3", month: "June", title: "Payable 3", amount: 2000, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-4", month: "June", title: "Payable 4", amount: 7001, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-5", month: "June", title: "Payable 5", amount: 3400, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-6", month: "June", title: "Payable 6", amount: 7500, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jun-7", month: "June", title: "Payable 7", amount: 12927, paid: 0, status: "Pending", priority: "High" },
  { id: "jun-8", month: "June", title: "Payable 8", amount: 63000, paid: 0, status: "Pending", priority: "High" },
  { id: "jul-1", month: "July", title: "Payable 1", amount: 7350, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-2", month: "July", title: "Payable 2 - removed 9,500", amount: 0, paid: 0, status: "Cancelled", priority: "Normal" },
  { id: "jul-3", month: "July", title: "Payable 3", amount: 2400, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-4", month: "July", title: "Payable 4", amount: 2000, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-5", month: "July", title: "Payable 5", amount: 7001, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-6", month: "July", title: "Payable 6", amount: 5000, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-7", month: "July", title: "Payable 7", amount: 7500, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-8", month: "July", title: "Payable 8", amount: 6999, paid: 0, status: "Pending", priority: "Normal" },
  { id: "jul-9", month: "July", title: "Payable 9", amount: 9565, paid: 0, status: "Pending", priority: "Normal" },
];

export const initialSavings = [
  { id: "bpi", bank: "BPI", label: "Savings", balance: 0, target: 50000, color: "#a92532", tint: "#fff1f1" },
  { id: "metrobank", bank: "Metrobank", label: "Savings", balance: 0, target: 50000, color: "#176da8", tint: "#eef7fd" },
];

export const annualPlan = [
  { month: "Jan", core: 55199, total: 55199 },
  { month: "Feb", core: 55199, total: 55199 },
  { month: "Mar", core: 55199, total: 55199 },
  { month: "Apr", core: 55199, total: 55199 },
  { month: "May", core: 55199, total: 55199 },
  { month: "Jun", core: 55199, total: 167877 },
  { month: "Jul", core: 55199, total: 153014 },
  { month: "Aug", core: 55199, total: 55199 },
  { month: "Sep", core: 55199, total: 55199 },
  { month: "Oct", core: 55199, total: 55199 },
  { month: "Nov", core: 55199, total: 55199 },
  { month: "Dec", core: 55199, total: 55199 },
];

export const plannedInvestment = {
  month: "July",
  source: "Daddy",
  amount: 50000,
  status: "Planned",
};
