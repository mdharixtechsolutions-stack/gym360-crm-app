import React from 'react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';

export const AnalyticsChart = ({ data = [], title = 'Revenue Analytics' }) => {
  const defaultData = [
    { name: 'Mon', revenue: 12000 },
    { name: 'Tue', revenue: 18500 },
    { name: 'Wed', revenue: 14200 },
    { name: 'Thu', revenue: 22000 },
    { name: 'Fri', revenue: 26500 },
    { name: 'Sat', revenue: 34000 },
    { name: 'Sun', revenue: 28000 },
  ];

  const chartData = data.length > 0 ? data : defaultData;

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-xs">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h4 className="text-lg font-black text-slate-900 tracking-tight">{title}</h4>
          <p className="text-xs text-slate-500 font-medium">Weekly membership and sales collection</p>
        </div>
        <div className="px-3 py-1 bg-lime-50 border border-lime-200 rounded-lg text-[10px] font-black text-lime-800 uppercase tracking-wider">
          Live Stream
        </div>
      </div>
      
      <div className="h-64 md:h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorRevLight" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#84cc16" stopOpacity={0.35}/>
                <stop offset="95%" stopColor="#84cc16" stopOpacity={0.0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', color: '#0f172a', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
              itemStyle={{ color: '#65a30d', fontWeight: 'bold' }}
              formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Revenue']}
            />
            <Area type="monotone" dataKey="revenue" stroke="#84cc16" strokeWidth={3} fillOpacity={1} fill="url(#colorRevLight)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsChart;
