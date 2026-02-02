import { useState, useEffect, useMemo } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import { db } from "../services/firebase";
import {
  addDoc,
  collection,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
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
  const [filter] = useState("all");
  const [stats, setStats] = useState({ income: 0, expense: 0, balance: 0 });
  const [chartData, setChartData] = useState([]);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  // 🔥 REAL-TIME FIRESTORE LISTENER
  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "transactions"),
      orderBy("date", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));

      setTransactions(data);

      let inc = 0;
      let exp = 0;
      const monthly = {};

      data.forEach((t) => {
        const month = t.date?.slice(0, 7);

        if (!monthly[month]) {
          monthly[month] = { month, income: 0, expense: 0 };
        }

        if (t.type === "income") {
          inc += Number(t.amount);
          monthly[month].income += Number(t.amount);
        } else {
          exp += Number(t.amount);
          monthly[month].expense += Number(t.amount);
        }
      });

      setStats({
        income: inc,
        expense: exp,
        balance: inc - exp,
      });

      setChartData(Object.values(monthly));
    });

    return () => unsubscribe();
  }, [user]);

  // ➕ ADD TRANSACTION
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
  };

  // ❌ DELETE TRANSACTION
  const deleteTransaction = async (id) => {
    await deleteDoc(doc(db, "users", user.uid, "transactions", id));
  };

  // ⚡ OPTIMIZED PIE DATA
  const pieData = useMemo(
    () => [
      { name: "Income", value: stats.income },
      { name: "Expense", value: stats.expense },
    ],
    [stats]
  );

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
            className="bg-red-600 text-white px-4 py-2 rounded-lg"
          >
            Logout
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Stat title="Income" value={stats.income} color="green" />
          <Stat title="Expense" value={stats.expense} color="red" />
          <Stat title="Balance" value={stats.balance} color="blue" />
        </div>

        {/* Add form */}
        <form
          onSubmit={addTransaction}
          className="bg-white p-6 rounded-xl shadow-lg mb-8 flex flex-wrap gap-4"
        >
          <input type="number" placeholder="Amount" required
            value={transaction.amount}
            onChange={(e) => setTransaction({ ...transaction, amount: e.target.value })}
            className="border p-2 rounded"
          />

          <select
            value={transaction.type}
            onChange={(e) => setTransaction({ ...transaction, type: e.target.value })}
            className="border p-2 rounded"
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <input type="text" placeholder="Category"
            value={transaction.category}
            onChange={(e) => setTransaction({ ...transaction, category: e.target.value })}
            className="border p-2 rounded"
          />

          <input type="date" required
            value={transaction.date}
            onChange={(e) => setTransaction({ ...transaction, date: e.target.value })}
            className="border p-2 rounded"
          />

          <input type="text" placeholder="Note"
            value={transaction.note}
            onChange={(e) => setTransaction({ ...transaction, note: e.target.value })}
            className="border p-2 rounded"
          />

          <button className="bg-blue-600 text-white px-4 py-2 rounded">
            Add
          </button>
        </form>

        {/* Charts */}
        <ChartSection pieData={pieData} chartData={chartData} COLORS={COLORS} />

        {/* Transactions */}
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-lg font-semibold mb-4">Transaction History</h2>

          {transactions
            .filter((t) => (filter === "all" ? true : t.type === filter))
            .map((t) => (
              <div key={t.id} className="flex justify-between p-3 mb-2 bg-gray-50 rounded">
                <div>
                  ₹{t.amount} — {t.category || "Other"} ({t.type})
                </div>
                <button onClick={() => deleteTransaction(t.id)} className="text-red-500">
                  Delete
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}

// 🔹 Small reusable components
const Stat = ({ title, value, color }) => {
  const styles = {
    green: "bg-green-50 border-green-500",
    red: "bg-red-50 border-red-500",
    blue: "bg-blue-50 border-blue-500",
  };

  return (
    <div className={`border-l-4 p-4 rounded ${styles[color]}`}>
      <h3>{title}</h3>
      <p className="text-2xl font-bold">₹{value}</p>
    </div>
  );
};


const ChartSection = ({ pieData, chartData, COLORS }) => (
  <>
    <div className="bg-white p-6 rounded-xl shadow mb-6">
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie data={pieData} dataKey="value" outerRadius={80}>
            {pieData.map((_, i) => (
              <Cell key={i} fill={COLORS[i]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>

    <div className="bg-white p-6 rounded-xl shadow mb-6">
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
  </>
);
