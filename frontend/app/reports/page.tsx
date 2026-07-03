'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';

export default function ReportsPage() {
  const router = useRouter();
  const [company, setCompany] = useState<any>(null);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [salesVouchers, setSalesVouchers] = useState<any[]>([]);
  const [purchaseVouchers, setPurchaseVouchers] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'stock' | 'ledger' | 'sales' | 'purchase'>('stock');

  useEffect(() => {
    const c = localStorage.getItem('company');
    if (!c) { router.push('/companies'); return; }
    const comp = JSON.parse(c);
    setCompany(comp);
    Promise.all([
      API.get(`/stock-items/${comp.id}`),
      API.get(`/ledgers/${comp.id}`),
      API.get(`/vouchers/${comp.id}?type=sales`),
      API.get(`/vouchers/${comp.id}?type=purchase`)
    ]).then(([s, l, sv, pv]) => {
      setStockItems(s.data);
      setLedgers(l.data);
      setSalesVouchers(sv.data);
      setPurchaseVouchers(pv.data);
    });
  }, []);

  const totalSales = salesVouchers.reduce((a, v) => a + parseFloat(v.grand_total), 0);
  const totalPurchases = purchaseVouchers.reduce((a, v) => a + parseFloat(v.grand_total), 0);
  const totalStock = stockItems.reduce((a, s) => a + parseFloat(s.quantity) * parseFloat(s.selling_price), 0);

  const tabs = [
    { key: 'stock', label: 'Stock Summary' },
    { key: 'ledger', label: 'Ledger List' },
    { key: 'sales', label: 'Sales Register' },
    { key: 'purchase', label: 'Purchase Register' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="bg-gray-900 border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <div>
          <button onClick={() => router.push('/dashboard')} className="text-gray-400 text-sm hover:text-white mb-1 block">← Dashboard</button>
          <h1 className="text-xl font-bold">Reports</h1>
        </div>
      </div>

      <div className="p-8 max-w-6xl mx-auto">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Sales', value: `₹${totalSales.toLocaleString()}`, color: 'text-green-400' },
            { label: 'Total Purchases', value: `₹${totalPurchases.toLocaleString()}`, color: 'text-red-400' },
            { label: 'Stock Value', value: `₹${totalStock.toLocaleString()}`, color: 'text-blue-400' },
          ].map(card => (
            <div key={card.label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
              <p className="text-gray-400 text-sm">{card.label}</p>
              <p className={`text-2xl font-bold mt-1 ${card.color}`}>{card.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key as any)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${activeTab === t.key ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Stock Summary */}
        {activeTab === 'stock' && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>{['Item', 'Unit', 'Quantity', 'Purchase Price', 'Selling Price', 'Stock Value'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {stockItems.map(s => (
                  <tr key={s.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-gray-400">{s.unit}</td>
                    <td className="px-4 py-3"><span className={parseFloat(s.quantity) <= 0 ? 'text-red-400' : 'text-green-400'}>{s.quantity}</span></td>
                    <td className="px-4 py-3">₹{parseFloat(s.purchase_price).toLocaleString()}</td>
                    <td className="px-4 py-3">₹{parseFloat(s.selling_price).toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium">₹{(parseFloat(s.quantity) * parseFloat(s.selling_price)).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Ledger List */}
        {activeTab === 'ledger' && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>{['Name', 'Type', 'Phone', 'Opening Balance'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {ledgers.map(l => (
                  <tr key={l.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                    <td className="px-4 py-3 font-medium">{l.name}</td>
                    <td className="px-4 py-3 capitalize text-gray-400">{l.type}</td>
                    <td className="px-4 py-3 text-gray-400">{l.phone || '—'}</td>
                    <td className="px-4 py-3">₹{parseFloat(l.opening_balance).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Sales Register */}
        {activeTab === 'sales' && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>{['Invoice No', 'Customer', 'Date', 'Amount', 'GST', 'Total'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {salesVouchers.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-500">No sales records.</td></tr>}
                {salesVouchers.map(v => (
                  <tr key={v.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-blue-400 font-medium">{v.voucher_number}</td>
                    <td className="px-4 py-3">{v.ledger_name}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(v.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">₹{parseFloat(v.total_amount).toLocaleString()}</td>
                    <td className="px-4 py-3">₹{parseFloat(v.gst_amount).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-green-400">₹{parseFloat(v.grand_total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Purchase Register */}
        {activeTab === 'purchase' && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>{['Purchase No', 'Supplier', 'Date', 'Amount', 'GST', 'Total'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {purchaseVouchers.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-gray-500">No purchase records.</td></tr>}
                {purchaseVouchers.map(v => (
                  <tr key={v.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                    <td className="px-4 py-3 text-purple-400 font-medium">{v.voucher_number}</td>
                    <td className="px-4 py-3">{v.ledger_name}</td>
                    <td className="px-4 py-3 text-gray-400">{new Date(v.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3">₹{parseFloat(v.total_amount).toLocaleString()}</td>
                    <td className="px-4 py-3">₹{parseFloat(v.gst_amount).toLocaleString()}</td>
                    <td className="px-4 py-3 font-semibold text-green-400">₹{parseFloat(v.grand_total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}