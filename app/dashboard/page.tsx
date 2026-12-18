"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState("All");
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      const resFin = await supabase.from("financial_data").select("*");
      const resCtr = await supabase.from("countries").select("*");

      console.log("FIN RESULT:", resFin);
      console.log("CTR RESULT:", resCtr);

      if (resFin.error) console.error("FIN ERROR:", resFin.error.message, resFin.error.code, resFin.error.details);
      if (resCtr.error) console.error("CTR ERROR:", resCtr.error.message, resCtr.error.code, resCtr.error.details);



      if (resFin.data) setData(resFin.data);
      if (resCtr.data) setCountries(resCtr.data);
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const filtered = selectedCountry === "All" ? data : data.filter((d) => d.country_id === Number(selectedCountry));

  const totalRevenue = filtered.reduce((s, r) => s + Number(r.revenue || 0), 0);
  const totalNet = filtered.reduce((s, r) => s + Number(r.net_profit || 0), 0);
  const totalEbitda = filtered.reduce((s, r) => s + Number(r.ebitda || 0), 0);

  return (
    <div className="p-8 bg-slate-100 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Management Dashboard</h1>
        <button onClick={handleLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
          Logout
        </button>
      </div>

      <div className="mb-6">
        <select
          className="p-2 border rounded-lg bg-white text-slate-800"
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
        >
          <option value="All">All Countries</option>
          {countries.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-slate-500">Revenue</p>
          <p className="text-2xl font-bold text-slate-800">${totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-slate-500">EBITDA</p>
          <p className="text-2xl font-bold text-slate-800">${totalEbitda.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <p className="text-sm text-slate-500">Net Profit</p>
          <p className="text-2xl font-bold text-slate-800">${totalNet.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow mb-8">
        <h2 className="font-semibold mb-4 text-slate-700">Revenue by Period</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={filtered}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-xl shadow">
        <h2 className="font-semibold mb-4 text-slate-700">P&L Summary</h2>
        <table className="w-full text-left text-slate-700">
          <thead>
            <tr className="border-b">
              <th className="py-2">Period</th>
              <th>Revenue</th>
              <th>COGS</th>
              <th>OPEX</th>
              <th>EBITDA</th>
              <th>Net Profit</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-b">
                <td className="py-2">{r.period}</td>
                <td>${Number(r.revenue).toLocaleString()}</td>
                <td>${Number(r.cogs).toLocaleString()}</td>
                <td>${Number(r.opex).toLocaleString()}</td>
                <td>${Number(r.ebitda).toLocaleString()}</td>
                <td>${Number(r.net_profit).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}