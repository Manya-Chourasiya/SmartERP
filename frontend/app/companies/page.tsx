'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import API from '../../lib/api';

export default function CompaniesPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', gstin: '', address: '', state: '', financial_year: '2024-25' });

  useEffect(() => {
    if (!localStorage.getItem('token')) { router.push('/login'); return; }
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    const res = await API.get('/companies');
    setCompanies(res.data);
  };

  const handleCreate = async () => {
    if (!form.name) return alert('Company name required');
    await API.post('/companies', form);
    setShowForm(false);
    setForm({ name: '', gstin: '', address: '', state: '', financial_year: '2024-25' });
    fetchCompanies();
  };

  const selectCompany = (company: any) => {
    localStorage.setItem('company', JSON.stringify(company));
    router.push('/dashboard');
  };

  const deleteCompany = async (id: string) => {
    if (!confirm('Delete this company?')) return;
    await API.delete(`/companies/${id}`);
    fetchCompanies();
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">SmartERP</h1>
            <p className="text-gray-400 mt-1">Select or create a company</p>
          </div>
          <button onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium">
            + New Company
          </button>
        </div>

        {showForm && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Create Company</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: 'name', label: 'Company Name *', placeholder: 'Acme Pvt Ltd' },
                { key: 'gstin', label: 'GSTIN', placeholder: '22AAAAA0000A1Z5' },
                { key: 'address', label: 'Address', placeholder: 'City, State' },
                { key: 'state', label: 'State', placeholder: 'Maharashtra' },
                { key: 'financial_year', label: 'Financial Year', placeholder: '2024-25' },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs text-gray-400 mb-1 block">{f.label}</label>
                  <input
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={f.placeholder}
                    value={(form as any)[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={handleCreate} className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm">Create</button>
              <button onClick={() => setShowForm(false)} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm">Cancel</button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {companies.length === 0 && !showForm && (
            <div className="text-center py-16 text-gray-500">No companies yet. Create one to get started.</div>
          )}
          {companies.map(c => (
            <div key={c.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex justify-between items-center hover:border-blue-500 transition cursor-pointer"
              onClick={() => selectCompany(c)}>
              <div>
                <h3 className="font-semibold text-lg">{c.name}</h3>
                <p className="text-gray-400 text-sm">{c.gstin || 'No GSTIN'} · {c.state || 'No state'} · FY {c.financial_year}</p>
              </div>
              <div className="flex gap-2" onClick={e => e.stopPropagation()}>
                <button onClick={() => selectCompany(c)} className="bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg text-sm">Open</button>
                <button onClick={() => deleteCompany(c.id)} className="bg-red-900 hover:bg-red-800 px-3 py-1.5 rounded-lg text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}