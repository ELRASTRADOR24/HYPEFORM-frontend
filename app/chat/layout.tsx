"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Search, Plus, User as UserIcon, LogOut, MessageSquare, Image as ImageIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUser } from "@/context/user-context"

export default function ChatLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useUser()
    const router = useRouter()
    const pathname = usePathname()
    const [friends, setFriends] = useState<any[]>([])
    const [query, setQuery] = useState("")
    const [searchResults, setSearchResults] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

    useEffect(() => {
        if (user) {
            fetchFriends()
        }
    }, [user])

    const fetchFriends = async () => {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const res = await fetch(`${API_URL}/auth/friends`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setFriends(data)
            }
        } catch (e) {
            console.warn("⚠️ Chat Layout: Friends list unavailable (Backend unreachable).");
            setFriends([]);
        }
    }

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!query.trim()) return
        setLoading(true)
        try {
            const res = await fetch(`${API_URL}/auth/search?q=${encodeURIComponent(query)}`)
            if (res.ok) {
                const data = await res.json()
                // Filter out self and existing friends (optional, but good UX to show status)
                setSearchResults(data)
            }
        } catch (e) { }
        setLoading(false)
    }

    const addFriend = async (friendId: string) => {
        const token = localStorage.getItem('token')
        if (!token) return
        try {
            const res = await fetch(`${API_URL}/auth/friends/${friendId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            if (res.ok) {
                fetchFriends()
                setQuery("") // Clear search
                setSearchResults([])
            }
        } catch (e) { }
    }

    return (
        <div className="flex h-[calc(100vh-80px)] bg-background text-foreground overflow-hidden font-sans pt-4 md:pt-0">
            {/* Sidebar */}
            <div className="w-80 flex flex-col neu-raised rounded-r-3xl z-10 hidden md:flex">
                {/* Sidebar Header */}
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                            <AvatarImage src={user?.profileImage} />
                            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                            <h2 className="font-bold text-sm">{user?.name}</h2>
                            <p className="text-xs text-green-500 font-medium">En ligne</p>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="px-4 pb-4">
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Rechercher des amis..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            className="pl-9 neu-inset rounded-xl border-none h-10 transition-all focus:ring-2 focus:ring-primary/50"
                        />
                    </form>
                </div>

                {/* Results or Friends List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
                    {query && (
                        <div className="mb-4">
                            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-2 mb-2">Résultats</h3>
                            {loading ? <p className="px-2 text-sm text-muted-foreground">Recherche...</p> :
                                searchResults.length === 0 ? <p className="px-2 text-sm text-muted-foreground">Aucun résultat</p> :
                                    searchResults.map(resUser => {
                                        const isFriend = friends.some(f => f._id === resUser._id);
                                        const isMe = resUser._id === user?.id;
                                        if (isMe) return null;

                                        return (
                                            <div key={resUser._id} className="flex items-center justify-between p-3 rounded-xl hover:neu-flat transition-all group">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarImage src={resUser.profileImage} />
                                                        <AvatarFallback>{resUser.name[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-sm font-medium">{resUser.name}</span>
                                                </div>
                                                {!isFriend && (
                                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-primary shadow-sm hover:neu-raised" onClick={() => addFriend(resUser._id)}>
                                                        <Plus className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        )
                                    })
                            }
                        </div>
                    )}

                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-4 mb-2 mt-2">Discussions</h3>
                    {friends.length === 0 && !query && (
                        <div className="text-center p-8 text-muted-foreground text-sm flex flex-col items-center">
                            <MessageSquare className="h-8 w-8 mb-2 opacity-50" />
                            <p>Ajoutez des amis pour discuter !</p>
                        </div>
                    )}
                    {friends.map(friend => (
                        <Link
                            key={friend._id}
                            href={`/chat/${friend._id}`}
                            className={`flex items-center gap-3 p-3 rounded-xl transition-all mx-2 ${pathname === `/chat/${friend._id}` ? 'neu-inset text-primary border-l-4 border-primary' : 'hover:neu-flat'}`}
                        >
                            <div className="relative">
                                <Avatar className="border-2 border-background">
                                    <AvatarImage src={friend.profileImage} />
                                    <AvatarFallback>{friend.name[0]}</AvatarFallback>
                                </Avatar>
                                <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></span>
                            </div>
                            <div className="overflow-hidden">
                                <h4 className="font-bold text-sm truncate">{friend.name}</h4>
                                <p className="text-xs text-muted-foreground truncate opacity-80">Cliquez pour discuter</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Main Content (Chat or Placeholder) */}
            <div className="flex-1 flex flex-col bg-transparent relative z-0">
                {children}
            </div>
        </div>
    )
}
