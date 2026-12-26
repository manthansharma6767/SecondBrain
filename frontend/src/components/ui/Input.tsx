import type { InputHTMLAttributes } from "react"

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "aria-label" | "className"> {
    ariaLabel?: string
}

export function Input({ ariaLabel, ...props }: InputProps) {
    return (
        <input
            aria-label={ariaLabel}
            {...props}
            className="w-full rounded-md border border-slate-300 px-4 py-2 text-slate-900 outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
        />
    )
}