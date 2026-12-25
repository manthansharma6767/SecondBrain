import type { ReactElement } from "react";

export interface ButtonProps {
    variant: "primary" | "secondary";
    size: "sm" | "md" | "lg";
    text: string;
    startIcon?: ReactElement; // optional means not needed compulsary
    onClick: () => void;
}

const styleSize = "px-4 py-2 rounded-md" // class of tailwindcss for button size

const styleVariant = {
    primary: "bg-purple-600 text-white styleSize font-normal",
    secondary: "bg-purple-300 text-white styleSize font-normal"
}

export const Button = (props: ButtonProps) => {
    return <button className={styleVariant[props.variant] + " " + styleSize}>
        <div className = "flex items-center gap-2">
            {props.startIcon}
            {props.text}
        </div>
    </button>
}
