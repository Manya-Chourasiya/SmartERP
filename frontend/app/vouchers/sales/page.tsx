'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../../lib/api';

export default function SalesVoucherPage() {
  const router = useRouter();
  const [company, setCompany] = useState<any>(null);
  const [ledgers, setLedgers] = useState<any[]>([]);
  const [stockItems, setStockItems] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedLedger, setSelectedLedger] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [lines, setLines] = useState([{ stock_item_id: '', quantity: 1, rate: 0, gst_percent: 18, amount: 0 }]);

  useEffect(() => {
    const c = localStorage.getItem('company');
    if (!c) { router.push('/companies'); return; }
    const comp = JSON.parse(c);
    setCompany(comp);
    Promise.all([
      API.get(`/ledgers/${comp.id}`),
      API.get(`/stock-items/${comp.id}`),
      API.get(`/vouchers/${comp.id}?type=sales`)
    ]).then(([l, s, v]) => {
      setLedgers(l.data.filter((x: any) => x.type === 'customer'));
      setStockItems(s.data);
      setVouchers(v.data);
    });
  }, []);

  const updateLine = (index: number, field: string, value: any) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };
    if (field === 'stock_item_id') {
      const item = stockItems.find(s => s.id === value);
      if (item) { updated[index].rate = parseFloat(item.selling_price); updated[index].gst_percent = parseFloat(item.gst_percent); }
    }
    updated[index].amount = updated[index].quantity * updated[index].rate;
    setLines(updated);
  };

  const addLine = () => setLines([...lines, { stock_item_id: '', quantity: 1, rate: 0, gst_percent: 18, amount: 0 }]);
  const removeLine = (i: number) => setLines(lines.filter((_, idx) => idx !== i));

  const totals = lines.reduce((acc, l) => {
    acc.subtotal += l.amount;
    acc.gst += (l.amount * l.gst_percent) / 100;
    return acc;
  }, { subtotal: 0, gst: 0 });

  const handleSubmit = async () => {
    if (!selectedLedger) return alert('Select a customer');
    if (lines.some(l => !l.stock_item_id)) return alert('Select items for all lines');
    const res = await API.post('/vouchers', {
      company_id: company.id,
      voucher_type: 'sales',
      ledger_id: selectedLedger,
      date,
      items: lines.map(l => ({ ...l, quantity: parseFloat(String(l.quantity)), rate: parseFloat(String(l.rate)), amount: parseFloat(String(l.amount)) }))
    });
    alert(`Invoice ${res.data.voucher_number} created!`);
    setShowForm(false);
    setLines([{ stock_item_id: '', quantity: 1, rate: 0, gst_percent: 18, amount: 0 }]);
    setSelectedLedger('');
    const v = await API.get(`/vouchers/${company.id}?type=sales`);
    setVouchers(v.data);
  };

  const downloadPDF = (voucherId: string) => {
    const token = localStorage.getItem('token');
    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';
    window.open(`${baseUrl}/api/pdf/${voucherId}?token=${token}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="bg-gray-900 border-b border-gray-800 px-8 py-4 flex justify-between items-center">
        <div>
          <button onClick={() => router.push('/dashboard')} className="text-gray-400 text-sm hover:text-white mb-1 block">← Dashboard</button>
          <h1 className="text-xl font-bold">Sales Voucher</h1>
        </div>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium">+ New Sale</button>
      </div>

      <div className="p-8 max-w-6xl mx-auto">
        {showForm && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">New Sales Invoice</h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Customer *</label>
                <select className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedLedger} onChange={e => setSelectedLedger(e.target.value)}>
                  <option value="">Select customer</option>
                  {ledgers.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Date</label>
                <input type="date" className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  value={date} onChange={e => setDate(e.target.value)} />
              </div>
            </div>

            <table className="w-full mb-4">
              <thead className="bg-gray-800">
                <tr>
                  {['Item', 'Qty', 'Rate', 'GST%', 'Amount', ''].map(h => (
                    <th key={h} className="text-left px-3 py-2 text-xs text-gray-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="border-t border-gray-800">
                    <td className="px-2 py-2">
                      <select className="w-full bg-gray-800 text-white px-2 py-1.5 rounded text-sm outline-none"
                        value={line.stock_item_id} onChange={e => updateLine(i, 'stock_item_id', e.target.value)}>
                        <option value="">Select item</option>
                        {stockItems.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </td>
                    <td className="px-2 py-2"><input type="number" className="w-20 bg-gray-800 text-white px-2 py-1.5 rounded text-sm outline-none" value={line.quantity} onChange={e => updateLine(i, 'quantity', parseFloat(e.target.value))} /></td>
                    <td className="px-2 py-2"><input type="number" className="w-24 bg-gray-800 text-white px-2 py-1.5 rounded text-sm outline-none" value={line.rate} onChange={e => updateLine(i, 'rate', parseFloat(e.target.value))} /></td>
                    <td className="px-2 py-2"><input type="number" className="w-16 bg-gray-800 text-white px-2 py-1.5 rounded text-sm outline-none" value={line.gst_percent} onChange={e => updateLine(i, 'gst_percent', parseFloat(e.target.value))} /></td>
                    <td className="px-2 py-2 text-right">₹{line.amount.toFixed(2)}</td>
                    <td className="px-2 py-2"><button onClick={() => removeLine(i)} className="text-red-400 hover:text-red-300 text-sm">✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <button onClick={addLine} className="text-blue-400 hover:text-blue-300 text-sm mb-4">+ Add Line</button>

            <div className="bg-gray-800 rounded-lg p-4 mb-4 text-sm space-y-1 max-w-xs ml-auto">
              <div className="flex justify-between"><span className="text-gray-400">Subtotal</span><span>₹{totals.subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">GST</span><span>₹{totals.gst.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-base border-t border-gray-700 pt-1"><span>Total</span><span>₹{(totals.subtotal + totals.gst).toFixed(2)}</span></div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">Create Invoice</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>{['Invoice No', 'Customer', 'Date', 'Amount', 'GST', 'Total', 'PDF'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs text-gray-400 font-medium">{h}</th>
              ))}</tr>
            </thead>
            <tbody>
              {vouchers.length === 0 && <tr><td colSpan={7} className="text-center py-12 text-gray-500">No sales yet.</td></tr>}
              {vouchers.map(v => (
                <tr key={v.id} className="border-t border-gray-800 hover:bg-gray-800/50">
                  <td className="px-4 py-3 font-medium text-blue-400">{v.voucher_number}</td>
                  <td className="px-4 py-3">{v.ledger_name}</td>
                  <td className="px-4 py-3 text-gray-400">{new Date(v.date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">₹{parseFloat(v.total_amount).toLocaleString()}</td>
                  <td className="px-4 py-3">₹{parseFloat(v.gst_amount).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-green-400">₹{parseFloat(v.grand_total).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => downloadPDF(v.id)}
                      className="text-xs bg-green-800 hover:bg-green-700 px-2 py-1 rounded text-white">
                      ⬇ PDF
                    </button>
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