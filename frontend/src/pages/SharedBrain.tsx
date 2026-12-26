import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { getSharedBrain, type ContentItem } from "../api"
import { Card } from "../cards/Card"

export function SharedBrain() {
    const { shareLink } = useParams()
    const [content, setContent] = useState<ContentItem[]>([])
    const [username, setUsername] = useState("")
    const [error, setError] = useState(shareLink ? "" : "Share link is missing")
    const [loading, setLoading] = useState(Boolean(shareLink))

    useEffect(() => {
        if (!shareLink) {
            return
        }

        getSharedBrain(shareLink)
            .then((data) => {
                setContent(data.content)
                setUsername(data.username ?? "")
            })
            .catch((reason: unknown) => {
                setError(reason instanceof Error ? reason.message : "Unable to load shared brain")
            })
            .finally(() => setLoading(false))
    }, [shareLink])

    return (
        <main className="min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-semibold">
                {username ? `${username}'s brain` : "Shared brain"}
            </h1>
            {loading && <p className="mt-4">Loading shared content...</p>}
            {error && <p className="mt-4 text-red-600">{error}</p>}
            {!loading && !error && content.length === 0 && <p className="mt-4">No content shared.</p>}
            <div className="mt-4 flex flex-wrap gap-4">
                {content.map((item) => (
                    <Card key={item._id} title={item.title} link={item.link} type={item.type} />
                ))}
            </div>
        </main>
    )
}
