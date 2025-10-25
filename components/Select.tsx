import React from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  id: string;
  options: readonly string[];
  displayOptions?: readonly string[];
}

export const Select: React.FC<SelectProps> = ({ label, id, options, displayOptions, ...props }) => {
  return (
    <div>
      <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-900">{label}</label>
      <select
        id={id}
        {...props}
        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-maroon-500 focus:border-maroon-500 block w-full p-2.5"
      >
        <option value="">اختر...</option>
        {options.map((option, index) => (
          <option key={option} value={option}>{displayOptions?.[index] ?? option}</option>
        ))}
      </select>
    </div>
  );
};