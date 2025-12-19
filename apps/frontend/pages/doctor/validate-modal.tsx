"use client"
import React, { useState } from 'react';
import { Modal } from '@/components/Modal';
import { FormField } from '@/components/FormField';

interface Signal {
  id: string;
  drugName: string;
  reportedIssue: string;
  severityTrend: string;
  regionsAffected: number;
}

interface ValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  signal: Signal;
  onSubmit: (data: any) => void;
}

/**
 * Validation Modal Component for Doctor Signal Validation
 * Contains Q1, Q2, Q3 validation questions
 */
export const ValidationModal: React.FC<ValidationModalProps> = ({
  isOpen,
  onClose,
  signal,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    q1_observing: '',
    q2_frequency_increase: '',
    q3_plausibility: '',
    q4_severity_observed: '',
    comment: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.q1_observing) newErrors.q1_observing = 'This field is required';
    if (!formData.q2_frequency_increase) newErrors.q2_frequency_increase = 'This field is required';
    if (!formData.q3_plausibility) newErrors.q3_plausibility = 'This field is required';
    if (!formData.q4_severity_observed) newErrors.q4_severity_observed = 'This field is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onSubmit(formData);
    // Reset form
    setFormData({
      q1_observing: '',
      q2_frequency_increase: '',
      q3_plausibility: '',
      q4_severity_observed: '',
      comment: '',
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Signal Validation" size="lg">
      <div className="mb-6 p-4 bg-gray-50 rounded-md">
        <h3 className="font-semibold text-gray-900 mb-2">Signal Information</h3>
        <div className="space-y-1 text-sm">
          <p><span className="font-medium">Drug Name:</span> {signal.drugName}</p>
          <p><span className="font-medium">Reported Issue:</span> {signal.reportedIssue}</p>
          <p><span className="font-medium">Severity Trend:</span> {signal.severityTrend}</p>
          <p><span className="font-medium">Regions Affected:</span> {signal.regionsAffected} States</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Q1: Are you observing this? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {['yes', 'no', 'unsure'].map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="radio"
                    name="q1_observing"
                    value={option}
                    checked={formData.q1_observing === option}
                    onChange={(e) => updateFormData('q1_observing', e.target.value)}
                    className="mr-2"
                  />
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </label>
              ))}
            </div>
            {errors.q1_observing && (
              <p className="mt-1 text-sm text-red-600">{errors.q1_observing}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Q2: Frequency increase? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {['none', 'mild', 'high'].map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="radio"
                    name="q2_frequency_increase"
                    value={option}
                    checked={formData.q2_frequency_increase === option}
                    onChange={(e) => updateFormData('q2_frequency_increase', e.target.value)}
                    className="mr-2"
                  />
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </label>
              ))}
            </div>
            {errors.q2_frequency_increase && (
              <p className="mt-1 text-sm text-red-600">{errors.q2_frequency_increase}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Q3: Plausibility? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {['low', 'med', 'high'].map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="radio"
                    name="q3_plausibility"
                    value={option}
                    checked={formData.q3_plausibility === option}
                    onChange={(e) => updateFormData('q3_plausibility', e.target.value)}
                    className="mr-2"
                  />
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </label>
              ))}
            </div>
            {errors.q3_plausibility && (
              <p className="mt-1 text-sm text-red-600">{errors.q3_plausibility}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Q4: Severity observed? <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {['mild', 'severe'].map((option) => (
                <label key={option} className="flex items-center">
                  <input
                    type="radio"
                    name="q4_severity_observed"
                    value={option}
                    checked={formData.q4_severity_observed === option}
                    onChange={(e) => updateFormData('q4_severity_observed', e.target.value)}
                    className="mr-2"
                  />
                  {option.charAt(0).toUpperCase() + option.slice(1)}
                </label>
              ))}
            </div>
            {errors.q4_severity_observed && (
              <p className="mt-1 text-sm text-red-600">{errors.q4_severity_observed}</p>
            )}
          </div>

          <FormField
            label="Comment (optional)"
            name="comment"
            type="textarea"
            value={formData.comment}
            onChange={(value) => updateFormData('comment', value)}
            rows={4}
          />
        </div>

        <div className="flex justify-end gap-4 mt-8">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            Submit Validation
          </button>
        </div>
      </form>
    </Modal>
  );
};

