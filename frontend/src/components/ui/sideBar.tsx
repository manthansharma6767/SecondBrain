import type { ReactElement } from "react"
import { BrainIcon } from "../../icons/BrainIcon"
import { DocumentIcon } from "../../icons/DocumentIcon"
import { LinkIcon } from "../../icons/LinkIcon"
import { LogoutIcon } from "../../icons/LogoutIcon"
import { TagIcon } from "../../icons/TagIcon"
import { TwitterIcon } from "../../icons/TwitterIcon"
import { YoutubeIcon } from "../../icons/YoutubeIcon"
import type { ContentFilter } from "../../lib/content"
import { SideBarItem } from "./sideBarItem"

interface SideBarProps {
    activeFilter: ContentFilter
    mobileOpen: boolean
    onCloseMobile: () => void
    onSelectFilter: (filter: ContentFilter) => void
    username: string
    deleting: boolean
    onDeleteAll: () => void
    onSignOut: () => void
}

const NAV_ITEMS: { filter: Exclude<ContentFilter, "all">; label: string; icon: ReactElement }[] = [
    { filter: "tweets", label: "Tweets", icon: <TwitterIcon className="size-5" /> },
    { filter: "videos", label: "Videos", icon: <YoutubeIcon className="size-5" /> },
    { filter: "documents", label: "Documents", icon: <DocumentIcon className="size-5" /> },
    { filter: "links", label: "Links", icon: <LinkIcon className="size-5" /> },
    { filter: "tags", label: "Tags", icon: <TagIcon className="size-5" /> },
]

export function SideBar({
    activeFilter,
    mobileOpen,
    onCloseMobile,
    onSelectFilter,
    username,
    deleting,
    onDeleteAll,
    onSignOut,
}: SideBarProps) {
    return <>
        {mobileOpen && (
            <div
                className="fixed inset-0 z-30 bg-slate-900/40 md:hidden"
                role="presentation"
                onClick={onCloseMobile}
            />
        )}
        <aside className={`fixed inset-y-0 left-0 z-40 flex w-52 flex-col border-r border-slate-200 bg-white transition-transform duration-200 md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
            <button
                type="button"
                onClick={() => {
                    onSelectFilter("all")
                    onCloseMobile()
                }}
                className="flex items-center gap-2.5 px-5 pb-7 pt-7 text-left"
            >
                <span className="flex size-9 items-center justify-center text-indigo-600">
                    <BrainIcon />
                </span>
                <span className="text-xl font-semibold tracking-tight text-slate-900">Second Brain</span>
            </button>

            <nav aria-label="Content categories" className="flex-1 space-y-1 overflow-y-auto px-3">
                {NAV_ITEMS.map((item) => (
                    <SideBarItem
                        key={item.filter}
                        text={item.label}
                        icon={item.icon}
                        active={activeFilter === item.filter}
                        onClick={() => onSelectFilter(item.filter)}
                    />
                ))}
            </nav>

            <div className="border-t border-slate-100 p-4">
                {username && (
                    <div className="mb-3 flex items-center gap-3 px-2">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                            {username.charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate text-sm font-medium text-slate-700">{username}</span>
                    </div>
                )}
                <button
                    type="button"
                    onClick={onSignOut}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                    <LogoutIcon />
                    Sign out
                </button>
                <button
                    type="button"
                    onClick={onDeleteAll}
                    disabled={deleting}
                    className="mt-1 w-full rounded-lg px-2 py-2 text-left text-xs font-medium text-red-500 transition-colors hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {deleting ? "Deleting..." : "Delete all content"}
                </button>
            </div>
        </aside>
    </>
}
