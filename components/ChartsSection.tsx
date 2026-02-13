
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar
} from 'recharts';
import { COLOR_PALETTE } from '../constants';
import { SurveyResponse } from '../types';

interface ChartsSectionProps {
  data: SurveyResponse[];
  mode: 'demographics' | 'behavior' | 'opportunity';
}

const ChartsSection: React.FC<ChartsSectionProps> = ({ data, mode }) => {
  
  const demographicsCharts = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Age Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Age Distribution</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={Object.entries(data.reduce((acc, c) => ({...acc, [c.ageGroup]: (acc[c.ageGroup] || 0) + 1}), {} as Record<string, number>)).map(([name, value]) => ({name, value}))}
                cx="50%" cy="50%" innerRadius={60} outerRadius={80} dataKey="value" label
              >
                {COLOR_PALETTE.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Spend Distribution */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Monthly Spending</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={Object.entries(data.reduce((acc, c) => ({...acc, [c.monthlySpend]: (acc[c.monthlySpend] || 0) + 1}), {} as Record<string, number>)).map(([name, value]) => ({name, value}))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 10}} />
              <YAxis /><Tooltip />
              <Bar dataKey="value" fill="#4F46E5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const behaviorCharts = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Tracking Methods */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">How Users Track Subs</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            {/* Added explicit types to sort parameters to fix arithmetic operation type error on line 66 */}
            <BarChart layout="vertical" data={Object.entries(data.reduce((acc, c) => {
              c.trackingMethods.forEach(m => {
                const short = m.split('(')[0].trim();
                acc[short] = (acc[short] || 0) + 1;
              });
              return acc;
            }, {} as Record<string, number>)).map(([name, value]) => ({name, value})).sort((a: any, b: any) => b.value - a.value)}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" width={150} tick={{fontSize: 10}} />
              <Tooltip /><Bar dataKey="value" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Review Frequency */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Review Frequency</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={Object.entries(data.reduce((acc, c) => ({...acc, [c.reviewFrequency]: (acc[c.reviewFrequency] || 0) + 1}), {} as Record<string, number>)).map(([name, value]) => ({name, value}))}
                cx="50%" cy="50%" outerRadius={80} dataKey="value" label
              >
                {COLOR_PALETTE.map((c, i) => <Cell key={i} fill={c} />)}
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const opportunityCharts = (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Feature Preferences */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Desired Tool Features</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { name: 'Dashboard', value: data.filter(d => d.featuresDesired.dashboard).length },
              { name: 'Alerts', value: data.filter(d => d.featuresDesired.alerts).length },
              { name: 'Suggestions', value: data.filter(d => d.featuresDesired.suggestions).length },
              { name: 'Summary', value: data.filter(d => d.featuresDesired.summary).length },
              { name: 'Timeline', value: data.filter(d => d.featuresDesired.timeline).length },
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" tick={{fontSize: 10}} />
              <YAxis /><Tooltip /><Bar dataKey="value" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      {/* Sentiment Profile */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-4">Pain Point Profile</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
              { subject: 'Forgotten Charges', A: data.reduce((a,c) => a+c.sentiments.forgottenCharges,0)/data.length },
              { subject: 'Quietly Adds Up', A: data.reduce((a,c) => a+c.sentiments.quietlyAddsUp,0)/data.length },
              { subject: 'Mentally Exhausting', A: data.reduce((a,c) => a+c.sentiments.mentallyExhausting,0)/data.length },
              { subject: 'Feel In Control', A: data.reduce((a,c) => a+c.sentiments.inControl,0)/data.length },
              { subject: 'Postpone Task', A: data.reduce((a,c) => a+c.sentiments.postponeReview,0)/data.length },
            ]}>
              <PolarGrid /><PolarAngleAxis dataKey="subject" tick={{fontSize: 10}} />
              <Radar name="User Avg" dataKey="A" stroke="#EF4444" fill="#EF4444" fillOpacity={0.4} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {mode === 'demographics' && demographicsCharts}
      {mode === 'behavior' && behaviorCharts}
      {mode === 'opportunity' && opportunityCharts}
    </div>
  );
};

export default ChartsSection;
