export default function Sidebar() {
  return (
    <div className="w-64 bg-white shadow-lg h-screen fixed p-6">
      <h1 className="text-2xl font-bold text-blue-600 mb-10">Financly</h1>

      <ul className="space-y-4 text-gray-600">
        <li className="hover:text-blue-600 cursor-pointer">Dashboard</li>
        <li className="hover:text-blue-600 cursor-pointer">Transactions</li>
        <li className="hover:text-blue-600 cursor-pointer">Analytics</li>
        <li className="hover:text-blue-600 cursor-pointer">Settings</li>
      </ul>
    </div>
  );
}
