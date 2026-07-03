'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';

export default function LedgersPage() {
  const router = useRouter();
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [form, setForm] = useState({ name: '', type: 'customer', phone: '', address: '', opening_balance: '0' });

  useEffect(() => {
    const c = localStorage.getItem('company');
    if (!c) { router.push('/companies'); return; }
    setCompany(JSON.parse(c));
  }, []);

  useEffect(() => {
    if (company) fetchLedgers();
  }, [company]);

  const fetchLedgers = async () => {
    const res = await API.get(`/ledgers/${company.id}`);
    setLedgers(res.data);
  };

  const handleSubmit = async () => {
    if (!form.name) return alert('Name required');
    if (editItem) {
      await API.put(`/ledgers/${editItem.id}`, { ...form, company_id: company.id });
    } else {
      await API.post('/ledgers', { ...form, company_id: company.id });
    }
    setShowForm(false);
    setEditItem(null);
    setForm({ name: '', type: 'customer', phone: '', address: '', opening_balance: '0' });
    fetchLedgers();
  };

  const handleEdit = (l: any) => {
    setEditItem(l);
    setForm({ name: l.name, type: l.type, phone: l.phone || '', address: l.address || '', opening_balance: l.opening_balance });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this ledger?')) return;
    await API.delete(`/ledgers/${id}`);
    fetchLedgers();
  };

  const typeColors: any = {
    customer: 'bg-blue-900 text-blue-300',
    supplier: 'bg-purple-900 text-purple-300',
    expense: 'bg-red-900 text-red-300',
    income: 'bg-green-900 text-green-300',
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="bg-gray-900 border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <div>
          <button onClick={() => router.push('/dashboard')} className="text-gray-400 text-sm hover:text-white mb-1 block">← Dashboard</button>
          <h1 className="text-xl font-bold">Ledgers</h1>
        </div>
        <button onClick={() => { setShowForm(true); setEditItem(null); setForm({ name: '', type: 'customer', phone: '', address: '', opening_balance: '0' }); }}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
          + New Ledger
        </button>
      </div>

      <div className="p-8 max-w-5xl mx-auto">
        {showForm && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">{editItem ? 'Edit Ledger' : 'Create Ledger'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Name *</label>
                <input className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ledger name" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Type</label>
                <select className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="customer">Customer</option>
                  <option value="supplier">Supplier</option>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Phone</label>
                <input className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Opening Balance</label>
                <input type="number" className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.opening_balance} onChange={e => setForm({ ...form, opening_balance: e.target.value })} />
              </div>
              <div className="col-span-2">
                <label className="text-xs text-gray-400 mb-1 block">Address</label>
                <input className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Address" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">{editItem ? 'Update' : 'Create'}</button>
              <button onClick={() => { setShowForm(false); setEditItem(null); }} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                {['Name', 'Type', 'Phone', 'Opening Balance', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ledgers.length === 0 && (
                <tr><td colSpan={5} className="text-center py-12 text-gray-500">No ledgers yet. Create one above.</td></tr>
              )}
              {ledgers.map(l => (
                <tr key={l.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-medium">{l.name}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded text-xs font-medium ${typeColors[l.type]}`}>{l.type}</span></td>
                  <td className="px-4 py-3 text-gray-400">{l.phone || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">₹{parseFloat(l.opening_balance).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(l)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(l.id)} className="text-xs bg-red-900 hover:bg-red-800 px-2 py-1 rounded">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}