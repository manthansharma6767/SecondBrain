interface IconProps {
    className?: string
}

export function TagIcon({ className = "size-5" }: IconProps = {}) {
    return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h15m-16.5 7.5h15m-1.8-11.099-2.4 15m-5.4-15-2.4 15" />
    </svg>
}
