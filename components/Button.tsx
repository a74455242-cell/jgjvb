import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', ...props }) => {
  const baseClasses = "w-full text-white font-medium rounded-lg text-sm px-5 py-2.5 text-center focus:outline-none focus:ring-4";
  const variantClasses = {
    primary: "bg-maroon-800 hover:bg-maroon-900 focus:ring-maroon-300",
    secondary: "bg-gray-500 hover:bg-gray-600 focus:ring-gray-300",
    danger: "bg-red-600 hover:bg-red-700 focus:ring-red-300",
  };

  return (
    <button
      {...props}
      className={`${baseClasses} ${variantClasses[variant]}`}
    >
      {children}
    </button>
  );
};