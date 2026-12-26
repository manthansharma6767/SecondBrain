import type { InputHTMLAttributes } from "react"

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "aria-label" | "className"> {
    ariaLabel?: string
    className?: string
}

export function Input({ ariaLabel, className = "", ...props }: InputProps) {
    return (
        <input
            aria-label={ariaLabel}
            {...props}
            className={`w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 ${className}`}
        />
    )
}
