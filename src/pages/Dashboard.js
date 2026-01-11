import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { db } from "../services/firebase";
import {
  addDoc,
  collection,
  getDocs,
  doc,
  deleteDoc,
} from "firebase/firestore";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

export default function Dashboard() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const [transaction, setTransaction] = useState({
    amount: "",
    type: "income",
    category: "",
    note: "",
    date: "",
  });

  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [stats, setStats] = useState({
    income: 0,
    expense: 0,
    balance: 0,
  });
  const [chartData, setChartData] = useState([]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    if (!transaction.amount || !transaction.date) return;

    await addDoc(
      collection(db, "users", user.uid, "transactions"),
      transaction
    );

    setTransaction({
      amount: "",
      type: "income",
      category: "",
      note: "",
      date: "",
    });

    fetchTransactions();
  };

  const deleteTransaction = async (id) => {
    await deleteDoc(doc(db, "users", user.uid, "transactions", id));
    fetchTransactions();
  };

  const fetchTransactions = async () => {
    const querySnapshot = await getDocs(
      collection(db, "users", user.uid, "transactions")
    );

    const data = [];
    querySnapshot.forEach((d) => {
      data.push({ id: d.id, ...d.data() });
    });

    data.sort((a, b) => new Date(b.date) - new Date(a.date));
    setTransactions(data);

    let inc = 0;
    let exp = 0;
    const monthlyData = {};

    data.forEach((t) => {
      const month = t.date?.slice(0, 7);

      if (!monthlyData[month]) {
        monthlyData[month] = { month, income: 0, expense: 0 };
      }

      if (t.type === "income") {
        inc += Number(t.amount);
        monthlyData[month].income += Number(t.amount);
      }

      if (t.type === "expense") {
        exp += Number(t.amount);
        monthlyData[month].expense += Number(t.amount);
      }
    });

    setStats({
      income: inc,
      expense: exp,
      balance: inc - exp,
    });

    setChartData(Object.values(monthlyData));
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const pieData = [
    { name: "Income", value: stats.income },
    { name: "Expense", value: stats.expense },
  ];

  const COLORS = ["#22c55e", "#ef4444"];

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1 ml-64 p-6">
        {/* Top bar */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-700">
            Welcome, {user?.email}
          </h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded-lg shadow"
          >
            Logout
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded shadow">
            <h3 className="font-semibold text-gray-700">Income</h3>
            <p className="text-2xl font-bold text-green-600">₹{stats.income}</p>
          </div>
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow">
            <h3 className="font-semibold text-gray-700">Expense</h3>
            <p className="text-2xl font-bold text-red-600">₹{stats.expense}</p>
          </div>
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded shadow">
            <h3 className="font-semibold text-gray-700">Balance</h3>
            <p className="text-2xl font-bold text-blue-600">₹{stats.balance}</p>
          </div>
        </div>

        {/* Add transaction form */}
        <form
          onSubmit={addTransaction}
          className="bg-white p-6 rounded-xl shadow-lg mb-8 flex flex-wrap gap-4 items-center"
        >
          <input
            type="number"
            placeholder="Amount"
            className="border p-2 rounded w-[120px]"
            value={transaction.amount}
            onChange={(e) =>
              setTransaction({ ...transaction, amount: e.target.value })
            }
            required
          />

          <select
            className="border p-2 rounded"
            value={transaction.type}
            onChange={(e) =>
              setTransaction({ ...transaction, type: e.target.value })
            }
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <input
            type="text"
            placeholder="Category"
            className="border p-2 rounded"
            value={transaction.category}
            onChange={(e) =>
              setTransaction({ ...transaction, category: e.target.value })
            }
          />

          <input
            type="date"
            className="border p-2 rounded"
            value={transaction.date}
            onChange={(e) =>
              setTransaction({ ...transaction, date: e.target.value })
            }
            required
          />

          <input
            type="text"
            placeholder="Note"
            className="border p-2 rounded w-[200px]"
            value={transaction.note}
            onChange={(e) =>
              setTransaction({ ...transaction, note: e.target.value })
            }
          />

          <button className="bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-2 rounded-lg shadow">
            Add
          </button>
        </form>

        {/* Filter buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setFilter("all")}
            className="px-3 py-1 rounded bg-gray-300"
          >
            All
          </button>
          <button
            onClick={() => setFilter("income")}
            className="px-3 py-1 rounded bg-green-300"
          >
            Income
          </button>
          <button
            onClick={() => setFilter("expense")}
            className="px-3 py-1 rounded bg-red-300"
          >
            Expense
          </button>
        </div>

        {/* Pie chart */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Income vs Expense
          </h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar chart */}
        <div className="bg-white p-6 rounded-xl shadow-lg mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Monthly Trends
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="income" fill="#22c55e" />
              <Bar dataKey="expense" fill="#ef4444" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction history */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">
            Transaction History
          </h2>

          {transactions.length === 0 && (
            <p className="text-gray-500">No transactions yet.</p>
          )}

          {transactions
            .filter((t) => (filter === "all" ? true : t.type === filter))
            .map((t) => (
              <div
                key={t.id}
                className={`flex justify-between items-center p-3 rounded-lg shadow mb-2 bg-gray-50 border-l-4 ${
                  t.type === "income"
                    ? "border-green-500"
                    : "border-red-500"
                }`}
              >
                <div>
                  <p className="font-medium">
                    {t.type === "income" ? "🟢" : "🔴"} ₹{t.amount} —{" "}
                    {t.category || "Other"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {t.date} — {t.note}
                  </p>
                </div>
                <button
                  onClick={() => deleteTransaction(t.id)}
                  className="text-red-500 hover:text-red-700 font-medium"
                >
                  Delete
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
