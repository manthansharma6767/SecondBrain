// import { Share } from "node:stream/iter";
import { ShareIcon } from "../icons/ShareIcon";

interface cardProps {
    title: string,
    link: string,
    type: "X" | "youtube"
}



export function Card(props: cardProps) {
    const youtubeVideoId = props.type === "youtube"
        ? props.link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/)?.[1]
        : null
    const tweetId = props.type === "X"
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
            {props.type === "youtube" && youtubeVideoId && <a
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
                props.type === "X" && tweetId &&
                <iframe
                    src={`https://platform.twitter.com/embed/Tweet.html?id=${tweetId}`}
                    title={`Tweet ${tweetId}`}
                    className="w-full h-90 rounded-md border-0"
                />
            }
        </div>
    </div>
}
