import { useEffect, useState, type FormEvent } from "react"
import type { ContentType } from "../../api"
import { CrossIcon } from "../../icons/CrossIcon"
import { detectContentType, parseTagsInput } from "../../lib/content"
import { Button } from "./Button"
import { Input } from "./Input"

export interface CreateContentInput {
    title: string
    link: string
    type: ContentType
    description?: string
    tags?: string[]
}

interface CreateContentModalProps {
    open: boolean
    onClose: () => void
    onSubmit: (input: CreateContentInput) => Promise<void>
}

const TYPE_OPTIONS: { value: ContentType; label: string }[] = [
    { value: "article", label: "Note / Article / Link" },
    { value: "video", label: "Video" },
    { value: "image", label: "Image" },
    { value: "audio", label: "Audio" },
]

const MAX_TAGS = 10
const selectClassName = "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
const labelClassName = "mb-1.5 block text-sm font-medium text-slate-700"

export function CreateContentModal({ open, onClose, onSubmit }: CreateContentModalProps) {
    const [title, setTitle] = useState("")
    const [link, setLink] = useState("")
    const [type, setType] = useState<ContentType>("article")
    const [typeTouched, setTypeTouched] = useState(false)
    const [description, setDescription] = useState("")
    const [tagsInput, setTagsInput] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (!open) {
            return
        }

        setTitle("")
        setLink("")
        setType("article")
        setTypeTouched(false)
        setDescription("")
        setTagsInput("")
        setError("")
        setSubmitting(false)
    }, [open])

    useEffect(() => {
        if (!open) {
            return
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose()
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [open, onClose])

    if (!open) {
        return null
    }

    const handleLinkChange = (value: string) => {
        setLink(value)
        if (!typeTouched) {
            setType(detectContentType(value))
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")

        const trimmedTitle = title.trim()
        const trimmedLink = link.trim()

        if (!trimmedTitle) {
            setError("Title is required.")
            return
        }

        try {
            const parsed = new URL(trimmedLink)
            if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
                setError("Link must start with http:// or https://.")
                return
            }
        } catch {
            setError("Enter a valid link starting with http:// or https://.")
            return
        }

        const tags = parseTagsInput(tagsInput)
        if (tags.length > MAX_TAGS) {
            setError(`You can add up to ${MAX_TAGS} tags.`)
            return
        }

        const invalidTag = tags.find((tag) => tag.length < 2 || tag.length > 30)
        if (invalidTag) {
            setError(`Tag "#${invalidTag}" must be between 2 and 30 characters.`)
            return
        }

        setSubmitting(true)

        try {
            const trimmedDescription = description.trim()
            await onSubmit({
                title: trimmedTitle,
                link: trimmedLink,
                type,
                ...(trimmedDescription ? { description: trimmedDescription } : {}),
                ...(tags.length > 0 ? { tags } : {}),
            })
            onClose()
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to add content")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50"
            role="presentation"
        >
            <div
                className="flex min-h-full items-center justify-center p-4"
                onMouseDown={(event) => {
                    if (event.target === event.currentTarget) {
                        onClose()
                    }
                }}
            >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-content-title"
                className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            >
                <button
                    type="button"
                    aria-label="Close"
                    onClick={onClose}
                    className="absolute right-5 top-5 rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                    <CrossIcon />
                </button>

                <h2 id="create-content-title" className="pr-8 text-xl font-semibold text-slate-900">
                    Add Content
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                    Save a tweet, video, document, or link to your Second Brain.
                </p>

                <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
                    <div>
                        <label htmlFor="content-title" className={labelClassName}>Title</label>
                        <Input
                            id="content-title"
                            placeholder="e.g. How to Build a Second Brain"
                            ariaLabel="Title"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            maxLength={120}
                            autoFocus
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="content-link" className={labelClassName}>Link</label>
                        <Input
                            id="content-link"
                            type="url"
                            placeholder="https://..."
                            ariaLabel="Link"
                            value={link}
                            onChange={(event) => handleLinkChange(event.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="content-type" className={labelClassName}>Type</label>
                        <select
                            id="content-type"
                            value={type}
                            onChange={(event) => {
                                setType(event.target.value as ContentType)
                                setTypeTouched(true)
                            }}
                            className={selectClassName}
                        >
                            {TYPE_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <p className="mt-1 text-xs text-slate-400">
                            YouTube links become videos; image and audio links are detected automatically.
                        </p>
                    </div>

                    <div>
                        <label htmlFor="content-description" className={labelClassName}>
                            Notes <span className="font-normal text-slate-400">(optional)</span>
                        </label>
                        <textarea
                            id="content-description"
                            rows={3}
                            maxLength={1000}
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Paste a quote, summary, or your own thoughts..."
                            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    <div>
                        <label htmlFor="content-tags" className={labelClassName}>
                            Tags <span className="font-normal text-slate-400">(optional)</span>
                        </label>
                        <Input
                            id="content-tags"
                            placeholder="productivity, ideas"
                            ariaLabel="Tags"
                            value={tagsInput}
                            onChange={(event) => setTagsInput(event.target.value)}
                        />
                        <p className="mt-1 text-xs text-slate-400">
                            Separate tags with commas (2–30 characters each, up to {MAX_TAGS}).
                        </p>
                    </div>

                    {error && (
                        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <Button variant="ghost" size="md" text="Cancel" onClick={onClose} disabled={submitting} />
                        <Button variant="primary" size="md" text="Add Content" type="submit" loading={submitting} />
                    </div>
                </form>
            </div>
            </div>
        </div>
    )
}
