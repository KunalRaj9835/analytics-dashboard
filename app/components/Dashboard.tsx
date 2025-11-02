'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Filter, TrendingUp, Globe, MapPin, Calendar, Target, Loader2 } from 'lucide-react';

 import { supabase } from '../lib/supabase';

interface DataItem {
  id?: number;
  end_year?: string | number;
  intensity?: number;
  sector?: string;
  topic?: string;
  insight?: string;
  region?: string;
  country?: string;
  relevance?: number;
  pestle?: string;
  source?: string;
  likelihood?: number;
  city?: string;
  year?: string | number;
  swot?: string;
}

interface Filters {
  endYear: string;
  topic: string;
  sector: string;
  region: string;
  pestle: string;
  source: string;
  swot: string;
  country: string;
  city: string;
}

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    endYear: '',
    topic: '',
    sector: '',
    region: '',
    pestle: '',
    source: '',
    swot: '',
    country: '',
    city: ''
  });

  // Fetch data from Supabase on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

 
      
      const { data: fetchedData, error: supabaseError } = await supabase
        .from('analytics_data')
        .select('*');

      if (supabaseError) throw supabaseError;
      setData(fetchedData || []);
      

      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  const filterOptions = useMemo(() => {
    const present = <T,>(arr: (T | undefined | null)[]): string[] => {
      return [...new Set(
        arr
          .filter((v): v is T => v != null)
          .map(v => String(v))
          .filter(v => v.trim() !== '')
      )].sort();
    };

    return {
      endYears: present(data.map(d => d.end_year)),
      topics: present(data.map(d => d.topic)),
      sectors: present(data.map(d => d.sector)),
      regions: present(data.map(d => d.region)),
      pestles: present(data.map(d => d.pestle)),
      sources: present(data.map(d => d.source)),
      swots: present(data.map(d => d.swot)),
      countries: present(data.map(d => d.country)),
      cities: present(data.map(d => d.city))
    };
  }, [data]);

  const filteredData = useMemo(() => {
    return data.filter(item => {
      return (
        (!filters.endYear || String(item.end_year) === filters.endYear) &&
        (!filters.topic || item.topic === filters.topic) &&
        (!filters.sector || item.sector === filters.sector) &&
        (!filters.region || item.region === filters.region) &&
        (!filters.pestle || item.pestle === filters.pestle) &&
        (!filters.source || item.source === filters.source) &&
        (!filters.swot || item.swot === filters.swot) &&
        (!filters.country || item.country === filters.country) &&
        (!filters.city || item.city === filters.city)
      );
    });
  }, [data, filters]);

  const chartData = useMemo(() => {
    const sectorData: Record<string, any> = {};
    filteredData.forEach(item => {
      if (item.sector) {
        if (!sectorData[item.sector]) {
          sectorData[item.sector] = { sector: item.sector, intensity: 0, count: 0, relevance: 0, likelihood: 0 };
        }
        sectorData[item.sector].intensity += item.intensity || 0;
        sectorData[item.sector].relevance += item.relevance || 0;
        sectorData[item.sector].likelihood += item.likelihood || 0;
        sectorData[item.sector].count += 1;
      }
    });

    const bySector = Object.values(sectorData).map(s => ({
      ...s,
      intensity: Math.round(s.intensity / s.count),
      relevance: Math.round(s.relevance / s.count),
      likelihood: Math.round(s.likelihood / s.count)
    }));

    const regionData: Record<string, any> = {};
    filteredData.forEach(item => {
      if (item.region) {
        if (!regionData[item.region]) {
          regionData[item.region] = { region: item.region, value: 0 };
        }
        regionData[item.region].value += 1;
      }
    });
    const byRegion = Object.values(regionData);

    const yearData: Record<string, any> = {};
    filteredData.forEach(item => {
      const yearStr = item.end_year ? String(item.end_year) : null;
      if (yearStr && yearStr.trim() !== '') {
        if (!yearData[yearStr]) {
          yearData[yearStr] = { year: yearStr, intensity: 0, likelihood: 0, relevance: 0, count: 0 };
        }
        yearData[yearStr].intensity += item.intensity || 0;
        yearData[yearStr].likelihood += item.likelihood || 0;
        yearData[yearStr].relevance += item.relevance || 0;
        yearData[yearStr].count += 1;
      }
    });
    const byYear = Object.values(yearData)
      .map((y: any) => ({
        year: y.year,
        intensity: Math.round(y.intensity / y.count),
        likelihood: Math.round(y.likelihood / y.count),
        relevance: Math.round(y.relevance / y.count)
      }))
      .sort((a: any, b: any) => parseInt(a.year) - parseInt(b.year));

    const pestleData: Record<string, any> = {};
    filteredData.forEach(item => {
      if (item.pestle && item.pestle.trim() !== '') {
        if (!pestleData[item.pestle]) {
          pestleData[item.pestle] = { name: item.pestle, value: 0 };
        }
        pestleData[item.pestle].value += 1;
      }
    });
    const byPestle = Object.values(pestleData);

    const scatterData = filteredData.map(item => ({
      x: item.intensity || 0,
      y: item.likelihood || 0,
      z: item.relevance || 0,
      name: item.topic
    }));

    return { bySector, byRegion, byYear, byPestle, scatterData };
  }, [filteredData]);

  const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

  const handleFilterChange = (filterName: keyof Filters, value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const clearFilters = () => {
    setFilters({
      endYear: '',
      topic: '',
      sector: '',
      region: '',
      pestle: '',
      source: '',
      swot: '',
      country: '',
      city: ''
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading analytics data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center bg-red-900/20 border border-red-500 rounded-lg p-8 max-w-md">
          <p className="text-red-400 text-lg mb-4">Error loading data:</p>
          <p className="text-white">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
            </div>
            <div className="text-sm text-slate-300">
              Showing {filteredData.length} of {data.length} records
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-semibold text-white">Filters</h2>
            </div>
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors"
            >
              Clear All
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <FilterSelect label="End Year" icon={<Calendar className="w-4 h-4" />} value={filters.endYear} onChange={(v) => handleFilterChange('endYear', v)} options={filterOptions.endYears} />
            <FilterSelect label="Topic" icon={<Target className="w-4 h-4" />} value={filters.topic} onChange={(v) => handleFilterChange('topic', v)} options={filterOptions.topics} />
            <FilterSelect label="Sector" value={filters.sector} onChange={(v) => handleFilterChange('sector', v)} options={filterOptions.sectors} />
            <FilterSelect label="Region" icon={<Globe className="w-4 h-4" />} value={filters.region} onChange={(v) => handleFilterChange('region', v)} options={filterOptions.regions} />
            <FilterSelect label="PESTLE" value={filters.pestle} onChange={(v) => handleFilterChange('pestle', v)} options={filterOptions.pestles} />
            <FilterSelect label="Source" value={filters.source} onChange={(v) => handleFilterChange('source', v)} options={filterOptions.sources} />
            <FilterSelect label="SWOT" value={filters.swot} onChange={(v) => handleFilterChange('swot', v)} options={filterOptions.swots} />
            <FilterSelect label="Country" value={filters.country} onChange={(v) => handleFilterChange('country', v)} options={filterOptions.countries} />
            <FilterSelect label="City" icon={<MapPin className="w-4 h-4" />} value={filters.city} onChange={(v) => handleFilterChange('city', v)} options={filterOptions.cities} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Sector Analysis" subtitle="Intensity, Relevance & Likelihood by Sector">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.bySector}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="sector" stroke="#9ca3af" angle={-45} textAnchor="end" height={80} />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Bar dataKey="intensity" fill="#3b82f6" name="Intensity" />
                <Bar dataKey="relevance" fill="#10b981" name="Relevance" />
                <Bar dataKey="likelihood" fill="#f59e0b" name="Likelihood" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Regional Distribution" subtitle="Data points by region">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData.byRegion}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ region, value }: any) => `${region}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.byRegion.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Trend Analysis" subtitle="Metrics over time">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.byYear}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="year" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Legend />
                <Line type="monotone" dataKey="intensity" stroke="#3b82f6" strokeWidth={2} name="Intensity" />
                <Line type="monotone" dataKey="likelihood" stroke="#10b981" strokeWidth={2} name="Likelihood" />
                <Line type="monotone" dataKey="relevance" stroke="#f59e0b" strokeWidth={2} name="Relevance" />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="PESTLE Analysis" subtitle="Distribution across PESTLE factors">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.byPestle} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9ca3af" />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#9ca3af" 
                  width={150}
                  tick={{ fontSize: 12 }}
                  interval={0}
                />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }} />
                <Bar dataKey="value" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Intensity vs Likelihood" subtitle="Correlation analysis">
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="x" stroke="#9ca3af" name="Intensity" />
                <YAxis dataKey="y" stroke="#9ca3af" name="Likelihood" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                  cursor={{ strokeDasharray: '3 3' }}
                />
                <Scatter name="Data Points" data={chartData.scatterData} fill="#ec4899" />
              </ScatterChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Key Metrics" subtitle="Summary statistics">
            <div className="grid grid-cols-2 gap-4 p-4">
              <MetricCard 
                label="Avg Intensity" 
                value={(filteredData.reduce((sum, d) => sum + (d.intensity || 0), 0) / filteredData.length || 0).toFixed(1)}
                color="blue"
              />
              <MetricCard 
                label="Avg Likelihood" 
                value={(filteredData.reduce((sum, d) => sum + (d.likelihood || 0), 0) / filteredData.length || 0).toFixed(1)}
                color="green"
              />
              <MetricCard 
                label="Avg Relevance" 
                value={(filteredData.reduce((sum, d) => sum + (d.relevance || 0), 0) / filteredData.length || 0).toFixed(1)}
                color="orange"
              />
              <MetricCard 
                label="Total Records" 
                value={filteredData.length.toString()}
                color="purple"
              />
            </div>
          </ChartCard>
        </div>
      </div>
    </div>
  );
};

interface FilterSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  icon?: React.ReactNode;
}

const FilterSelect: React.FC<FilterSelectProps> = ({ label, value, onChange, options, icon }) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
      {icon}
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    >
      <option value="">All</option>
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  </div>
);

interface ChartCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, children }) => (
  <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
    <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-400 mb-4">{subtitle}</p>
    {children}
  </div>
);

interface MetricCardProps {
  label: string;
  value: string;
  color: 'blue' | 'green' | 'orange' | 'purple';
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, color }) => {
  const colors = {
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    orange: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30'
  };

  return (
    <div className={`p-4 rounded-lg border ${colors[color]}`}>
      <div className="text-sm opacity-80 mb-1">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
};

export default Dashboard;