import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { ApiError, getSharedBrain, importSharedBrain, type ContentItem } from "../api"
import { Card } from "../cards/Card"
import { Button } from "../components/ui/Button"
import { BrainIcon } from "../icons/BrainIcon"
import { CheckIcon } from "../icons/CheckIcon"
import { CrossIcon } from "../icons/CrossIcon"
import { PlusIcon } from "../icons/PlusIcon"

const gridClassName = "mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3"

interface SharedBrainLoadState {
    shareLink: string | undefined
    status: "loading" | "success" | "error"
    content: ContentItem[]
    username: string
    error: string
}

export function SharedBrain() {
    const { shareLink } = useParams()
    const navigate = useNavigate()
    const [result, setResult] = useState<SharedBrainLoadState>(() => ({
        shareLink,
        status: shareLink ? "loading" : "error",
        content: [],
        username: "",
        error: shareLink ? "" : "Share link is missing.",
    }))
    const [loggedIn, setLoggedIn] = useState(() => Boolean(localStorage.getItem("token")))
    const [importing, setImporting] = useState(false)
    const [importError, setImportError] = useState("")
    const [importNotice, setImportNotice] = useState("")

    useEffect(() => {
        if (!shareLink) {
            return
        }

        let cancelled = false

        getSharedBrain(shareLink)
            .then((data) => {
                if (cancelled) {
                    return
                }
                setResult({
                    shareLink,
                    status: "success",
                    content: data.content,
                    username: data.username ?? "",
                    error: "",
                })
            })
            .catch((reason: unknown) => {
                if (cancelled) {
                    return
                }
                setResult({
                    shareLink,
                    status: "error",
                    content: [],
                    username: "",
                    error: reason instanceof Error ? reason.message : "Unable to load shared brain",
                })
            })

        return () => {
            cancelled = true
        }
    }, [shareLink])

    const isStale = result.shareLink !== shareLink
    const loading = Boolean(shareLink) && (isStale || result.status === "loading")
    const loadError = !shareLink
        ? "Share link is missing."
        : !isStale && result.status === "error"
            ? result.error
            : ""
    const content = loading || loadError ? [] : result.content
    const username = isStale ? "" : result.username

    const handleImport = async () => {
        if (!shareLink) {
            return
        }

        const token = localStorage.getItem("token")
        if (!token) {
            setLoggedIn(false)
            navigate("/signin")
            return
        }

        setImporting(true)
        setImportError("")
        setImportNotice("")

        try {
            const result = await importSharedBrain(token, shareLink)
            setImportNotice(result.message)
        } catch (reason) {
            if (reason instanceof ApiError && reason.status === 401) {
                localStorage.removeItem("token")
                setLoggedIn(false)
                navigate("/signin", {
                    state: { notice: "Your session expired. Sign in to import this brain." },
                })
                return
            }
            setImportError(reason instanceof Error ? reason.message : "Unable to import shared brain")
        } finally {
            setImporting(false)
        }
    }

    const title = username ? `${username}'s brain` : "Shared brain"
    const itemCountLabel = `${content.length} ${content.length === 1 ? "item" : "items"} shared`

    return (
        <main className="min-h-screen bg-slate-50">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2.5">
                        <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <BrainIcon />
                        </span>
                        <span className="text-lg font-semibold tracking-tight text-slate-900">Second Brain</span>
                    </Link>
                    {loggedIn ? (
                        <Link
                            to="/"
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                            My brain
                        </Link>
                    ) : (
                        <Link
                            to="/signin"
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                            Sign in
                        </Link>
                    )}
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
                <div className="flex flex-wrap items-end justify-between gap-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                            Shared Second Brain
                        </p>
                        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            {title}
                        </h1>
                        {!loading && !loadError && (
                            <p className="mt-2 text-sm text-slate-500">{itemCountLabel}</p>
                        )}
                    </div>

                    {!loading && !loadError && (
                        loggedIn ? (
                            <Button
                                variant="primary"
                                size="md"
                                text="Import to my brain"
                                onClick={handleImport}
                                loading={importing}
                                disabled={content.length === 0}
                                startIcon={<PlusIcon />}
                            />
                        ) : (
                            <Link
                                to="/signin"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                            >
                                <PlusIcon />
                                Sign in to import
                            </Link>
                        )
                    )}
                </div>

                {importNotice && (
                    <div
                        role="status"
                        className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                    >
                        <CheckIcon className="size-4 shrink-0" />
                        <span>{importNotice}.</span>
                        <Link to="/" className="font-medium underline hover:text-emerald-800">
                            Open my brain
                        </Link>
                    </div>
                )}

                {importError && (
                    <p
                        role="alert"
                        className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {importError}
                    </p>
                )}

                {loading ? (
                    <div className={gridClassName}>
                        {[0, 1, 2].map((index) => (
                            <div
                                key={index}
                                className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                            >
                                <div className="h-4 w-24 rounded bg-slate-200" />
                                <div className="mt-4 h-5 w-3/4 rounded bg-slate-200" />
                                <div className="mt-3 h-16 rounded bg-slate-100" />
                                <div className="mt-4 h-3 w-1/2 rounded bg-slate-200" />
                            </div>
                        ))}
                    </div>
                ) : loadError ? (
                    <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                            <CrossIcon />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold text-slate-900">Unable to open this brain</h2>
                        <p className="mt-1 max-w-sm text-sm text-slate-500">{loadError}</p>
                        <Link
                            to="/"
                            className="mt-5 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline"
                        >
                            Go to my Second Brain
                        </Link>
                    </div>
                ) : content.length === 0 ? (
                    <div className="mt-7 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                        <span className="flex size-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                            <BrainIcon />
                        </span>
                        <h2 className="mt-4 text-lg font-semibold text-slate-900">Nothing shared yet</h2>
                        <p className="mt-1 max-w-sm text-sm text-slate-500">
                            This brain doesn&apos;t have any content to show right now.
                        </p>
                    </div>
                ) : (
                    <div className={gridClassName}>
                        {content.map((item) => (
                            <Card key={item._id} item={item} />
                        ))}
                    </div>
                )}
            </div>
        </main>
    )
}
