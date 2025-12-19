"use client"

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { z } from 'zod';
import { apiClient } from '@/lib/api';
import { FormField } from '@/components/FormField';
import { MedicineAutocomplete } from '@/components/MedicineAutocomplete';

// Zod schema for validation
const reportSchema = z.object({
  medicineId: z.string().min(1, 'Medicine is required'),
  medicineName: z.string().min(1, 'Medicine name is required'),
  whyTaken: z.string().optional(),
  duration: z.string().min(1, 'Duration is required'),
  durationUnit: z.enum(['days', 'weeks', 'months']),
  stillTaking: z.boolean(),
  problemDescription: z.string().min(1, 'Problem description is required'),
  problemStartDate: z.string().min(1, 'Problem start date is required'),
  severity: z.enum(['mild', 'moderate', 'severe']),
  ageGroup: z.string().optional(),
  gender: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
});

type ReportFormData = z.infer<typeof reportSchema>;

const STEPS = [
  { id: 1, title: 'Medicine Details' },
  { id: 2, title: 'Problem Details' },
  { id: 3, title: 'Optional Details' },
];

/**
 * Citizen Report Page - Three-step wizard for reporting adverse drug reactions
 */
export default function CitizenReportPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<Partial<ReportFormData>>({
    durationUnit: 'days',
    stillTaking: true,
    severity: 'mild',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);

  const updateFormData = (field: keyof ReportFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateStep = (step: number): boolean => {
    const stepErrors: Record<string, string> = {};

    if (step === 1) {
      if (!formData.medicineId) stepErrors.medicineId = 'Medicine is required';
      if (!formData.duration) stepErrors.duration = 'Duration is required';
    } else if (step === 2) {
      if (!formData.problemDescription) stepErrors.problemDescription = 'Problem description is required';
      if (!formData.problemStartDate) stepErrors.problemStartDate = 'Problem start date is required';
    }

    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleMedicineSelect = (medicine: { id: string; name: string } | null) => {
    if (medicine) {
      updateFormData('medicineId', medicine.id);
      updateFormData('medicineName', medicine.name);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    try {
      setIsSubmitting(true);
      const payload = {
        ...formData,
        stillTaking: formData.stillTaking ?? true,
      };

      // Validate with Zod
      const validated = reportSchema.parse(payload);

      // Submit to backend
      const response = await apiClient.submitReport(validated);
      
      // TODO: Show success message and redirect
      alert('Report submitted successfully!');
      router.push('/citizen/report-success');
    } catch (error: any) {
      if (error.errors) {
        // Zod validation errors
        const zodErrors: Record<string, string> = {};
        error.errors.forEach((err: any) => {
          zodErrors[err.path[0]] = err.message;
        });
        setErrors(zodErrors);
      } else {
        alert('Failed to submit report. Please try again.');
        console.error('Submission error:', error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const saveDraft = async () => {
    try {
      if (draftId) {
        await apiClient.updateDraftReport(draftId, formData);
      } else {
        const response = await apiClient.createDraftReport(formData);
        setDraftId(response.data.draftId);
      }
      alert('Draft saved successfully!');
    } catch (error) {
      console.error('Failed to save draft:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">AUSHADHI-NET</h1>
          <p className="text-sm text-gray-600">Report a Problem</p>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Step Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      currentStep >= step.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-300 text-gray-600'
                    }`}
                  >
                    {step.id}
                  </div>
                  <span className="mt-2 text-sm text-gray-600">{step.title}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`h-1 flex-1 mx-2 ${
                      currentStep > step.id ? 'bg-primary-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="bg-white rounded-lg shadow-md p-6">
          {currentStep === 1 && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Medicine Details</h2>
              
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

              <FormField
                label="Why taken? (Optional)"
                name="whyTaken"
                type="textarea"
                value={formData.whyTaken}
                onChange={(value) => updateFormData('whyTaken', value)}
                rows={3}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  label="Duration"
                  name="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(value) => updateFormData('duration', value)}
                  required
                  error={errors.duration}
                />
                <FormField
                  label="Unit"
                  name="durationUnit"
                  type="select"
                  value={formData.durationUnit}
                  onChange={(value) => updateFormData('durationUnit', value as 'days' | 'weeks' | 'months')}
                  options={[
                    { value: 'days', label: 'Days' },
                    { value: 'weeks', label: 'Weeks' },
                    { value: 'months', label: 'Months' },
                  ]}
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Still taking this medicine?
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="stillTaking"
                      checked={formData.stillTaking === true}
                      onChange={() => updateFormData('stillTaking', true)}
                      className="mr-2"
                    />
                    Yes
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="stillTaking"
                      checked={formData.stillTaking === false}
                      onChange={() => updateFormData('stillTaking', false)}
                      className="mr-2"
                    />
                    No
                  </label>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Problem Details</h2>
              
              <FormField
                label="What problem occurred?"
                name="problemDescription"
                type="select"
                value={formData.problemDescription}
                onChange={(value) => updateFormData('problemDescription', value)}
                required
                error={errors.problemDescription}
                options={[
                  { value: 'skin_rash', label: 'Skin Rash' },
                  { value: 'fever', label: 'Fever' },
                  { value: 'nausea', label: 'Nausea' },
                  { value: 'headache', label: 'Headache' },
                  { value: 'dizziness', label: 'Dizziness' },
                  { value: 'other', label: 'Other' },
                ]}
              />

              <FormField
                label="When did it start?"
                name="problemStartDate"
                type="date"
                value={formData.problemStartDate}
                onChange={(value) => updateFormData('problemStartDate', value)}
                required
                error={errors.problemStartDate}
              />

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Severity <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  {['mild', 'moderate', 'severe'].map((severity) => (
                    <label key={severity} className="flex items-center">
                      <input
                        type="radio"
                        name="severity"
                        value={severity}
                        checked={formData.severity === severity}
                        onChange={() => updateFormData('severity', severity as 'mild' | 'moderate' | 'severe')}
                        className="mr-2"
                      />
                      {severity.charAt(0).toUpperCase() + severity.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-6">Optional Details</h2>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  label="Age Group"
                  name="ageGroup"
                  type="select"
                  value={formData.ageGroup}
                  onChange={(value) => updateFormData('ageGroup', value)}
                  options={[
                    { value: '0-12', label: '0-12 years' },
                    { value: '13-18', label: '13-18 years' },
                    { value: '19-35', label: '19-35 years' },
                    { value: '36-50', label: '36-50 years' },
                    { value: '51-65', label: '51-65 years' },
                    { value: '65+', label: '65+ years' },
                  ]}
                />
                <FormField
                  label="Gender"
                  name="gender"
                  type="select"
                  value={formData.gender}
                  onChange={(value) => updateFormData('gender', value)}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                    { value: 'other', label: 'Other' },
                    { value: 'prefer_not_to_say', label: 'Prefer not to say' },
                  ]}
                />
              </div>

              <FormField
                label="City"
                name="city"
                type="text"
                value={formData.city}
                onChange={(value) => updateFormData('city', value)}
              />

              <FormField
                label="State"
                name="state"
                type="select"
                value={formData.state}
                onChange={(value) => updateFormData('state', value)}
                options={[
                  { value: 'maharashtra', label: 'Maharashtra' },
                  { value: 'karnataka', label: 'Karnataka' },
                  { value: 'tamil_nadu', label: 'Tamil Nadu' },
                  { value: 'delhi', label: 'Delhi' },
                  { value: 'gujarat', label: 'Gujarat' },
                  // TODO: Add all Indian states
                ]}
              />

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <div>
              {currentStep > 1 && (
                <button
                  onClick={handleBack}
                  className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Back
                </button>
              )}
            </div>
            <div className="flex gap-4">
              <button
                onClick={saveDraft}
                className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Save Draft
              </button>
              {currentStep < STEPS.length ? (
                <button
                  onClick={handleNext}
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

