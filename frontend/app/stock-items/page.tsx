'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';

export default function StockItemsPage() {
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [company, setCompany] = useState<any>(null);
  const [form, setForm] = useState({ name: '', sku: '', unit: 'PCS', purchase_price: '0', selling_price: '0', gst_percent: '18', quantity: '0' });

  useEffect(() => {
    const c = localStorage.getItem('company');
    if (!c) { router.push('/companies'); return; }
    setCompany(JSON.parse(c));
  }, []);

  useEffect(() => { if (company) fetchItems(); }, [company]);

  const fetchItems = async () => {
    const res = await API.get(`/stock-items/${company.id}`);
    setItems(res.data);
  };

  const handleSubmit = async () => {
    if (!form.name) return alert('Name required');
    if (editItem) {
      await API.put(`/stock-items/${editItem.id}`, { ...form, company_id: company.id });
    } else {
      await API.post('/stock-items', { ...form, company_id: company.id });
    }
    setShowForm(false); setEditItem(null);
    setForm({ name: '', sku: '', unit: 'PCS', purchase_price: '0', selling_price: '0', gst_percent: '18', quantity: '0' });
    fetchItems();
  };

  const handleEdit = (item: any) => {
    setEditItem(item);
    setForm({ name: item.name, sku: item.sku || '', unit: item.unit, purchase_price: item.purchase_price, selling_price: item.selling_price, gst_percent: item.gst_percent, quantity: item.quantity });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    await API.delete(`/stock-items/${id}`);
    fetchItems();
  };

  const fields = [
    { key: 'name', label: 'Item Name *', placeholder: 'Product name' },
    { key: 'sku', label: 'SKU', placeholder: 'SKU001' },
    { key: 'unit', label: 'Unit', placeholder: 'PCS' },
    { key: 'purchase_price', label: 'Purchase Price', placeholder: '0', type: 'number' },
    { key: 'selling_price', label: 'Selling Price', placeholder: '0', type: 'number' },
    { key: 'gst_percent', label: 'GST %', placeholder: '18', type: 'number' },
    { key: 'quantity', label: 'Opening Qty', placeholder: '0', type: 'number' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="bg-gray-900 border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <div>
          <button onClick={() => router.push('/dashboard')} className="text-gray-400 text-sm hover:text-white mb-1 block">← Dashboard</button>
          <h1 className="text-xl font-bold">Stock Items</h1>
        </div>
        <button onClick={() => { setShowForm(true); setEditItem(null); }}
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium">+ New Item</button>
      </div>

      <div className="p-8 max-w-5xl mx-auto">
        {showForm && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">{editItem ? 'Edit Item' : 'Create Item'}</h2>
            <div className="grid grid-cols-3 gap-3">
              {fields.map(f => (
                <div key={f.key}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                  <input type={f.type || 'text'}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={f.placeholder}
                    value={(form as any)[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">{editItem ? 'Update' : 'Create'}</button>
              <button onClick={() => { setShowForm(false); setEditItem(null); }} className="bg-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                {['Name', 'SKU', 'Unit', 'Purchase Price', 'Selling Price', 'GST%', 'Stock', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr><td colSpan={8} className="text-center py-12 text-gray-500">No items yet.</td></tr>
              )}
              {items.map(item => (
                <tr key={item.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3 text-gray-400">{item.sku || '—'}</td>
                  <td className="px-4 py-3 text-gray-400">{item.unit}</td>
                  <td className="px-4 py-3">₹{parseFloat(item.purchase_price).toLocaleString()}</td>
                  <td className="px-4 py-3">₹{parseFloat(item.selling_price).toLocaleString()}</td>
                  <td className="px-4 py-3">{item.gst_percent}%</td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${parseFloat(item.quantity) <= 0 ? 'text-red-400' : 'text-green-400'}`}>
                      {item.quantity} {item.unit}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(item)} className="text-xs bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded">Edit</button>
                      <button onClick={() => handleDelete(item.id)} className="text-xs bg-red-900 hover:bg-red-800 px-2 py-1 rounded">Delete</button>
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