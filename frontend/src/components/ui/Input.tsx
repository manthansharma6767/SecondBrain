import type { ChangeEventHandler } from "react"

interface InputProps {
    onChange?: ChangeEventHandler<HTMLInputElement>
    placeholder: string
    ariaLabel?: string
}

export function Input({ onChange, placeholder, ariaLabel }: InputProps) {
    return (
        <input
            aria-label={ariaLabel}
            placeholder={placeholder}
            type="text"
            className="w-full rounded-md border border-slate-300 px-4 py-2 text-white outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-200"
            onChange={onChange}
        />
    )
}