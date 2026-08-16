import React, { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  BarChart, Bar 
} from 'recharts';
import analyticsService from '../../services/analyticsService';

const defaultRiskTrend = [
  { month: 'Jan', critical: 12, high: 24, medium: 45 },
  { month: 'Feb', critical: 18, high: 29, medium: 52 },
  { month: 'Mar', critical: 15, high: 32, medium: 48 },
  { month: 'Apr', critical: 24, high: 41, medium: 60 },
  { month: 'May', critical: 32, high: 48, medium: 55 },
  { month: 'Jun', critical: 28, high: 44, medium: 58 }
];

const defaultTxVolume = [
  { day: 'Mon', volume: 1420, flagged: 180 },
  { day: 'Tue', volume: 1890, flagged: 240 },
  { day: 'Wed', volume: 2100, flagged: 310 },
  { day: 'Thu', volume: 1750, flagged: 190 },
  { day: 'Fri', volume: 2400, flagged: 420 },
  { day: 'Sat', volume: 1600, flagged: 150 },
  { day: 'Sun', volume: 1300, flagged: 110 }
];

const defaultCategories = [
  { name: 'Mixer Laundering', value: 42, color: '#EF4444' },
  { name: 'Ransomware Extortion', value: 28, color: '#F97316' },
  { name: 'Darknet Bazaar', value: 18, color: '#06B6D4' },
  { name: 'Sanction Evasion', value: 12, color: '#8B5CF6' }
];

export default function DashboardCharts() {
  const [categories, setCategories] = useState(defaultCategories);

  useEffect(() => {
    const loadPerformance = async () => {
      try {
        const res = await analyticsService.getPerformance();
        const data = res?.data || res;
        if (data?.categoryBreakdown) {
          const colors = ['#EF4444', '#F97316', '#06B6D4', '#8B5CF6'];
          setCategories(data.categoryBreakdown.map((c, i) => ({
            name: c.name,
            value: c.percent,
            color: colors[i % colors.length]
          })));
        }
      } catch (e) {}
    };
    loadPerformance();
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Risk Score Trend Line Chart */}
      <div className="lg:col-span-4 glass-panel p-5">
        <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3">
          Monthly Risk Threat Trend
        </h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={defaultRiskTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis dataKey="month" stroke="#6B7280" fontSize={11} />
              <YAxis stroke="#6B7280" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
              <Line type="monotone" dataKey="critical" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="high" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="medium" stroke="#06B6D4" strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transaction Volume Bar Chart */}
      <div className="lg:col-span-4 glass-panel p-5">
        <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3">
          Weekly Transaction & Flagged Volume
        </h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={defaultTxVolume}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" />
              <XAxis dataKey="day" stroke="#6B7280" fontSize={11} />
              <YAxis stroke="#6B7280" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
              <Bar dataKey="volume" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="flagged" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Crime Categories Pie Chart */}
      <div className="lg:col-span-4 glass-panel p-5">
        <h3 className="text-sm font-semibold text-white font-['Space_Grotesk'] mb-3">
          Crime Categories Breakdown
        </h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categories}
                cx="50%"
                cy="50%"
                outerRadius={75}
                dataKey="value"
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                labelLine={false}
              >
                {categories.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#090E17', borderColor: '#1F2937', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
