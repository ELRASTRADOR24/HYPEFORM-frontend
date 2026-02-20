export default function ChatIndexPage() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500">
            <div className="h-24 w-24 rounded-full bg-zinc-900 flex items-center justify-center mb-6 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-50"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            </div>
            <h2 className="text-2xl font-bold mb-2 text-white">Vos messages</h2>
            <p className="max-w-md">Sélectionnez une discussion à gauche ou recherchez un ami pour commencer à chatter.</p>
        </div>
    )
}
