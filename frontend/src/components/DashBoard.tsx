import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    addContent,
    ApiError,
    deleteContent,
    deleteContentById,
    getContent,
    getMe,
    shareBrain,
    type ContentItem,
} from "../api";
import { Card } from "../cards/Card";
import { BrainIcon } from "../icons/BrainIcon";
import { MenuIcon } from "../icons/MenuIcon";
import { PlusIcon } from "../icons/PlusIcon";
import { ShareIcon } from "../icons/ShareIcon";
import {
    collectTags,
    filterContent,
    getFilterLabel,
    type ContentFilter,
} from "../lib/content";
import { Button } from "./ui/Button";
import { CreateContentModal, type CreateContentInput } from "./ui/CreateContentModal";
import { ShareBrainModal } from "./ui/ShareBrainModal";
import { SideBar } from "./ui/sideBar";

function isUnauthorized(reason: unknown): boolean {
    return reason instanceof ApiError && reason.status === 401
}

export function DashBoard() {
    const navigate = useNavigate()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isShareModalOpen, setIsShareModalOpen] = useState(false)
    const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
    const [content, setContent] = useState<ContentItem[]>([])
    const [username, setUsername] = useState("")
    const [activeFilter, setActiveFilter] = useState<ContentFilter>("all")
    const [activeTag, setActiveTag] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [deleting, setDeleting] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [error, setError] = useState("")
    const [shareUrl, setShareUrl] = useState("")

    useEffect(() => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        getContent(token)
            .then(setContent)
            .catch((reason: unknown) => {
                if (isUnauthorized(reason)) {
                    localStorage.removeItem("token")
                    navigate("/signin", { replace: true })
                    return
                }
                setError(reason instanceof Error ? reason.message : "Unable to load content")
            })
            .finally(() => setLoading(false))

        getMe(token)
            .then(setUsername)
            .catch(() => undefined)
    }, [navigate])

    const handleAddContent = async (input: CreateContentInput) => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        try {
            const created = await addContent(token, input)
            setContent((previous) => [created, ...previous])
            setError("")
        } catch (reason) {
            if (isUnauthorized(reason)) {
                localStorage.removeItem("token")
                navigate("/signin", { replace: true })
                throw new Error("Your session expired. Please sign in again.", { cause: reason })
            }
            throw reason
        }
    }

    const handleDeleteItem = async (id: string) => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        setDeletingId(id)
        setError("")
        try {
            await deleteContentById(token, id)
            setContent((previous) => previous.filter((item) => item._id !== id))
        } catch (reason) {
            if (isUnauthorized(reason)) {
                localStorage.removeItem("token")
                navigate("/signin", { replace: true })
                return
            }
            setError(reason instanceof Error ? reason.message : "Unable to delete content")
        } finally {
            setDeletingId(null)
        }
    }

    const handleDeleteContent = async () => {
        if (!window.confirm("Delete all content from your Second Brain? This cannot be undone.")) {
            return
        }

        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        setDeleting(true)
        try {
            await deleteContent(token)
            setContent([])
            setActiveTag(null)
            setError("")
        } catch (reason) {
            if (isUnauthorized(reason)) {
                localStorage.removeItem("token")
                navigate("/signin", { replace: true })
                return
            }
            setError(reason instanceof Error ? reason.message : "Unable to delete content")
        } finally {
            setDeleting(false)
        }
    }

    const handleShare = async () => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        try {
            const shareLink = await shareBrain(token)
            setShareUrl(`${window.location.origin}/brain/${shareLink}`)
        } catch (reason) {
            if (isUnauthorized(reason)) {
                localStorage.removeItem("token")
                navigate("/signin", { replace: true })
                return
            }
            throw reason
        }
    }

    const handleSignOut = () => {
        localStorage.removeItem("token")
        navigate("/signin")
    }

    const closeShareModal = useCallback(() => setIsShareModalOpen(false), [])
    const closeCreateModal = useCallback(() => setIsCreateModalOpen(false), [])

    const handleSelectFilter = (filter: ContentFilter) => {
        setActiveFilter(filter)
        setActiveTag(null)
        setIsMobileNavOpen(false)
    }

    const visibleContent = filterContent(content, activeFilter, activeTag)
    const tags = collectTags(content)
    const filterLabel = getFilterLabel(activeFilter)

    const emptyTitle = activeFilter === "all"
        ? "Your Second Brain is empty"
        : activeFilter === "tags"
            ? (tags.length === 0 ? "No tags yet" : activeTag ? `No notes tagged #${activeTag}` : "No tagged notes yet")
            : `No ${filterLabel.toLowerCase()} yet`

    const emptyDescription = activeFilter === "all"
        ? "Add your first note, tweet, video, or document to start building your collection."
        : activeFilter === "tags"
            ? (tags.length === 0
                ? "Add tags when you create content to organize your notes by topic."
                : "Try another tag or add tags to more notes.")
            : "Add content in this category to see it here."

    return <>
        <SideBar
            activeFilter={activeFilter}
            mobileOpen={isMobileNavOpen}
            onCloseMobile={() => setIsMobileNavOpen(false)}
            onSelectFilter={handleSelectFilter}
            username={username}
            deleting={deleting}
            onDeleteAll={handleDeleteContent}
            onSignOut={handleSignOut}
        />
        <div className="min-h-screen bg-slate-50 md:ml-52">
            <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
                <div className="mb-6 flex items-center gap-3 md:hidden">
                    <button
                        type="button"
                        aria-label="Open navigation"
                        onClick={() => setIsMobileNavOpen(true)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                    >
                        <MenuIcon />
                    </button>
                    <span className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                        <span className="text-indigo-600"><BrainIcon /></span>
                        Second Brain
                    </span>
                </div>

                <CreateContentModal
                    open={isCreateModalOpen}
                    onClose={closeCreateModal}
                    onSubmit={handleAddContent}
                />
                <ShareBrainModal
                    open={isShareModalOpen}
                    onClose={closeShareModal}
                    itemCount={content.length}
                    shareUrl={shareUrl}
                    onShare={handleShare}
                />

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{filterLabel}</h1>
                    <div className="flex flex-wrap items-center gap-3">
                        <Button variant="secondary" size="md" text="Share Brain" onClick={() => setIsShareModalOpen(true)} startIcon={<ShareIcon />} />
                        <Button variant="primary" size="md" text="Add Content" onClick={() => setIsCreateModalOpen(true)} startIcon={<PlusIcon />} />
                    </div>
                </div>

                {activeFilter === "tags" && tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setActiveTag(null)}
                            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${activeTag === null
                                ? "bg-indigo-600 text-white"
                                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                                }`}
                        >
                            All tags
                        </button>
                        {tags.map(({ tag, count }) => (
                            <button
                                key={tag}
                                type="button"
                                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${activeTag === tag
                                    ? "bg-indigo-600 text-white"
                                    : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                                    }`}
                            >
                                #{tag}
                                <span className="ml-1 opacity-60">{count}</span>
                            </button>
                        ))}
                    </div>
                )}

                {error && (
                    <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                        {[0, 1, 2].map((index) => (
                            <div key={index} className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white p-5">
                                <div className="h-4 w-24 rounded bg-slate-200" />
                                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                                <div className="mt-3 h-16 rounded bg-slate-100" />
                                <div className="mt-4 h-3 w-1/2 rounded bg-slate-200" />
                            </div>
                        ))}
                    </div>
                ) : visibleContent.length === 0 ? (
                    <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <BrainIcon />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold text-slate-900">{emptyTitle}</h2>
                        <p className="mt-1 max-w-sm text-sm text-slate-500">{emptyDescription}</p>
                        <div className="mt-5">
                            <Button variant="primary" size="md" text="Add Content" onClick={() => setIsCreateModalOpen(true)} startIcon={<PlusIcon />} />
                        </div>
                    </div>
                ) : (
                    <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
                        {visibleContent.map((item) => (
                            <Card
                                key={item._id}
                                item={item}
                                onDelete={handleDeleteItem}
                                deleting={deletingId === item._id}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    </>
}
