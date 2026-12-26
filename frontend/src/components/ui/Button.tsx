import type { ReactElement } from "react";

export interface ButtonProps {
    variant: "primary" | "secondary";
    size: "sm" | "md" | "lg";
    text: string;
    startIcon?: ReactElement; // optional means not needed compulsary
    onClick?: () => void;
    type?: "button" | "submit";
    loading?: boolean;
}

const styleSize = {
    sm: "px-3 py-1.5",
    md: "px-4 py-2",
    lg: "px-5 py-3",
}

const styleVariant = {
    primary: "bg-purple-600 text-white hover:bg-purple-700",
    secondary: "bg-purple-300 text-white hover:bg-purple-400"
}

export const Button = (props: ButtonProps) => {
    return <button
        type={props.type ?? "button"}
        onClick={props.onClick}
        className={`${styleVariant[props.variant]} ${styleSize[props.size]} rounded-md font-normal ${props.loading ? "opacity-50" : "opacity-100"
            }`}
        disabled={props.loading}
    >
        <div className="flex items-center gap-2">
            {props.startIcon}
            {props.text}
        </div>
    </button>
}
