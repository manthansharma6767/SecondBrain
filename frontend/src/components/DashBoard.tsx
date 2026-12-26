import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    addContent,
    deleteContent,
    getContent,
    shareBrain,
    type ContentItem,
    type ContentType,
} from "../api";
import { Card } from "../cards/Card";
import { PlusIcon } from "../icons/PlusIcon";
import { ShareIcon } from "../icons/ShareIcon";
import { Button } from "./ui/Button";
import { CreateContentModal } from "./ui/CreateContentModal";
import { ShareBrainModal } from "./ui/ShareBrainModal";
import { SideBar } from "./ui/sideBar";

export function DashBoard() {
    const navigate = useNavigate()
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isShareModalOpen, setIsShareModalOpen] = useState(false)
    const [content, setContent] = useState<ContentItem[]>([])
    const [loading, setLoading] = useState(true)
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
                setError(reason instanceof Error ? reason.message : "Unable to load content")
            })
            .finally(() => setLoading(false))
    }, [navigate])

    const handleAddContent = async (title: string, link: string) => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        const type: ContentType = link.includes("youtube.com") || link.includes("youtu.be")
            ? "video"
            : "article"

        await addContent(token, { title, link, type })
        setContent(await getContent(token))
    }

    const handleDeleteContent = async () => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        try {
            await deleteContent(token)
            setContent([])
            setError("")
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : "Unable to delete content")
        }
    }

    const handleShare = async () => {
        const token = localStorage.getItem("token")
        if (!token) {
            navigate("/signin")
            return
        }

        const shareLink = await shareBrain(token)
        setShareUrl(`${window.location.origin}/brain/${shareLink}`)
    }

    const closeShareModal = useCallback(() => setIsShareModalOpen(false), [])

    const handleSignOut = () => {
        localStorage.removeItem("token")
        navigate("/signin")
    }

    return <>
        <SideBar />
        <div className="min-h-screen p-4 ml-69 bg-gray-100">
            <CreateContentModal
                open={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSubmit={handleAddContent}
            />
            <ShareBrainModal
                open={isShareModalOpen}
                onClose={closeShareModal}
                itemCount={content.length}
                shareUrl={shareUrl}
                onShare={handleShare}
            />
            <div className="flex gap-4 justify-end flex-wrap">
                <Button variant="primary" size="md" text="Add content" onClick={() => setIsCreateModalOpen(true)} startIcon={<PlusIcon />} />
                <Button variant="secondary" size="md" text="share brain" onClick={() => setIsShareModalOpen(true)} startIcon={<ShareIcon />} />
                <Button variant="secondary" size="md" text="Delete all" onClick={handleDeleteContent} />
                <Button variant="secondary" size="md" text="Sign out" onClick={handleSignOut} />
            </div>
            {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
            {loading && <p className="mt-4">Loading content...</p>}
            {!loading && content.length === 0 && <p className="mt-4">No content added yet.</p>}
            <div className="flex gap-4 flex-wrap mt-4">
                {content.map((item) => (
                    <Card key={item._id} title={item.title} link={item.link} type={item.type} />
                ))}
            </div>
        </div>
    </>
}