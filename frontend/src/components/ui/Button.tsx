import type { ReactElement } from "react";

export interface ButtonProps {
    variant: "primary" | "secondary" | "ghost" | "danger";
    size: "sm" | "md" | "lg";
    text: string;
    startIcon?: ReactElement;
    onClick?: () => void;
    type?: "button" | "submit";
    loading?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    ariaLabel?: string;
}

const styleSize = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-3 text-base",
}

const styleVariant = {
    primary: "bg-indigo-600 text-white shadow-sm hover:bg-indigo-700",
    secondary: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100",
    ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
    danger: "bg-red-50 text-red-600 hover:bg-red-100",
}

export const Button = ({
    variant,
    size,
    text,
    startIcon,
    onClick,
    type = "button",
    loading = false,
    disabled = false,
    fullWidth = false,
    ariaLabel,
}: ButtonProps) => {
    const isDisabled = disabled || loading

    return <button
        type={type}
        onClick={onClick}
        disabled={isDisabled}
        aria-label={ariaLabel}
        aria-busy={loading}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${fullWidth ? "w-full" : ""} ${styleVariant[variant]} ${styleSize[size]}`}
    >
        {loading ? (
            <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
        ) : startIcon}
        {text}
    </button>
}
