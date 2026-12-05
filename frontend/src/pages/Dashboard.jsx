import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
  LayoutDashboard,
  Users,
  Wallet,
  Search,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Calendar,
  ArrowLeft,
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 5;

const emptyOrderForm = {
  customerName: '',
  phone: '',
  dressType: '',
  measurements: '',
  totalAmount: '',
  advancePaid: '',
  deliveryDate: '',
  status: 'Pending',
};

const emptyExpenseForm = {
  title: '',
  amount: '',
  category: 'Material',
  date: new Date().toISOString().split('T')[0],
};

const Dashboard = () => {
  // 'overview' | 'orders' | 'add-order' | 'expenses' | 'add-expense'
  const [activeTab, setActiveTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Add Forms
  const [orderForm, setOrderForm] = useState(emptyOrderForm);
  const [expenseForm, setExpenseForm] = useState(emptyExpenseForm);

  // Edit States
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [editOrderData, setEditOrderData] = useState(emptyOrderForm);

  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [editExpenseData, setEditExpenseData] = useState(emptyExpenseForm);

  // Orders Filter, Search & Pagination
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderPage, setOrderPage] = useState(1);

  // Expenses Filter, Search & Pagination
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('All');
  const [expensePage, setExpensePage] = useState(1);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [ordRes, expRes] = await Promise.all([
        axios.get(`${API_URL}/orders`),
        axios.get(`${API_URL}/expenses`),
      ]);
      setOrders(ordRes.data || []);
      setExpenses(expRes.data || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Financial Summary
  const summary = useMemo(() => {
    const totalOrderValue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const totalAdvanceCollected = orders.reduce((sum, o) => sum + Number(o.advancePaid || 0), 0);
    const customerBalanceDue = totalOrderValue - totalAdvanceCollected;
    const totalShopExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const netBalanceInHand = totalAdvanceCollected - totalShopExpenses;

    return {
      totalOrderValue,
      totalAdvanceCollected,
      customerBalanceDue,
      totalShopExpenses,
      netBalanceInHand,
    };
  }, [orders, expenses]);

  // --- CREATE HANDLERS (Auto return to table on save) ---
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/orders`, {
        ...orderForm,
        totalAmount: Number(orderForm.totalAmount),
        advancePaid: Number(orderForm.advancePaid || 0),
      });
      setOrderForm(emptyOrderForm);
      setOrderPage(1);
      await fetchAllData();
      setActiveTab('orders');
    } catch (err) {
      console.error('Error adding order:', err);
      alert('Failed to save customer order');
    }
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/expenses`, {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      setExpenseForm({
        ...emptyExpenseForm,
        date: new Date().toISOString().split('T')[0],
      });
      setExpensePage(1);
      await fetchAllData();
      setActiveTab('expenses');
    } catch (err) {
      console.error('Error adding expense:', err);
      alert('Failed to save shop expense');
    }
  };

  // --- EDIT & CLOSE (DELETE) ORDER HANDLERS ---
  const startEditOrder = (order) => {
    setEditingOrderId(order._id);
    setEditOrderData({
      customerName: order.customerName || '',
      phone: order.phone || '',
      dressType: order.dressType || '',
      measurements: order.measurements || '',
      totalAmount: order.totalAmount ?? '',
      advancePaid: order.advancePaid ?? '',
      deliveryDate: order.deliveryDate ? order.deliveryDate.split('T')[0] : '',
      status: order.status || 'Pending',
    });
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/orders/${editingOrderId}`, {
        ...editOrderData,
        totalAmount: Number(editOrderData.totalAmount),
        advancePaid: Number(editOrderData.advancePaid || 0),
      });
      setEditingOrderId(null);
      fetchAllData();
    } catch (err) {
      console.error('Error updating order:', err);
      alert('Failed to update order');
    }
  };

  const handleCloseOrder = async (id, name) => {
    const ok = window.confirm(`Close/remove order for "${name}"?`);
    if (!ok) return;
    try {
      await axios.delete(`${API_URL}/orders/${id}`);
      fetchAllData();
    } catch (err) {
      console.error('Error deleting order:', err);
      alert('Failed to close order');
    }
  };

  // --- EDIT & CLOSE (DELETE) EXPENSE HANDLERS ---
  const startEditExpense = (expense) => {
    setEditingExpenseId(expense._id);
    setEditExpenseData({
      title: expense.title || '',
      amount: expense.amount ?? '',
      category: expense.category || 'Material',
      date: expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0],
    });
  };

  const handleUpdateExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/expenses/${editingExpenseId}`, {
        ...editExpenseData,
        amount: Number(editExpenseData.amount),
      });
      setEditingExpenseId(null);
      fetchAllData();
    } catch (err) {
      console.error('Error updating expense:', err);
      alert('Failed to update expense');
    }
  };

  const handleCloseExpense = async (id, title) => {
    const ok = window.confirm(`Close/remove expense "${title}"?`);
    if (!ok) return;
    try {
      await axios.delete(`${API_URL}/expenses/${id}`);
      fetchAllData();
    } catch (err) {
      console.error('Error deleting expense:', err);
      alert('Failed to close expense');
    }
  };

  // --- FILTERED & PAGINATED ORDERS ---
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.phone || '').toLowerCase().includes(q) ||
        (o.dressType || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const totalOrderPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safeOrderPage = Math.min(orderPage, totalOrderPages);
  const paginatedOrders = filteredOrders.slice(
    (safeOrderPage - 1) * PAGE_SIZE,
    safeOrderPage * PAGE_SIZE
  );

  // --- FILTERED & PAGINATED EXPENSES ---
  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      const matchesCat =
        expenseCategoryFilter === 'All' || exp.category === expenseCategoryFilter;
      const q = expenseSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (exp.title || '').toLowerCase().includes(q) ||
        (exp.category || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [expenses, expenseSearch, expenseCategoryFilter]);

  const totalExpensePages = Math.max(1, Math.ceil(filteredExpenses.length / PAGE_SIZE));
  const safeExpensePage = Math.min(expensePage, totalExpensePages);
  const paginatedExpenses = filteredExpenses.slice(
    (safeExpensePage - 1) * PAGE_SIZE,
    safeExpensePage * PAGE_SIZE
  );

  const upcomingDeliveries = useMemo(() => {
    return orders.filter((o) => o.status !== 'Delivered').slice(0, 4);
  }, [orders]);

  const isOrdersSection = activeTab === 'orders' || activeTab === 'add-order';
  const isExpensesSection = activeTab === 'expenses' || activeTab === 'add-expense';

  return (
    <div className="min-h-[calc(100vh-65px)] flex flex-col md:flex-row bg-gray-50">
      {/* LEFT SIDEBAR */}
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-rose-100 p-3 md:p-4 flex flex-col justify-between">
        <div>
          <div className="px-2 py-1 md:px-3 md:py-2 mb-2 md:mb-4">
            <p className="text-[11px] uppercase tracking-wider text-rose-600 font-semibold">
              Boutique Manager
            </p>
            <h2 className="text-base md:text-lg font-bold text-gray-900">Fashion and Fashion</h2>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setActiveTab('overview')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition ${
                activeTab === 'overview'
                  ? 'bg-rose-800 text-white'
                  : 'text-gray-700 hover:bg-rose-50'
              }`}
            >
              <LayoutDashboard size={17} />
              Overview
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`shrink-0 md:w-full flex items-center justify-between gap-2 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition ${
                isOrdersSection
                  ? 'bg-rose-800 text-white'
                  : 'text-gray-700 hover:bg-rose-50'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users size={17} />
                Customers
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 font-semibold">
                {orders.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('expenses')}
              className={`shrink-0 md:w-full flex items-center justify-between gap-2 px-3 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-medium transition ${
                isExpensesSection
                  ? 'bg-rose-800 text-white'
                  : 'text-gray-700 hover:bg-rose-50'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Wallet size={17} />
                Shop Expenses
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-900 font-semibold">
                {expenses.length}
              </span>
            </button>
          </nav>
        </div>

        <div className="hidden md:block mt-6 bg-rose-50 border border-rose-200 rounded-xl p-3.5">
          <p className="text-xs text-rose-800 font-medium">Net Cash Balance</p>
          <p className="text-xl font-bold text-rose-950 mt-0.5">
            ₹{summary.netBalanceInHand.toLocaleString()}
          </p>
          <p className="text-[11px] text-gray-600 mt-1">
            Due from customers: ₹{summary.customerBalanceDue.toLocaleString()}
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-4 md:p-6 max-w-7xl mx-auto w-full space-y-6">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {activeTab === 'overview' && 'Boutique Overview'}
              {activeTab === 'orders' && 'Customers & Orders'}
              {activeTab === 'add-order' && 'Add New Customer Order'}
              {activeTab === 'expenses' && 'Shop Daily Expenses'}
              {activeTab === 'add-expense' && 'Add New Shop Expense'}
            </h1>
            <p className="text-sm text-gray-500">
              {activeTab === 'overview' && 'Overall balance, income, expenses, and upcoming deliveries.'}
              {activeTab === 'orders' && 'View and manage all customer stitching orders.'}
              {activeTab === 'add-order' && 'Fill customer order details and save to return to the table.'}
              {activeTab === 'expenses' && 'View and manage daily boutique expenses.'}
              {activeTab === 'add-expense' && 'Fill expense details and save to return to the table.'}
            </p>
          </div>
          {loading && <span className="text-xs text-rose-700 font-medium">Syncing...</span>}
        </div>

        {/* ================= OVERVIEW TAB ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500 font-medium">Total Order Value</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  ₹{summary.totalOrderValue.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Collected: ₹{summary.totalAdvanceCollected.toLocaleString()}
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500 font-medium">Customer Balance Due</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">
                  ₹{summary.customerBalanceDue.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">Pending on delivery</p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500 font-medium">Total Shop Expenses</p>
                <p className="text-2xl font-bold text-red-600 mt-1">
                  ₹{summary.totalShopExpenses.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">{expenses.length} expense entries</p>
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                <p className="text-xs text-gray-500 font-medium">Net Balance in Hand</p>
                <p className="text-2xl font-bold text-emerald-700 mt-1">
                  ₹{summary.netBalanceInHand.toLocaleString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">Collected minus expenses</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-rose-800" />
                    <h2 className="font-bold text-gray-900">Upcoming Deliveries</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-rose-800 hover:underline"
                  >
                    View Orders Table →
                  </button>
                </div>

                {upcomingDeliveries.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4">No pending deliveries right now.</p>
                ) : (
                  <div className="divide-y">
                    {upcomingDeliveries.map((o) => (
                      <div key={o._id} className="py-2.5 flex items-center justify-between text-sm">
                        <div>
                          <p className="font-semibold text-gray-900">{o.customerName}</p>
                          <p className="text-xs text-gray-500">{o.dressType}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-semibold text-rose-800">
                            {o.deliveryDate ? new Date(o.deliveryDate).toLocaleDateString() : '-'}
                          </p>
                          <p className="text-xs text-amber-700 font-medium">
                            Due: ₹{(Number(o.totalAmount || 0) - Number(o.advancePaid || 0)).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center gap-2">
                    <Wallet size={18} className="text-gray-800" />
                    <h2 className="font-bold text-gray-900">Recent Shop Expenses</h2>
                  </div>
                  <button
                    onClick={() => setActiveTab('expenses')}
                    className="text-xs font-semibold text-rose-800 hover:underline"
                  >
                    View Expenses Table →
                  </button>
                </div>

                {expenses.length === 0 ? (
                  <p className="text-sm text-gray-500 py-4">No expenses recorded yet.</p>
                ) : (
                  <div className="divide-y">
                    {expenses.slice(0, 4).map((exp) => (
                      <div key={exp._id} className="py-2.5 flex items-center justify-between text-sm">
                        <div>
                          <p className="font-semibold text-gray-900">{exp.title}</p>
                          <p className="text-xs text-gray-500">{exp.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-600">
                            ₹{Number(exp.amount || 0).toLocaleString()}
                          </p>
                          <p className="text-xs text-gray-400">
                            {exp.date ? new Date(exp.date).toLocaleDateString() : '-'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= ADD NEW ORDER PAGE VIEW ================= */}
        {activeTab === 'add-order' && (
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm border border-rose-100 space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle size={20} className="text-rose-800" />
                <h2 className="text-lg font-bold text-gray-900">Customer Order Form</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={16} />
                Back to Table
              </button>
            </div>

            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Anitha Reddy"
                    value={orderForm.customerName}
                    onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 9876543210"
                    value={orderForm.phone}
                    onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Dress / Work Type *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bridal Maggam Blouse"
                    value={orderForm.dressType}
                    onChange={(e) => setOrderForm({ ...orderForm, dressType: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Total Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="2500"
                    value={orderForm.totalAmount}
                    onChange={(e) => setOrderForm({ ...orderForm, totalAmount: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Advance Paid (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="1000"
                    value={orderForm.advancePaid}
                    onChange={(e) => setOrderForm({ ...orderForm, advancePaid: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Delivery Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={orderForm.deliveryDate}
                    onChange={(e) => setOrderForm({ ...orderForm, deliveryDate: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                  <select
                    value={orderForm.status}
                    onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm bg-white"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Stitching">Stitching</option>
                    <option value="Ready">Ready</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Measurements / Notes
                </label>
                <input
                  type="text"
                  placeholder="Blouse length 14.5, chest 36, sleeve 10..."
                  value={orderForm.measurements}
                  onChange={(e) => setOrderForm({ ...orderForm, measurements: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2.5 rounded-lg border text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-rose-800 hover:bg-rose-900 text-white text-sm font-semibold transition"
                >
                  Save & Return to Table
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= ORDERS TABLE VIEW ================= */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setActiveTab('add-order')}
                className="inline-flex items-center gap-2 bg-rose-800 hover:bg-rose-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition"
              >
                <PlusCircle size={17} />
                Add New Order
              </button>
            </div>

            {editingOrderId && (
              <div className="bg-amber-50 border border-amber-300 p-5 rounded-xl shadow space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-amber-950">Edit Customer Order</h3>
                  <button
                    onClick={() => setEditingOrderId(null)}
                    className="text-gray-600 hover:text-black"
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleUpdateOrder} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Customer Name"
                    value={editOrderData.customerName}
                    onChange={(e) => setEditOrderData({ ...editOrderData, customerName: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone"
                    value={editOrderData.phone}
                    onChange={(e) => setEditOrderData({ ...editOrderData, phone: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Dress Type"
                    value={editOrderData.dressType}
                    onChange={(e) => setEditOrderData({ ...editOrderData, dressType: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Total Amount"
                    value={editOrderData.totalAmount}
                    onChange={(e) => setEditOrderData({ ...editOrderData, totalAmount: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Advance Paid"
                    value={editOrderData.advancePaid}
                    onChange={(e) => setEditOrderData({ ...editOrderData, advancePaid: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={editOrderData.status}
                    onChange={(e) => setEditOrderData({ ...editOrderData, status: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Stitching">Stitching</option>
                    <option value="Ready">Ready</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={editOrderData.deliveryDate}
                    onChange={(e) => setEditOrderData({ ...editOrderData, deliveryDate: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Measurements / Notes"
                    value={editOrderData.measurements}
                    onChange={(e) => setEditOrderData({ ...editOrderData, measurements: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm sm:col-span-2"
                  />
                  <div className="sm:col-span-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingOrderId(null)}
                      className="px-4 py-2 rounded-lg border bg-white text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold"
                    >
                      Update Order
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-gray-900">Customers & Orders Table</h2>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search name, phone, item..."
                      value={orderSearch}
                      onChange={(e) => {
                        setOrderSearch(e.target.value);
                        setOrderPage(1);
                      }}
                      className="pl-9 pr-3 py-1.5 border rounded-lg text-sm"
                    />
                  </div>

                  <select
                    value={orderStatusFilter}
                    onChange={(e) => {
                      setOrderStatusFilter(e.target.value);
                      setOrderPage(1);
                    }}
                    className="border rounded-lg px-3 py-1.5 text-sm bg-white"
                  >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Stitching">Stitching</option>
                    <option value="Ready">Ready</option>
                    <option value="Delivered">Delivered</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-600 whitespace-nowrap">
                      <th className="p-3">Customer</th>
                      <th className="p-3">Dress / Work</th>
                      <th className="p-3">Delivery</th>
                      <th className="p-3">Total / Advance</th>
                      <th className="p-3">Balance</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedOrders.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="p-6 text-center text-gray-500">
                          No matching customer orders found.
                        </td>
                      </tr>
                    ) : (
                      paginatedOrders.map((order) => {
                        const due = Number(order.totalAmount || 0) - Number(order.advancePaid || 0);
                        return (
                          <tr key={order._id} className="border-b hover:bg-rose-50/30">
                            <td className="p-3 whitespace-nowrap">
                              <div className="font-semibold text-gray-900">{order.customerName}</div>
                              <div className="text-xs text-gray-500">{order.phone}</div>
                            </td>
                            <td className="p-3">
                              <div className="font-medium text-gray-800">{order.dressType}</div>
                              {order.measurements && (
                                <div className="text-xs text-gray-500 truncate max-w-[200px]">
                                  {order.measurements}
                                </div>
                              )}
                            </td>
                            <td className="p-3 font-medium text-rose-800 whitespace-nowrap">
                              {order.deliveryDate
                                ? new Date(order.deliveryDate).toLocaleDateString()
                                : '-'}
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              ₹{Number(order.totalAmount || 0).toLocaleString()} /{' '}
                              <span className="text-emerald-700 font-medium">
                                ₹{Number(order.advancePaid || 0).toLocaleString()}
                              </span>
                            </td>
                            <td className="p-3 font-bold text-amber-700 whitespace-nowrap">
                              ₹{due.toLocaleString()}
                            </td>
                            <td className="p-3 whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-900">
                                {order.status}
                              </span>
                            </td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => startEditOrder(order)}
                                  className="p-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100"
                                  title="Edit Order"
                                >
                                  <Pencil size={15} />
                                </button>
                                <button
                                  onClick={() => handleCloseOrder(order._id, order.customerName)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold"
                                  title="Close Order"
                                >
                                  <Trash2 size={14} />
                                  Close
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-gray-600">
                <span>
                  Showing {paginatedOrders.length} of {filteredOrders.length} orders
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={safeOrderPage <= 1}
                    onClick={() => setOrderPage((p) => Math.max(1, p - 1))}
                    className="p-1.5 border rounded-md disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="font-semibold">
                    Page {safeOrderPage} of {totalOrderPages}
                  </span>
                  <button
                    disabled={safeOrderPage >= totalOrderPages}
                    onClick={() => setOrderPage((p) => Math.min(totalOrderPages, p + 1))}
                    className="p-1.5 border rounded-md disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ADD NEW EXPENSE PAGE VIEW ================= */}
        {activeTab === 'add-expense' && (
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-sm border border-rose-100 space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <PlusCircle size={20} className="text-gray-800" />
                <h2 className="text-lg font-bold text-gray-900">Shop Expense Form</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('expenses')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft size={16} />
                Back to Table
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Expense Title / Item *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cotton lining, Zardosi beads, Tailor advance"
                    value={expenseForm.title}
                    onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Amount Spent (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="450"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className="w-full border rounded-lg px-3 py-2.5 text-sm bg-white"
                  >
                    <option value="Material">Material / Cloth</option>
                    <option value="Salary">Tailor / Worker Salary</option>
                    <option value="Shop">Rent / Electricity / Shop</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="w-full sm:w-64">
                <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
                <input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('expenses')}
                  className="px-4 py-2.5 rounded-lg border text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-lg bg-gray-900 hover:bg-black text-white text-sm font-semibold transition"
                >
                  Save & Return to Table
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= EXPENSES TABLE VIEW ================= */}
        {activeTab === 'expenses' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setActiveTab('add-expense')}
                className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition"
              >
                <PlusCircle size={17} />
                Add New Expense
              </button>
            </div>

            {editingExpenseId && (
              <div className="bg-amber-50 border border-amber-300 p-5 rounded-xl shadow space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-amber-950">Edit Shop Expense</h3>
                  <button
                    onClick={() => setEditingExpenseId(null)}
                    className="text-gray-600 hover:text-black"
                  >
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleUpdateExpense} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Expense Title"
                    value={editExpenseData.title}
                    onChange={(e) => setEditExpenseData({ ...editExpenseData, title: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Amount"
                    value={editExpenseData.amount}
                    onChange={(e) => setEditExpenseData({ ...editExpenseData, amount: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={editExpenseData.category}
                    onChange={(e) => setEditExpenseData({ ...editExpenseData, category: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="Material">Material / Cloth</option>
                    <option value="Salary">Tailor / Worker Salary</option>
                    <option value="Shop">Rent / Electricity / Shop</option>
                    <option value="Other">Other</option>
                  </select>
                  <input
                    type="date"
                    value={editExpenseData.date}
                    onChange={(e) => setEditExpenseData({ ...editExpenseData, date: e.target.value })}
                    className="border bg-white rounded-lg px-3 py-2 text-sm"
                  />
                  <div className="sm:col-span-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingExpenseId(null)}
                      className="px-4 py-2 rounded-lg border bg-white text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold"
                    >
                      Update Expense
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-gray-900">Shop Expenses Table</h2>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search expense..."
                      value={expenseSearch}
                      onChange={(e) => {
                        setExpenseSearch(e.target.value);
                        setExpensePage(1);
                      }}
                      className="pl-9 pr-3 py-1.5 border rounded-lg text-sm"
                    />
                  </div>

                  <select
                    value={expenseCategoryFilter}
                    onChange={(e) => {
                      setExpenseCategoryFilter(e.target.value);
                      setExpensePage(1);
                    }}
                    className="border rounded-lg px-3 py-1.5 text-sm bg-white"
                  >
                    <option value="All">All Categories</option>
                    <option value="Material">Material / Cloth</option>
                    <option value="Salary">Tailor / Worker Salary</option>
                    <option value="Shop">Rent / Electricity / Shop</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b bg-gray-50 text-gray-600 whitespace-nowrap">
                      <th className="p-3">Expense Title</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedExpenses.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-6 text-center text-gray-500">
                          No matching shop expenses found.
                        </td>
                      </tr>
                    ) : (
                      paginatedExpenses.map((exp) => (
                        <tr key={exp._id} className="border-b hover:bg-rose-50/30">
                          <td className="p-3 font-medium text-gray-900">{exp.title}</td>
                          <td className="p-3 whitespace-nowrap">
                            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              {exp.category}
                            </span>
                          </td>
                          <td className="p-3 text-gray-600 whitespace-nowrap">
                            {exp.date ? new Date(exp.date).toLocaleDateString() : '-'}
                          </td>
                          <td className="p-3 font-bold text-red-600 whitespace-nowrap">
                            ₹{Number(exp.amount || 0).toLocaleString()}
                          </td>
                          <td className="p-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => startEditExpense(exp)}
                                className="p-1.5 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100"
                                title="Edit Expense"
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                onClick={() => handleCloseExpense(exp._id, exp.title)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold"
                                title="Close Expense"
                              >
                                <Trash2 size={14} />
                                Close
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-gray-600">
                <span>
                  Showing {paginatedExpenses.length} of {filteredExpenses.length} expenses
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={safeExpensePage <= 1}
                    onClick={() => setExpensePage((p) => Math.max(1, p - 1))}
                    className="p-1.5 border rounded-md disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="font-semibold">
                    Page {safeExpensePage} of {totalExpensePages}
                  </span>
                  <button
                    disabled={safeExpensePage >= totalExpensePages}
                    onClick={() => setExpensePage((p) => Math.min(totalExpensePages, p + 1))}
                    className="p-1.5 border rounded-md disabled:opacity-40 hover:bg-gray-50"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;