import { CrossIcon } from "../../icons/CrossIcon"
import { Button } from "./Button"
import { Input } from "./Input"

interface CreateContentModalProps {
    open: boolean
    onClose: () => void
}

export function CreateContentModal({ open, onClose }: CreateContentModalProps) {
    if (!open) {
        return null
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
                        onClick={onClose}
                        className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    >
                        <CrossIcon />
                    </button>
                </div>
                <form
                    className="mt-6"
                    onSubmit={(event) => {
                        event.preventDefault()
                        onClose()
                    }}
                >
                    <div className="space-y-4">
                        <Input placeholder="Title" ariaLabel="Title" />
                        <Input placeholder="Link" ariaLabel="Link" />
                    </div>
                    <div className="mt-6 flex justify-center">
                        <Button variant="primary" size="md" text="Submit" type="submit" />
                    </div>
                </form>
            </div>
        </div>
    )
}