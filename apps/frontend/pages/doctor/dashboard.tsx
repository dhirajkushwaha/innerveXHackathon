"use client";

import React, { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { usePolling } from "@/hooks/usePolling";
import { KpiCard } from "@/components/KpiCard";
import { ChartCard } from "@/components/ChartCard";
import { ValidationModal } from "./validate-modal";

interface PendingSignal {
  id: string;
  drugName: string;
  reportedIssue: string;
  severityTrend: string;
  regionsAffected: number;
  confidenceScore: number;
  createdAt: string;
}

/**
 * Doctor Dashboard - Shows pending validations, trends, and alerts
 */
export default function DoctorDashboard() {
  const [pendingSignals, setPendingSignals] = useState<PendingSignal[]>([]);
  const [selectedSignal, setSelectedSignal] = useState<PendingSignal | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({
    pendingValidations: 0,
    validatedToday: 0,
    highRiskAlerts: 0,
  });

  const fetchPendingSignals = async () => {
    try {
      const response = await apiClient.getPendingValidations();
      setPendingSignals(response.data || []);
      setKpis((prev) => ({
        ...prev,
        pendingValidations: response.data?.length || 0,
      }));
    } catch (error) {
      console.error("Failed to fetch pending signals:", error);
    } finally {
      setLoading(false);
    }
  };

  // Poll for new signals every 30 seconds
  usePolling(fetchPendingSignals, 30000, true);

  useEffect(() => {
    fetchPendingSignals();
  }, []);

  const handleValidateClick = (signal: PendingSignal) => {
    setSelectedSignal(signal);
    setIsModalOpen(true);
  };

  const handleValidationSubmit = async (validationData: any) => {
    try {
      await apiClient.submitValidation({
        signalId: selectedSignal?.id,
        ...validationData,
      });
      setIsModalOpen(false);
      setSelectedSignal(null);
      // Refresh the list
      fetchPendingSignals();
    } catch (error) {
      console.error("Failed to submit validation:", error);
      alert("Failed to submit validation. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AUSHADHI-NET</h1>
              <p className="text-sm text-gray-600">Doctor Dashboard</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Dr. John Doe</span>
              <span className="text-sm text-gray-500">Cardiology</span>
              <button className="text-gray-600 hover:text-gray-900">🔔</button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <KpiCard
            title="Pending Validations"
            value={kpis.pendingValidations}
            subtitle="Signals awaiting your review"
            trend={{ value: 12, isPositive: false }}
          />
          <KpiCard
            title="Validated Today"
            value={kpis.validatedToday}
            subtitle="Signals validated today"
            trend={{ value: 8, isPositive: true }}
          />
          <KpiCard
            title="High Risk Alerts"
            value={kpis.highRiskAlerts}
            subtitle="Requires immediate attention"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Signal Trend Chart */}
          <ChartCard title="Signal Trend Chart">
            <div className="flex items-center justify-center h-full text-gray-500">
              {/* TODO: Integrate with Recharts */}
              <p>Chart placeholder - Drug X – Rash trend over time</p>
            </div>
          </ChartCard>

          {/* High Risk Alerts */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              High Risk Alerts
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="font-medium text-red-900">
                  Drug Y – Severe Reaction
                </p>
                <p className="text-sm text-red-700">
                  3 states affected, increasing trend
                </p>
              </div>
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-md">
                <p className="font-medium text-orange-900">
                  Drug Z – Moderate Reaction
                </p>
                <p className="text-sm text-orange-700">
                  2 states affected, stable trend
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pending Signals List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Pending Validations
          </h3>

          {loading ? (
            <p className="text-gray-500">Loading...</p>
          ) : pendingSignals.length === 0 ? (
            <p className="text-gray-500">No pending validations</p>
          ) : (
            <div className="space-y-4">
              {pendingSignals.map((signal) => (
                <div
                  key={signal.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-2">
                        <h4 className="font-semibold text-gray-900">
                          {signal.drugName}
                        </h4>
                        <span className="text-sm text-gray-500">
                          Confidence: {signal.confidenceScore}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        Reported Issue: {signal.reportedIssue}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span>Severity Trend: {signal.severityTrend}</span>
                        <span>
                          Regions Affected: {signal.regionsAffected} States
                        </span>
                        <span>
                          Created:{" "}
                          {new Date(signal.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleValidateClick(signal)}
                      className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                    >
                      Validate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Validation Modal */}
      {selectedSignal && (
        <ValidationModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedSignal(null);
          }}
          signal={selectedSignal}
          onSubmit={handleValidationSubmit}
        />
      )}
    </div>
  );
}
