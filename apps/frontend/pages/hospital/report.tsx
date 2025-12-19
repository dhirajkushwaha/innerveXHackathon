"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { apiClient } from '@/lib/api';
import { FormField } from '@/components/FormField';
import { MedicineAutocomplete } from '@/components/MedicineAutocomplete';

/**
 * Hospital ADR Report Page - Full form for hospital staff to report adverse drug reactions
 */
export default function HospitalReportPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    patientId: '',
    patientAge: '',
    patientGender: '',
    medicineId: '',
    medicineName: '',
    dosage: '',
    frequency: '',
    route: '',
    indication: '',
    adverseEvent: '',
    eventStartDate: '',
    eventEndDate: '',
    severity: 'mild',
    outcome: '',
    causality: '',
    reporterName: '',
    reporterDesignation: '',
    hospitalId: '', // TODO: Get from auth context
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleMedicineSelect = (medicine: { id: string; name: string } | null) => {
    if (medicine) {
      updateFormData('medicineId', medicine.id);
      updateFormData('medicineName', medicine.name);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.patientId) newErrors.patientId = 'Patient ID is required';
    if (!formData.medicineId) newErrors.medicineId = 'Medicine is required';
    if (!formData.adverseEvent) newErrors.adverseEvent = 'Adverse event is required';
    if (!formData.eventStartDate) newErrors.eventStartDate = 'Event start date is required';
    if (!formData.severity) newErrors.severity = 'Severity is required';
    if (!formData.reporterName) newErrors.reporterName = 'Reporter name is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await apiClient.submitHospitalADR(formData);
      
      alert('ADR report submitted successfully!');
      router.push('/hospital/dashboard');
    } catch (error: any) {
      alert('Failed to submit ADR report. Please try again.');
      console.error('Submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Hospital ADR Reporting</h1>
              <p className="text-sm text-gray-600">Report Adverse Drug Reaction</p>
            </div>
            <button
              onClick={() => router.push('/hospital/dashboard')}
              className="px-4 py-2 text-gray-700 hover:text-gray-900"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-6">Patient Information</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <FormField
              label="Patient ID"
              name="patientId"
              value={formData.patientId}
              onChange={(value) => updateFormData('patientId', value)}
              required
              error={errors.patientId}
            />
            <FormField
              label="Patient Age"
              name="patientAge"
              type="number"
              value={formData.patientAge}
              onChange={(value) => updateFormData('patientAge', value)}
            />
            <FormField
              label="Patient Gender"
              name="patientGender"
              type="select"
              value={formData.patientGender}
              onChange={(value) => updateFormData('patientGender', value)}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </div>

          <h2 className="text-xl font-semibold mb-6 mt-8">Medicine Information</h2>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Medicine Name <span className="text-red-500">*</span>
            </label>
            <MedicineAutocomplete
              value={formData.medicineName}
              onChange={handleMedicineSelect}
              required
            />
            {errors.medicineId && (
              <p className="mt-1 text-sm text-red-600">{errors.medicineId}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <FormField
              label="Dosage"
              name="dosage"
              value={formData.dosage}
              onChange={(value) => updateFormData('dosage', value)}
            />
            <FormField
              label="Frequency"
              name="frequency"
              type="select"
              value={formData.frequency}
              onChange={(value) => updateFormData('frequency', value)}
              options={[
                { value: 'once_daily', label: 'Once Daily' },
                { value: 'twice_daily', label: 'Twice Daily' },
                { value: 'thrice_daily', label: 'Thrice Daily' },
                { value: 'as_needed', label: 'As Needed' },
              ]}
            />
            <FormField
              label="Route"
              name="route"
              type="select"
              value={formData.route}
              onChange={(value) => updateFormData('route', value)}
              options={[
                { value: 'oral', label: 'Oral' },
                { value: 'iv', label: 'IV' },
                { value: 'im', label: 'IM' },
                { value: 'topical', label: 'Topical' },
              ]}
            />
          </div>

          <FormField
            label="Indication"
            name="indication"
            type="textarea"
            value={formData.indication}
            onChange={(value) => updateFormData('indication', value)}
            rows={2}
          />

          <h2 className="text-xl font-semibold mb-6 mt-8">Adverse Event Information</h2>
          
          <FormField
            label="Adverse Event"
            name="adverseEvent"
            type="select"
            value={formData.adverseEvent}
            onChange={(value) => updateFormData('adverseEvent', value)}
            required
            error={errors.adverseEvent}
            options={[
              { value: 'skin_rash', label: 'Skin Rash' },
              { value: 'fever', label: 'Fever' },
              { value: 'nausea', label: 'Nausea' },
              { value: 'vomiting', label: 'Vomiting' },
              { value: 'headache', label: 'Headache' },
              { value: 'dizziness', label: 'Dizziness' },
              { value: 'anaphylaxis', label: 'Anaphylaxis' },
              { value: 'other', label: 'Other' },
            ]}
          />

          <div className="grid grid-cols-2 gap-4 mb-6">
            <FormField
              label="Event Start Date"
              name="eventStartDate"
              type="date"
              value={formData.eventStartDate}
              onChange={(value) => updateFormData('eventStartDate', value)}
              required
              error={errors.eventStartDate}
            />
            <FormField
              label="Event End Date (if resolved)"
              name="eventEndDate"
              type="date"
              value={formData.eventEndDate}
              onChange={(value) => updateFormData('eventEndDate', value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <FormField
              label="Severity"
              name="severity"
              type="select"
              value={formData.severity}
              onChange={(value) => updateFormData('severity', value)}
              required
              error={errors.severity}
              options={[
                { value: 'mild', label: 'Mild' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'severe', label: 'Severe' },
                { value: 'life_threatening', label: 'Life Threatening' },
              ]}
            />
            <FormField
              label="Outcome"
              name="outcome"
              type="select"
              value={formData.outcome}
              onChange={(value) => updateFormData('outcome', value)}
              options={[
                { value: 'recovered', label: 'Recovered' },
                { value: 'recovering', label: 'Recovering' },
                { value: 'not_recovered', label: 'Not Recovered' },
                { value: 'fatal', label: 'Fatal' },
                { value: 'unknown', label: 'Unknown' },
              ]}
            />
          </div>

          <FormField
            label="Causality Assessment"
            name="causality"
            type="select"
            value={formData.causality}
            onChange={(value) => updateFormData('causality', value)}
            options={[
              { value: 'certain', label: 'Certain' },
              { value: 'probable', label: 'Probable' },
              { value: 'possible', label: 'Possible' },
              { value: 'unlikely', label: 'Unlikely' },
              { value: 'conditional', label: 'Conditional' },
            ]}
          />

          <h2 className="text-xl font-semibold mb-6 mt-8">Reporter Information</h2>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <FormField
              label="Reporter Name"
              name="reporterName"
              value={formData.reporterName}
              onChange={(value) => updateFormData('reporterName', value)}
              required
              error={errors.reporterName}
            />
            <FormField
              label="Reporter Designation"
              name="reporterDesignation"
              value={formData.reporterDesignation}
              onChange={(value) => updateFormData('reporterDesignation', value)}
            />
          </div>

          <div className="flex justify-end gap-4 mt-8">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit ADR Report'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

