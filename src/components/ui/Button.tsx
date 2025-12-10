import type { ButtonHTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

export function Button({ className, variant = 'primary', size = 'md', ...props }: ButtonProps) {
    const variants = {
        primary: "bg-brand-primary hover:bg-blue-600 text-white shadow-lg shadow-blue-900/20",
        secondary: "bg-brand-accent hover:bg-violet-600 text-white shadow-lg shadow-violet-900/20",
        outline: "border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white bg-transparent",
        ghost: "text-slate-400 hover:text-white hover:bg-slate-800/50"
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2",
        lg: "px-6 py-3 text-lg"
    };

    return (
        <button
            className={twMerge(
                "rounded-lg font-medium transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2",
                variants[variant],
                sizes[size],
                className
            )}
            {...props}
        />
    );
}
