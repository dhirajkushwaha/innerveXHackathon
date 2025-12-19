import React, { useState, useEffect, useRef } from 'react';

interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  manufacturer?: string;
}

interface MedicineAutocompleteProps {
  value?: string;
  onChange: (medicine: Medicine | null) => void;
  placeholder?: string;
  className?: string;
  required?: boolean;
}

/**
 * Medicine autocomplete component with search functionality
 * TODO: Integrate with backend medicine API
 */
export const MedicineAutocomplete: React.FC<MedicineAutocompleteProps> = ({
  value,
  onChange,
  placeholder = 'Search for medicine...',
  className = '',
  required = false,
}) => {
  const [query, setQuery] = useState(value || '');
  const [suggestions, setSuggestions] = useState<Medicine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Mock medicine data - TODO: Replace with API call
  const mockMedicines: Medicine[] = [
    { id: '1', name: 'Paracetamol 500mg', genericName: 'Acetaminophen', manufacturer: 'ABC Pharma' },
    { id: '2', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', manufacturer: 'XYZ Pharma' },
    { id: '3', name: 'Amoxicillin 250mg', genericName: 'Amoxicillin', manufacturer: 'DEF Pharma' },
  ];

  useEffect(() => {
    if (query.length > 2) {
      // TODO: Replace with actual API call
      const filtered = mockMedicines.filter((med) =>
        med.name.toLowerCase().includes(query.toLowerCase()) ||
        med.genericName?.toLowerCase().includes(query.toLowerCase())
      );
      setSuggestions(filtered);
      setIsOpen(true);
    } else {
      setSuggestions([]);
      setIsOpen(false);
    }
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelect = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setQuery(medicine.name);
    setIsOpen(false);
    onChange(medicine);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    if (selectedMedicine) {
      setSelectedMedicine(null);
      onChange(null);
    }
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <input
        type="text"
        value={query}
        onChange={handleInputChange}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        autoComplete="off"
      />
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
          {suggestions.map((medicine) => (
            <div
              key={medicine.id}
              onClick={() => handleSelect(medicine)}
              className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
            >
              <div className="font-medium text-gray-900">{medicine.name}</div>
              {medicine.genericName && (
                <div className="text-sm text-gray-500">{medicine.genericName}</div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

