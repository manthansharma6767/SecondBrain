import { useState, type ReactElement } from "react"
import type { ContentItem } from "../api"
import { AudioIcon } from "../icons/AudioIcon"
import { CheckIcon } from "../icons/CheckIcon"
import { DocumentIcon } from "../icons/DocumentIcon"
import { ExternalLinkIcon } from "../icons/ExternalLinkIcon"
import { ImageIcon } from "../icons/ImageIcon"
import { ShareIcon } from "../icons/ShareIcon"
import { TrashIcon } from "../icons/TrashIcon"
import { TwitterIcon } from "../icons/TwitterIcon"
import { VideoIcon } from "../icons/VideoIcon"
import { YoutubeIcon } from "../icons/YoutubeIcon"
import {
    formatAddedDate,
    getTweetId,
    getYouTubeId,
    isTweetLink,
    isYouTubeLink,
} from "../lib/content"

interface CardProps {
    item: ContentItem
    onDelete?: (id: string) => void
    deleting?: boolean
}

export function Card({ item, onDelete, deleting = false }: CardProps) {
    const [copied, setCopied] = useState(false)
    const [copyError, setCopyError] = useState("")

    const description = item.description?.trim() ?? ""
    const tags = item.tags ?? []
    const addedDate = formatAddedDate(item.createdAt)

    const isTweet = isTweetLink(item.link)
    const isYouTube = isYouTubeLink(item.link)
    const youtubeVideoId = isYouTube ? getYouTubeId(item.link) : null
    const tweetId = isTweet ? getTweetId(item.link) : null

    let typeIcon: ReactElement
    if (isTweet) {
        typeIcon = <TwitterIcon className="size-4" />
    } else if (isYouTube) {
        typeIcon = <YoutubeIcon className="size-4" />
    } else if (item.type === "video") {
        typeIcon = <VideoIcon className="size-4" />
    } else if (item.type === "image") {
        typeIcon = <ImageIcon className="size-4" />
    } else if (item.type === "audio") {
        typeIcon = <AudioIcon className="size-4" />
    } else {
        typeIcon = <DocumentIcon className="size-4" />
    }

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(item.link)
            setCopied(true)
            setCopyError("")
            window.setTimeout(() => setCopied(false), 2000)
        } catch {
            setCopyError("Unable to copy link")
        }
    }

    return (
        <article className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="shrink-0 text-slate-500">{typeIcon}</span>
                    <h3 className="min-w-0 text-[13px] font-medium leading-snug text-slate-800">
                        <a
                            href={item.link}
                            target="_blank"
                            rel="noreferrer"
                            className="line-clamp-2 hover:underline"
                            title={item.title}
                        >
                            {item.title}
                        </a>
                    </h3>
                </div>
                <div className="-mr-1 -mt-1 flex shrink-0 items-center gap-0.5">
                    <button
                        type="button"
                        onClick={handleCopyLink}
                        aria-label={copied ? "Link copied" : `Copy link for ${item.title}`}
                        title={copied ? "Link copied!" : "Copy link"}
                        className={`rounded-md p-1 transition-colors ${copied
                            ? "text-emerald-600"
                            : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            }`}
                    >
                        {copied ? <CheckIcon className="size-3.5" /> : <ShareIcon className="size-3.5" />}
                    </button>
                    {onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(item._id)}
                            disabled={deleting}
                            aria-label={`Delete ${item.title}`}
                            title="Delete note"
                            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <TrashIcon className="size-3.5" />
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-3 flex-1">
                {description && (
                    <p className="whitespace-pre-line break-words text-[13px] leading-6 text-slate-600">
                        {description}
                    </p>
                )}

                {isYouTube && youtubeVideoId && (
                    <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Watch ${item.title} on YouTube`}
                        className={`relative block aspect-video w-full overflow-hidden rounded-lg bg-black ${description ? "mt-3" : ""}`}
                    >
                        <img
                            src={`https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center">
                            <span className="flex size-11 items-center justify-center rounded-full bg-red-600 pl-0.5 text-lg text-white shadow-lg">
                                ▶
                            </span>
                        </span>
                    </a>
                )}

                {isTweet && tweetId && !description && (
                    <iframe
                        src={`https://platform.twitter.com/embed/Tweet.html?id=${tweetId}`}
                        title={`Tweet ${tweetId}`}
                        loading="lazy"
                        className="mt-3 h-80 w-full rounded-lg border border-slate-100"
                    />
                )}

                {item.type === "image" && !isTweet && !isYouTube && (
                    <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className={`block overflow-hidden rounded-lg bg-slate-100 ${description ? "mt-3" : ""}`}
                    >
                        <img
                            src={item.link}
                            alt={item.title}
                            loading="lazy"
                            className="max-h-60 w-full object-cover"
                        />
                    </a>
                )}

                {item.type === "audio" && !isTweet && (
                    <audio controls src={item.link} className={`w-full ${description ? "mt-3" : ""}`} />
                )}

                {item.type === "video" && !isYouTube && !isTweet && (
                    <video
                        controls
                        src={item.link}
                        className={`w-full rounded-lg bg-black ${description ? "mt-3" : ""}`}
                    />
                )}

                {item.type === "article" && !isTweet && !isYouTube && !description && (
                    <a
                        href={item.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                    >
                        Open link
                        <ExternalLinkIcon className="size-3.5" />
                    </a>
                )}
            </div>

            {copyError && <p className="mt-2 text-xs text-red-500">{copyError}</p>}

            {tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                    {tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-600"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            )}

            {addedDate && (
                <p className="mt-3 text-[11px] text-slate-400">Added on {addedDate}</p>
            )}
        </article>
    )
}
