'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [company, setCompany] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const companyData = localStorage.getItem('company');
    if (!token) { router.push('/login'); return; }
    if (!companyData) { router.push('/companies'); return; }
    setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    setCompany(JSON.parse(companyData));
  }, []);

  const modules = [
    { label: 'Ledgers', desc: 'Customers & Suppliers', icon: '📒', path: '/ledgers' },
    { label: 'Stock Items', desc: 'Inventory management', icon: '📦', path: '/stock-items' },
    { label: 'Sales Voucher', desc: 'Create customer bills', icon: '🧾', path: '/vouchers/sales' },
    { label: 'Purchase Voucher', desc: 'Record purchases', icon: '🛒', path: '/vouchers/purchase' },
    { label: 'Reports', desc: 'Stock & ledger reports', icon: '📊', path: '/reports' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">SmartERP</h1>
          <p className="text-gray-400 text-sm">{company?.name} · FY {company?.financial_year}</p>
        </div>
        <div className="flex gap-3 items-center">
          <span className="text-gray-400 text-sm">{user?.name}</span>
          <button onClick={() => { router.push('/companies'); }}
            className="text-sm bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg">
            Switch Company
          </button>
          <button onClick={() => { localStorage.clear(); router.push('/login'); }}
            className="text-sm bg-red-900 hover:bg-red-800 px-3 py-1.5 rounded-lg">
            Logout
          </button>
        </div>
      </div>

      {/* Modules Grid */}
      <div className="p-8 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-2">Gateway of SmartERP</h2>
        <p className="text-gray-400 mb-8">Select a module to get started</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {modules.map(m => (
            <div key={m.path} onClick={() => router.push(m.path)}
              className="bg-gray-900 border border-gray-800 hover:border-blue-500 rounded-xl p-6 cursor-pointer transition group">
              <div className="text-3xl mb-3">{m.icon}</div>
              <h3 className="font-semibold group-hover:text-blue-400 transition">{m.label}</h3>
              <p className="text-gray-400 text-sm mt-1">{m.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}