// import { Share } from "node:stream/iter";
import { ShareIcon } from "../icons/ShareIcon";
import type { ContentType } from "../api";

interface cardProps {
    title: string,
    link: string,
    type: ContentType | "X" | "youtube"
}



export function Card(props: cardProps) {
    const isXLink = /(?:x\.com|twitter\.com)\/[^/]+\/status\/\d+/.test(props.link)
    const isYouTubeLink = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/.test(props.link)
    const cardType = isXLink ? "X" : isYouTubeLink ? "youtube" : props.type
    const youtubeVideoId = cardType === "youtube"
        ? props.link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1]
        : null
    const tweetId = cardType === "X"
        ? props.link.match(/status\/(\d+)/)?.[1]
        : null

    return <div className="p-4 bg-white rounded-lg shadow-md border-slate-100 max-w-70">
        <div className="flex items-center justify-between">
            <div className="flex items-center">
                <div className="pr-5 text-gray-500">
                    <ShareIcon />
                </div>
                {props.title}
            </div>
            <div className="flex items-center">
                <div className="pr-5 text-gray-500">
                    <a href={props.link} target="_blank">
                        <ShareIcon />
                    </a>
                </div>
                <div className="pr-5 text-gray-500">
                    <ShareIcon />
                </div>
            </div>
        </div>

        <div className="pt-4">
            {cardType === "youtube" && youtubeVideoId && <a
                href={props.link}
                target="_blank"
                rel="noreferrer"
                aria-label={`Watch ${props.title} on YouTube`}
                className="relative block w-full aspect-video rounded-md overflow-hidden bg-black"
            >
                <img
                    src={`https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`}
                    alt={props.title}
                    className="w-full h-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-xl text-white">
                        ▶
                    </span>
                </span>
            </a>}
            {
                cardType === "X" && tweetId &&
                <iframe
                    src={`https://platform.twitter.com/embed/Tweet.html?id=${tweetId}`}
                    title={`Tweet ${tweetId}`}
                    className="w-full h-90 rounded-md border-0"
                />
            }
            {cardType === "image" &&
                <img src={props.link} alt={props.title} className="w-full rounded-md" />
            }
            {cardType === "audio" &&
                <audio controls src={props.link} className="w-full" />
            }
            {cardType === "video" && !youtubeVideoId &&
                <video controls src={props.link} className="w-full rounded-md" />
            }
            {cardType === "article" && !isXLink &&
                <a href={props.link} target="_blank" rel="noreferrer" className="text-purple-700 underline">
                    Open link
                </a>
            }
        </div>
    </div>
}
