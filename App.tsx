
import React, { useState, useMemo } from 'react';
import { 
  Users, Wallet, TrendingUp, Filter, Search, RefreshCw, 
  Layers, LayoutDashboard, ShieldCheck, Info, MessageSquare, 
  Target, Activity, Smartphone
} from 'lucide-react';
import { RAW_CSV } from './constants';
import { parseSurveyCsv } from './utils/csvParser';
import { SurveyResponse } from './types';
import StatCard from './components/StatCard';
import ChartsSection from './components/ChartsSection';

type ActiveTab = 'overview' | 'behavior' | 'market' | 'voice' | 'raw';

const App: React.FC = () => {
  const [rawData] = useState<SurveyResponse[]>(() => parseSurveyCsv(RAW_CSV));
  const [searchQuery, setSearchQuery] = useState('');
  const [ageFilter, setAgeFilter] = useState('All');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  const ageGroups = useMemo(() => ['All', ...Array.from(new Set(rawData.map(d => d.ageGroup)))], [rawData]);

  const filteredData = useMemo(() => {
    return rawData.filter(item => {
      const country = item.country || '';
      const occupation = item.occupation || '';
      const query = searchQuery.toLowerCase();
      
      const matchesSearch = country.toLowerCase().includes(query) || 
                          occupation.toLowerCase().includes(query);
      const matchesAge = ageFilter === 'All' || item.ageGroup === ageFilter;
      return matchesSearch && matchesAge;
    });
  }, [rawData, searchQuery, ageFilter]);

  const stats = useMemo(() => {
    const total = filteredData.length;
    if (total === 0) return { total: 0, confidence: 0, highInterest: 0 };
    const avgConf = filteredData.reduce((a,c) => a + c.confidence, 0) / total;
    const interestCount = filteredData.filter(d => {
      const text = d.interestInTool || '';
      return text.includes('Very') || text.includes('Extremely');
    }).length;
    const interest = (interestCount / total) * 100;
    return { total, confidence: avgConf.toFixed(1), highInterest: interest.toFixed(0) };
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-xl flex items-center justify-center text-white font-black shadow-lg shadow-indigo-200">S</div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 leading-tight">SubTracker Insights</h1>
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Comprehensive Survey Analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" placeholder="Search data..."
                className="pl-9 pr-4 py-2 bg-slate-100 border-none rounded-full text-sm focus:ring-2 focus:ring-indigo-500 w-64 transition-all"
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 w-full flex-grow flex flex-col gap-8">
        {/* Navigation Sidebar-style Tabs */}
        <div className="flex flex-wrap gap-2 p-1 bg-white rounded-2xl border border-slate-200 shadow-sm w-fit self-center md:self-start">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'behavior', label: 'User Behavior', icon: Activity },
            { id: 'market', label: 'Product Fit', icon: Target },
            { id: 'voice', label: 'User Voice', icon: MessageSquare },
            { id: 'raw', label: 'Raw Data', icon: Layers },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ActiveTab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Global Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
            <Filter className="w-4 h-4 text-indigo-500" />
            <span>Filter Age:</span>
            <select 
              className="bg-transparent border-none focus:ring-0 cursor-pointer text-indigo-600"
              value={ageFilter} onChange={(e) => setAgeFilter(e.target.value)}
            >
              {ageGroups.map(group => <option key={group} value={group}>{group}</option>)}
            </select>
          </div>
        </div>

        {/* Dynamic Content */}
        <div className="flex-grow space-y-8 animate-in fade-in duration-500">
          
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard label="Total Respondents" value={stats.total} icon={<Users className="w-6 h-6" />} description="Filtered results" />
                <StatCard label="Avg Confidence" value={`${stats.confidence}/10`} icon={<ShieldCheck className="w-6 h-6" />} description="Tracking accuracy" />
                <StatCard label="High Interest" value={`${stats.highInterest}%`} icon={<TrendingUp className="w-6 h-6" />} description="In new solution" />
              </div>
              <ChartsSection data={filteredData} mode="demographics" />
              <div className="bg-white p-8 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-8 items-center">
                 <div className="flex-1">
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Smartphone className="text-indigo-600" /> Device Ecosystem</h3>
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { name: 'Smartphone', val: filteredData.filter(d => d.devices.smartphone).length },
                            { name: 'Laptop', val: filteredData.filter(d => d.devices.laptop).length },
                            { name: 'Tablet', val: filteredData.filter(d => d.devices.tablet).length },
                            { name: 'Other', val: filteredData.filter(d => d.devices.other).length },
                        ].map(d => (
                            <div key={d.name} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="text-slate-400 text-xs font-bold uppercase">{d.name}</div>
                                <div className="text-xl font-black text-slate-800">{stats.total > 0 ? Math.round((d.val / stats.total) * 100) : 0}%</div>
                            </div>
                        ))}
                    </div>
                 </div>
                 <div className="flex-1 bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                    <h4 className="text-indigo-900 font-bold mb-2">Executive Summary</h4>
                    <p className="text-indigo-700 text-sm leading-relaxed">
                        Data indicates a critical gap between user confidence ({stats.confidence}/10) and actual tracking behavior. 
                        While {stats.highInterest}% show interest in automated detection, trust remains a hurdle—requiring transparent 
                        privacy policies and clear data ownership models.
                    </p>
                 </div>
              </div>
            </>
          )}

          {activeTab === 'behavior' && (
            <div className="space-y-6">
              <div className="p-4 bg-blue-50 text-blue-800 rounded-xl flex items-center gap-3 border border-blue-100">
                <Info className="w-5 h-5" />
                <p className="text-sm font-medium">Tracking behavior reveals significant reliance on manual review of bank statements.</p>
              </div>
              <ChartsSection data={filteredData} mode="behavior" />
            </div>
          )}

          {activeTab === 'market' && (
            <div className="space-y-6">
              <ChartsSection data={filteredData} mode="opportunity" />
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h3 className="font-bold mb-4">Adoption Preparedness</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-400 uppercase">Comfort with Email Access</label>
                        <div className="flex flex-wrap gap-2">
                            {Array.from(new Set(filteredData.map(d => d.emailAccessComfort))).filter(v => v).map(val => (
                                <span key={val} className="px-3 py-1 bg-slate-100 text-slate-600 text-xs rounded-full border border-slate-200">{val}</span>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Impact of Transparency</label>
                        <div className="flex items-end gap-2">
                            <span className="text-3xl font-black text-indigo-600">
                                {stats.total > 0 ? (filteredData.reduce((a,c) => a + c.likelyToChangeIfClear, 0) / stats.total).toFixed(1) : '0'}
                            </span>
                            <span className="text-slate-400 text-sm mb-1">/ 10 likelihood to cancel subs if visibility improved</span>
                        </div>
                    </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'voice' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h3 className="font-bold mb-4 flex items-center gap-2 text-red-600"><Target className="w-5 h-5"/> Biggest Obstacles</h3>
                <div className="space-y-3 h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {filteredData.map((d, i) => d.biggestObstacle && (
                    <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm text-slate-600 leading-snug">
                      "{d.biggestObstacle}"
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200">
                <h3 className="font-bold mb-4 flex items-center gap-2 text-green-600"><Wallet className="w-5 h-5"/> Potential Reinvestment</h3>
                <div className="space-y-3 h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {filteredData.map((d, i) => d.useOfSavings && (
                    <div key={i} className="p-3 bg-green-50/50 rounded-lg border border-green-100 text-sm text-slate-600 leading-snug">
                      "{d.useOfSavings}"
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-slate-200 md:col-span-2">
                <h3 className="font-bold mb-4 flex items-center gap-2 text-amber-600"><MessageSquare className="w-5 h-5"/> Experience Snapshots (Surprise Charges)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px] overflow-y-auto pr-2">
                  {filteredData.map((d, i) => d.surpriseExperience && (
                    <div key={i} className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-xs italic text-amber-900">
                      {d.surpriseExperience}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'raw' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4">Country</th>
                      <th className="px-6 py-4">Age</th>
                      <th className="px-6 py-4">Monthly Spend</th>
                      <th className="px-6 py-4">Interest</th>
                      <th className="px-6 py-4">Conf.</th>
                      <th className="px-6 py-4">Review Freq</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredData.map((row) => (
                      <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors">
                        <td className="px-6 py-4 font-semibold text-slate-900">{row.country}</td>
                        <td className="px-6 py-4">{row.ageGroup}</td>
                        <td className="px-6 py-4 text-indigo-600 font-bold">{row.monthlySpend}</td>
                        <td className="px-6 py-4">{row.interestInTool}</td>
                        <td className="px-6 py-4 text-center">{row.confidence}</td>
                        <td className="px-6 py-4 text-xs text-slate-400">{row.reviewFrequency}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-12 py-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Subscription Economy Research Dashboard</p>
          <p className="text-slate-300 text-[10px]">Data processed from raw multi-field survey exports.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
