"use client"
import React, { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api';
import { KpiCard } from '@/components/KpiCard';
import { ChartCard } from '@/components/ChartCard';

/**
 * Regulator Dashboard - India Drug Safety Analytics Dashboard
 * Shows national summary, source breakdown, trends, geographic distribution, etc.
 */
export default function RegulatorDashboard() {
  const [kpis, setKpis] = useState({
    nationalSummary: {
      totalReports: 0,
      totalSignals: 0,
      validatedSignals: 0,
    },
    sourceBreakdown: {
      citizen: 0,
      hospital: 0,
      social: 0,
    },
    riskStatus: {
      high: 0,
      medium: 0,
      low: 0,
    },
  });
  const [filters, setFilters] = useState({
    timeRange: '30d',
    drugId: '',
    region: '',
    severity: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKPIs();
  }, [filters]);

  const fetchKPIs = async () => {
    try {
      const response = await apiClient.getKPIs();
      setKpis(response.data || kpis);
    } catch (error) {
      console.error('Failed to fetch KPIs:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">INDIA DRUG SAFETY ANALYTICS DASHBOARD</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
              <select
                value={filters.timeRange}
                onChange={(e) => setFilters({ ...filters, timeRange: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Drug Filter</label>
              <input
                type="text"
                value={filters.drugId}
                onChange={(e) => setFilters({ ...filters, drugId: e.target.value })}
                placeholder="Search drug..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Region Filter</label>
              <select
                value={filters.region}
                onChange={(e) => setFilters({ ...filters, region: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">All Regions</option>
                <option value="maharashtra">Maharashtra</option>
                <option value="karnataka">Karnataka</option>
                <option value="tamil_nadu">Tamil Nadu</option>
                {/* TODO: Add all states */}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Severity Filter</label>
              <select
                value={filters.severity}
                onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">All Severities</option>
                <option value="mild">Mild</option>
                <option value="moderate">Moderate</option>
                <option value="severe">Severe</option>
              </select>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <KpiCard
            title="National Summary"
            value={kpis.nationalSummary.totalReports}
            subtitle={`${kpis.nationalSummary.totalSignals} signals, ${kpis.nationalSummary.validatedSignals} validated`}
          />
          <KpiCard
            title="Source Breakdown"
            value={`${kpis.sourceBreakdown.citizen + kpis.sourceBreakdown.hospital + kpis.sourceBreakdown.social} reports`}
            subtitle={`Citizen: ${kpis.sourceBreakdown.citizen}, Hospital: ${kpis.sourceBreakdown.hospital}, Social: ${kpis.sourceBreakdown.social}`}
          />
          <KpiCard
            title="Risk Status Overview"
            value={`${kpis.riskStatus.high + kpis.riskStatus.medium + kpis.riskStatus.low} active`}
            subtitle={`High: ${kpis.riskStatus.high}, Medium: ${kpis.riskStatus.medium}, Low: ${kpis.riskStatus.low}`}
          />
        </div>

        {/* Temporal & Trend Analytics */}
        <ChartCard title="TEMPORAL & TREND ANALYTICS" className="mb-6">
          <div className="flex items-center justify-center h-full text-gray-500">
            {/* TODO: Integrate with Recharts for time series */}
            <p>Chart placeholder - Temporal trends over time</p>
          </div>
        </ChartCard>

        {/* Geographic Distribution */}
        <ChartCard title="GEOGRAPHIC DISTRIBUTION (INDIA MAP)" className="mb-6">
          <div className="flex items-center justify-center h-full text-gray-500">
            {/* TODO: Integrate with map visualization library */}
            <p>Map placeholder - Geographic distribution of reports</p>
          </div>
        </ChartCard>

        {/* Drug–Reaction Intelligence Matrix */}
        <ChartCard title="DRUG–REACTION INTELLIGENCE MATRIX" className="mb-6">
          <div className="flex items-center justify-center h-full text-gray-500">
            {/* TODO: Integrate with heatmap visualization */}
            <p>Matrix placeholder - Drug vs Reaction heatmap</p>
          </div>
        </ChartCard>

        {/* Validation & Confidence Analytics */}
        <ChartCard title="VALIDATION & CONFIDENCE ANALYTICS" className="mb-6">
          <div className="flex items-center justify-center h-full text-gray-500">
            {/* TODO: Integrate with validation metrics chart */}
            <p>Chart placeholder - Validation and confidence trends</p>
          </div>
        </ChartCard>

        {/* Early Warning & Escalation Panel */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">EARLY WARNING & ESCALATION PANEL</h3>
          <div className="space-y-3">
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="font-semibold text-red-900">High Priority Alert</p>
              <p className="text-sm text-red-700">Drug X - Severe reactions reported in 3 states</p>
            </div>
            <div className="p-4 bg-orange-50 border border-orange-200 rounded-md">
              <p className="font-semibold text-orange-900">Medium Priority Alert</p>
              <p className="text-sm text-orange-700">Drug Y - Moderate reactions increasing</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

