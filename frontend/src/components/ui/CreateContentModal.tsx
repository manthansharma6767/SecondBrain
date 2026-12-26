import { CrossIcon } from "../../icons/CrossIcon"
import { useState } from "react"
import { Button } from "./Button"
import { Input } from "./Input"

interface CreateContentModalProps {
    open: boolean
    onClose: () => void
    onSubmit: (title: string, link: string) => Promise<void>
}

export function CreateContentModal({ open, onClose, onSubmit }: CreateContentModalProps) {
    const [title, setTitle] = useState("")
    const [link, setLink] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)

    if (!open) {
        return null
    }

    const close = () => {
        setTitle("")
        setLink("")
        setError("")
        onClose()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    close()
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-content-title"
                className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <h2 id="create-content-title" className="text-lg font-semibold text-slate-900">
                        Add content
                    </h2>
                    <button
                        type="button"
                        aria-label="Close"
                        onClick={close}
                        className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <CrossIcon />
                    </button>
                </div>
                <form
                    className="mt-6"
                    onSubmit={(event) => {
                        event.preventDefault()
                        setSubmitting(true)
                        setError("")
                        onSubmit(title, link)
                            .then(close)
                            .catch((reason: unknown) => {
                                setError(reason instanceof Error ? reason.message : "Unable to add content")
                            })
                            .finally(() => setSubmitting(false))
                    }}
                >
                    <div className="space-y-4">
                        <Input
                            placeholder="Title"
                            ariaLabel="Title"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            required
                        />
                        <Input
                            placeholder="Link"
                            ariaLabel="Link"
                            type="url"
                            value={link}
                            onChange={(event) => setLink(event.target.value)}
                            required
                        />
                    </div>
                    {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
                    <div className="mt-6 flex justify-center">
                        <Button variant="primary" size="md" text="Submit" type="submit" loading={submitting} />
                    </div>
                </form>
            </div>
        </div>
    )
}