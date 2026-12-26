import type { ReactElement } from "react"

interface SideBarProps {
    text: string,
    icon: ReactElement
}

export function SideBarItem (props : SideBarProps) {
    return <div className="flex items-center ">
        <div className = "p-2">{props.icon}</div>
        <div className = "p-2">{props.text}</div>
    </div>
}