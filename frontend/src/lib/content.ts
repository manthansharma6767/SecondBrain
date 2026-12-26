import type { ContentItem, ContentType } from "../api"

export type ContentFilter = "all" | "tweets" | "videos" | "documents" | "links" | "tags"
export type ContentCategory = Exclude<ContentFilter, "all" | "tags">

const TWEET_REGEX = /(?:x\.com|twitter\.com)\/[^/\s]+\/status\/\d+/i
const YOUTUBE_REGEX = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
const DOCUMENT_REGEX = /(?:docs\.google\.com|drive\.google\.com|notion\.so|notion\.site)/i
const IMAGE_REGEX = /\.(?:png|jpe?g|gif|webp|svg|bmp|avif)(?:[?#].*)?$/i
const AUDIO_REGEX = /\.(?:mp3|wav|ogg|m4a|aac|flac)(?:[?#].*)?$/i

const FILTER_LABELS: Record<ContentFilter, string> = {
    all: "All Notes",
    tweets: "Tweets",
    videos: "Videos",
    documents: "Documents",
    links: "Links",
    tags: "Tags",
}

export function isTweetLink(link: string): boolean {
    return TWEET_REGEX.test(link)
}

export function isYouTubeLink(link: string): boolean {
    return YOUTUBE_REGEX.test(link)
}

export function isDocumentLink(link: string): boolean {
    return DOCUMENT_REGEX.test(link)
}

export function getTweetId(link: string): string | null {
    return link.match(/status\/(\d+)/)?.[1] ?? null
}

export function getYouTubeId(link: string): string | null {
    return link.match(YOUTUBE_REGEX)?.[1] ?? null
}

export function getContentCategory(item: Pick<ContentItem, "type" | "link">): ContentCategory {
    if (isTweetLink(item.link)) {
        return "tweets"
    }
    if (item.type === "video" || isYouTubeLink(item.link)) {
        return "videos"
    }
    if (isDocumentLink(item.link)) {
        return "documents"
    }
    return "links"
}

export function detectContentType(link: string): ContentType {
    const trimmed = link.trim()

    if (isYouTubeLink(trimmed)) {
        return "video"
    }
    if (trimmed.startsWith("data:image/") || IMAGE_REGEX.test(trimmed)) {
        return "image"
    }
    if (trimmed.startsWith("data:audio/") || AUDIO_REGEX.test(trimmed)) {
        return "audio"
    }
    return "article"
}

export function parseTagsInput(value: string): string[] {
    return [
        ...new Set(
            value
                .split(",")
                .map((tag) => tag.trim().replace(/^#+/, "").trim().toLowerCase())
                .filter((tag) => tag.length > 0),
        ),
    ]
}

export function getFilterLabel(filter: ContentFilter): string {
    return FILTER_LABELS[filter]
}

export function filterContent(
    content: ContentItem[],
    filter: ContentFilter,
    activeTag: string | null = null,
): ContentItem[] {
    if (filter === "all") {
        return content
    }

    if (filter === "tags") {
        if (activeTag) {
            return content.filter((item) => item.tags?.includes(activeTag))
        }
        return content.filter((item) => (item.tags?.length ?? 0) > 0)
    }

    return content.filter((item) => getContentCategory(item) === filter)
}

export function collectTags(content: ContentItem[]): { tag: string; count: number }[] {
    const counts = new Map<string, number>()

    for (const item of content) {
        for (const tag of item.tags ?? []) {
            counts.set(tag, (counts.get(tag) ?? 0) + 1)
        }
    }

    return Array.from(counts, ([tag, count]) => ({ tag, count })).sort(
        (a, b) => b.count - a.count || a.tag.localeCompare(b.tag),
    )
}

export function formatAddedDate(value?: string): string | null {
    if (!value) {
        return null
    }

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) {
        return null
    }

    return date.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
    })
}
