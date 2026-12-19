"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ country_id: "1", period: "", revenue: "", cogs: "", opex: "", ebitda: "", net_profit: "" });
  const router = useRouter();

  const fetchData = async () => {
    const resFin = await supabase.from("financial_data").select("*");
    const resCtr = await supabase.from("countries").select("*");
    if (resFin.data) setData(resFin.data);
    if (resCtr.data) setCountries(resCtr.data);
  };

  useEffect(() => {
    const checkUserAndFetch = async () => {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        router.replace("/login");
        return;
      }
      await fetchData();
      setLoading(false);
    };
    checkUserAndFetch();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const handleAdd = async () => {
    if (!form.period || !form.revenue) return alert("Period and Revenue are required");
    const { error } = await supabase.from("financial_data").insert({
      country_id: Number(form.country_id),
      period: form.period,
      revenue: Number(form.revenue),
      cogs: Number(form.cogs || 0),
      opex: Number(form.opex || 0),
      ebitda: Number(form.ebitda || 0),
      net_profit: Number(form.net_profit || 0),
    });
    if (error) return alert("Error: " + error.message);
    setForm({ country_id: "1", period: "", revenue: "", cogs: "", opex: "", ebitda: "", net_profit: "" });
    setShowForm(false);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading...</p>
      </div>
    );
  }

  const filtered = selectedCountry === "All" ? data : data.filter((d) => d.country_id === Number(selectedCountry));
  const totalRevenue = filtered.reduce((s, r) => s + Number(r.revenue || 0), 0);
  const totalNet = filtered.reduce((s, r) => s + Number(r.net_profit || 0), 0);
  const totalEbitda = filtered.reduce((s, r) => s + Number(r.ebitda || 0), 0);

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center shadow">
              <span className="text-white font-black">FA</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800 leading-tight">FP&A Dashboard</h1>
              <p className="text-xs text-slate-500">Commercial and Financial Management</p>
            </div>
          </div>
          <button onClick={handleLogout} className="bg-slate-100 hover:bg-red-500 hover:text-white text-slate-700 px-4 py-2 rounded-lg font-medium transition">
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-600">Country:</label>
            <select
              className="p-2 border border-slate-200 rounded-lg bg-white text-slate-800 shadow-sm"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
            >
              <option value="All">All Countries</option>
              {countries.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.currency})</option>
              ))}
            </select>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow transition">
            {showForm ? "Close Form" : "+ Add Data"}
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-slate-200">
            <h2 className="font-semibold text-slate-700 mb-4">Add New Financial Record</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <select className="p-2 border rounded-lg text-slate-800" value={form.country_id} onChange={(e) => setForm({ ...form, country_id: e.target.value })}>
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input className="p-2 border rounded-lg text-slate-800" placeholder="Period (e.g. 2026-03)" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} />
              <input className="p-2 border rounded-lg text-slate-800" placeholder="Revenue" value={form.revenue} onChange={(e) => setForm({ ...form, revenue: e.target.value })} />
              <input className="p-2 border rounded-lg text-slate-800" placeholder="COGS" value={form.cogs} onChange={(e) => setForm({ ...form, cogs: e.target.value })} />
              <input className="p-2 border rounded-lg text-slate-800" placeholder="OPEX" value={form.opex} onChange={(e) => setForm({ ...form, opex: e.target.value })} />
              <input className="p-2 border rounded-lg text-slate-800" placeholder="EBITDA" value={form.ebitda} onChange={(e) => setForm({ ...form, ebitda: e.target.value })} />
              <input className="p-2 border rounded-lg text-slate-800" placeholder="Net Profit" value={form.net_profit} onChange={(e) => setForm({ ...form, net_profit: e.target.value })} />
              <button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold px-4 py-2 transition">
                Save Record
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-sm opacity-80">Revenue</p>
            <p className="text-3xl font-bold mt-1">${totalRevenue.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-sm opacity-80">EBITDA</p>
            <p className="text-3xl font-bold mt-1">${totalEbitda.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-purple-600 to-purple-800 p-6 rounded-2xl shadow-lg text-white">
            <p className="text-sm opacity-80">Net Profit</p>
            <p className="text-3xl font-bold mt-1">${totalNet.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-slate-200">
          <h2 className="font-semibold mb-4 text-slate-700">Revenue by Period</h2>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="period" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Bar dataKey="revenue" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
          <h2 className="font-semibold mb-4 text-slate-700">P&L Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-slate-700">
              <thead>
                <tr className="border-b bg-slate-50">
                  <th className="py-3 px-4">Period</th>
                  <th className="px-4">Revenue</th>
                  <th className="px-4">COGS</th>
                  <th className="px-4">OPEX</th>
                  <th className="px-4">EBITDA</th>
                  <th className="px-4">Net Profit</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-b hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium">{r.period}</td>
                    <td className="px-4">${Number(r.revenue).toLocaleString()}</td>
                    <td className="px-4">${Number(r.cogs).toLocaleString()}</td>
                    <td className="px-4">${Number(r.opex).toLocaleString()}</td>
                    <td className="px-4">${Number(r.ebitda).toLocaleString()}</td>
                    <td className="px-4">${Number(r.net_profit).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}