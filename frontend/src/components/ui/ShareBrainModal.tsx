import { useEffect, useState } from "react"
import { CheckIcon } from "../../icons/CheckIcon"
import { CopyIcon } from "../../icons/CopyIcon"
import { CrossIcon } from "../../icons/CrossIcon"
import { ShareIcon } from "../../icons/ShareIcon"

interface ShareBrainModalProps {
    open: boolean
    onClose: () => void
    itemCount: number
    shareUrl: string
    onShare: () => Promise<void>
}

export function ShareBrainModal({ open, onClose, itemCount, shareUrl, onShare }: ShareBrainModalProps) {
    if (!open) {
        return null
    }

    return (
        <ShareBrainDialog
            onClose={onClose}
            itemCount={itemCount}
            shareUrl={shareUrl}
            onShare={onShare}
        />
    )
}

function ShareBrainDialog({ onClose, itemCount, shareUrl, onShare }: Omit<ShareBrainModalProps, "open">) {
    const [sharing, setSharing] = useState(false)
    const [error, setError] = useState("")
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [onClose])

    const handleShare = async () => {
        setSharing(true)
        setError("")

        try {
            await onShare()
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to create share link")
        } finally {
            setSharing(false)
        }
    }

    const handleCopy = async () => {
        if (!shareUrl) {
            return
        }

        try {
            await navigator.clipboard.writeText(shareUrl)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2000)
        } catch {
            setError("Unable to copy automatically. Select and copy the link instead.")
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose()
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="share-brain-title"
                className="relative w-full max-w-lg rounded-2xl bg-white p-8 shadow-2xl"
            >
                <button
                    type="button"
                    aria-label="Close"
                    onClick={onClose}
                    className="absolute right-5 top-5 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                    <CrossIcon />
                </button>

                <h2 id="share-brain-title" className="pr-8 text-xl font-semibold text-slate-900">
                    Share Your Second Brain
                </h2>
                <p className="mt-4 text-sm leading-6 text-slate-600">
                    Share your entire collection of notes, documents, tweets, and videos with others.
                    They&apos;ll be able to import your content into their own Second Brain.
                </p>

                {shareUrl ? (
                    <div className="mt-6 space-y-3">
                        <div className="flex items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3">
                            <input
                                readOnly
                                aria-label="Share link"
                                value={shareUrl}
                                onFocus={(event) => event.target.select()}
                                className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleCopy}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                        >
                            {copied ? <CheckIcon /> : <CopyIcon />}
                            {copied ? "Copied!" : "Copy link"}
                        </button>
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={handleShare}
                        disabled={sharing}
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <ShareIcon />
                        {sharing ? "Creating link..." : "Share Brain"}
                    </button>
                )}

                {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

                <p className="mt-6 text-center text-xs text-slate-500">
                    {itemCount} {itemCount === 1 ? "item" : "items"} will be shared
                </p>
            </div>
        </div>
    )
}
