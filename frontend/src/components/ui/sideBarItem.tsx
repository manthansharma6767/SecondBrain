import type { ReactElement } from "react"

interface SideBarItemProps {
    text: string,
    icon: ReactElement,
    active?: boolean,
    onClick?: () => void,
}

export function SideBarItem({ text, icon, active = false, onClick }: SideBarItemProps) {
    return <button
        type="button"
        onClick={onClick}
        aria-current={active ? "page" : undefined}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${active
            ? "bg-indigo-50 text-indigo-600"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
    >
        <span className="flex shrink-0 items-center justify-center">{icon}</span>
        <span>{text}</span>
    </button>
}
