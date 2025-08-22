import React, { useState } from 'react';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

function Home() {
  const [cashflows, setCashflows] = useState([]);
  const [form, setForm] = useState({
    amount: '',
    type: 'income',
    date: '',
    description: ''
  });
  const [filterDate, setFilterDate] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFilterDateChange = (e) => {
    setFilterDate(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || !form.date) return;
    setCashflows([...cashflows, { ...form, amount: parseFloat(form.amount) }]);
    setForm({ amount: '', type: 'income', date: '', description: '' });
  };

  // Prepare data for profit/loss bar chart
  const groupedPL = cashflows.reduce((acc, curr) => {
    const key = curr.date;
    if (!acc[key]) acc[key] = { income: 0, expense: 0 };
    if (curr.type === 'income') acc[key].income += curr.amount;
    else acc[key].expense += curr.amount;
    return acc;
  }, {});
  const plLabels = Object.keys(groupedPL).sort();
  const netPLData = plLabels.map(date => groupedPL[date].income - groupedPL[date].expense);
  const profitLossData = {
    labels: plLabels,
    datasets: [
      {
        label: 'Profit / Loss',
        data: netPLData,
        backgroundColor: netPLData.map(v => v >= 0 ? '#22c55e' : '#ef4444'),
      },
    ],
  };

  // Filtered cashflows by date (show nothing if no date selected)
  const filteredCashflows = filterDate
    ? cashflows.filter(cf => cf.date === filterDate)
    : [];

  // Pie chart data for income/expense
  const income = cashflows.filter(cf => cf.type === 'income').reduce((sum, cf) => sum + cf.amount, 0);
  const expense = cashflows.filter(cf => cf.type === 'expense').reduce((sum, cf) => sum + cf.amount, 0);
  const pieData = {
    labels: ['Income', 'Expense'],
    datasets: [
      {
        data: [income, expense],
        backgroundColor: ['#22c55e', '#ef4444'],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 flex flex-col items-center py-10 px-2">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl p-8 border border-blue-100">
        <div className="flex items-center justify-center mb-8">
          <svg className="w-12 h-12 text-blue-500 mr-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 10c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8z" /></svg>
          <h1 className="text-4xl font-extrabold text-center text-blue-700 tracking-tight">Cashbook</h1>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 shadow">
          <div>
            <label className="block text-base font-semibold mb-2 text-blue-700">Amount</label>
            <input type="number" name="amount" value={form.amount} onChange={handleChange} required className="w-full border-2 border-blue-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white" placeholder="Enter amount" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2 text-blue-700">Type</label>
            <select name="type" value={form.type} onChange={handleChange} className="w-full border-2 border-blue-200 rounded-lg px-4 py-2 bg-white">
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </div>
          <div>
            <label className="block text-base font-semibold mb-2 text-blue-700">Date</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} required className="w-full border-2 border-blue-200 rounded-lg px-4 py-2 bg-white" />
          </div>
          <div>
            <label className="block text-base font-semibold mb-2 text-blue-700">Description</label>
            <input type="text" name="description" value={form.description} onChange={handleChange} className="w-full border-2 border-blue-200 rounded-lg px-4 py-2 bg-white" placeholder="Optional" />
          </div>
          <div className="md:col-span-2 flex justify-end mt-2">
            <button type="submit" className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-8 py-2 rounded-lg font-bold shadow hover:scale-105 transition-transform">Add Cashflow</button>
          </div>
        </form>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          <div className="bg-gradient-to-br from-green-100 to-green-50 rounded-xl p-6 shadow flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-4 text-green-700 flex items-center"><svg className="w-6 h-6 mr-2 text-green-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zm0 10c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8z" /></svg>Income vs Expense</h2>
            <Pie data={pieData} options={{
              plugins: {
                legend: { position: 'bottom', labels: { font: { size: 16 } } },
                title: { display: true, text: 'Income vs Expense', font: { size: 18 } },
              },
            }} />
          </div>
          <div className="bg-gradient-to-br from-pink-100 to-purple-50 rounded-xl p-6 shadow flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-4 text-pink-700 flex items-center"><svg className="w-6 h-6 mr-2 text-pink-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18V3H3zm3 3h12v12H6V6z" /></svg>Profit / Loss</h2>
            <Bar data={profitLossData} options={{
              responsive: true,
              plugins: {
                legend: { display: false },
                title: { display: true, text: 'Profit / Loss by Date', font: { size: 18 } },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    callback: function(value) {
                      return value >= 0 ? `Profit: $${value}` : `Loss: $${Math.abs(value)}`;
                    }
                  }
                }
              }
            }} />
          </div>
        </div>
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
          <h2 className="text-2xl font-bold text-purple-700 flex items-center mb-2 md:mb-0">
            <svg className="w-6 h-6 mr-2 text-purple-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>
            Entries
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="filter-date" className="font-medium text-purple-700">Filter by date:</label>
            <input id="filter-date" type="date" value={filterDate} onChange={handleFilterDateChange} className="border border-purple-300 rounded px-3 py-1" />
            {filterDate && (
              <button type="button" onClick={() => setFilterDate('')} className="text-xs text-purple-500 underline">Clear</button>
            )}
          </div>
        </div>
        <ul className="divide-y divide-purple-200">
          {filteredCashflows.length === 0 ? (
            <li className="py-4 text-center text-gray-400">Record not found</li>
          ) : (
            <>
              {filteredCashflows.map((cf, idx) => (
                <li key={idx} className="py-3 flex flex-wrap justify-between items-center hover:bg-purple-50 rounded transition">
                  <span className="font-semibold text-gray-800 w-1/4 min-w-[80px]">{cf.date}</span>
                  <span className={cf.type === 'income' ? 'text-green-600 font-bold' : 'text-red-600 font-bold'}>{cf.type}</span>
                  <span className="font-bold text-lg">${cf.amount}</span>
                  <span className="text-gray-500 w-1/3 min-w-[100px]">{cf.description}</span>
                </li>
              ))}
              {/* Show total profit/loss for the selected date */}
              {filterDate && (
                (() => {
                  const totalIncome = filteredCashflows.filter(cf => cf.type === 'income').reduce((sum, cf) => sum + cf.amount, 0);
                  const totalExpense = filteredCashflows.filter(cf => cf.type === 'expense').reduce((sum, cf) => sum + cf.amount, 0);
                  const net = totalIncome - totalExpense;
                  return (
                    <li className="py-3 flex justify-end items-center bg-purple-50 rounded font-bold text-lg">
                      Total {net >= 0 ? 'Profit' : 'Loss'} on {filterDate}: 
                      <span className={net >= 0 ? 'text-green-600 ml-2' : 'text-red-600 ml-2'}>
                        ${Math.abs(net)}
                      </span>
                    </li>
                  );
                })()
              )}
            </>
          )}
        </ul>
      </div>
    </div>
  );
}

export default Home;
