const configuredApiUrl = (import.meta.env.VITE_API_URL as string | undefined)
    ?.trim()
    .replace(/\/+$/, "")
const API_URL = configuredApiUrl || "http://localhost:3000"

export type ContentType = "image" | "video" | "article" | "audio"

export interface ContentItem {
    _id: string
    title: string
    link: string
    type: ContentType
    description?: string
    tags?: string[]
    createdAt?: string
    updatedAt?: string
}

interface ApiErrorResponse {
    message?: string
}

export class ApiError extends Error {
    status: number

    constructor(message: string, status: number) {
        super(message)
        this.name = "ApiError"
        this.status = status
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    let response: Response

    try {
        response = await fetch(`${API_URL}${path}`, options)
    } catch {
        throw new ApiError("Unable to reach the server. Please try again.", 0)
    }

    const data = await response.json().catch(() => ({})) as T & ApiErrorResponse

    if (!response.ok) {
        throw new ApiError(data.message ?? "Request failed", response.status)
    }

    return data
}

export async function signUp(username: string, password: string): Promise<void> {
    await request<{ message: string }>("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    })
}

export async function signIn(username: string, password: string): Promise<string> {
    const data = await request<{ token: string }>("/api/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    })

    return data.token
}

export async function getMe(token: string): Promise<string> {
    const data = await request<{ username: string }>("/api/me", {
        headers: { token },
    })

    return data.username
}

export interface ContentInput {
    title: string
    link: string
    type: ContentType
    description?: string
    tags?: string[]
}

export async function getContent(token: string): Promise<ContentItem[]> {
    const data = await request<{ content: ContentItem[] }>("/api/content", {
        headers: { token },
    })

    return data.content
}

export async function addContent(token: string, content: ContentInput): Promise<ContentItem> {
    const data = await request<{ message: string; content: ContentItem }>("/api/content", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            token,
        },
        body: JSON.stringify(content),
    })

    return data.content
}

export async function deleteContentById(token: string, id: string): Promise<void> {
    await request<{ message: string }>(`/api/content/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { token },
    })
}

export async function deleteContent(token: string): Promise<void> {
    await request<{ message: string }>("/api/content", {
        method: "DELETE",
        headers: { token },
    })
}

export async function shareBrain(token: string): Promise<string> {
    const data = await request<{ shareLink: string }>("/api/brain/share", {
        method: "POST",
        headers: { token },
    })

    return data.shareLink
}

export async function getSharedBrain(shareLink: string): Promise<{
    content: ContentItem[]
    username?: string
}> {
    return request<{ content: ContentItem[]; username?: string }>(
        `/api/brain/${encodeURIComponent(shareLink)}`,
    )
}

export async function importSharedBrain(
    token: string,
    shareLink: string,
): Promise<{ message: string; importedCount: number }> {
    return request<{ message: string; importedCount: number }>(
        `/api/brain/${encodeURIComponent(shareLink)}/import`,
        {
            method: "POST",
            headers: { token },
        },
    )
}
