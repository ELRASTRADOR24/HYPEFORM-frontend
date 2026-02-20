"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Search, User as UserIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { useUser } from "@/context/user-context"
import { Header } from "@/components/header"

interface UserResult {
    _id: string
    name: string
    email: string
    profileImage?: string
}

export default function UserSearchPage() {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<UserResult[]>([])
    const [loading, setLoading] = useState(false)
    const router = useRouter()
    const { user } = useUser()

    // Assuming we have a backend URL
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!query.trim()) return

        setLoading(true)
        try {
            const res = await fetch(`${API_URL}/auth/search?q=${encodeURIComponent(query)}`)
            if (res.ok) {
                const data = await res.json()
                // Filter out self
                const filtered = data.filter((u: any) => u._id !== user?.id)
                setResults(filtered)
            }
        } catch (err) {
            console.error("Search error:", err)
        } finally {
            setLoading(false)
        }
    }

    const startChat = (targetId: string) => {
        router.push(`/chat/${targetId}`)
    }

    return (
        <div className="min-h-screen bg-black text-white">
            <Header />
            <main className="container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-8">Recherche d'utilisateurs</h1>

                <form onSubmit={handleSearch} className="flex gap-4 mb-8">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <Input
                            type="text"
                            placeholder="Rechercher par nom..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="pl-10 bg-zinc-900 border-zinc-800 text-white"
                        />
                    </div>
                    <Button type="submit" disabled={loading}>
                        {loading ? "Recherche..." : "Rechercher"}
                    </Button>
                </form>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {results.map((result) => (
                        <Card key={result._id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer" onClick={() => startChat(result._id)}>
                            <CardContent className="flex items-center gap-4 p-4">
                                <Avatar>
                                    <AvatarImage src={result.profileImage} />
                                    <AvatarFallback><UserIcon /></AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-semibold text-white">{result.name}</h3>
                                    <p className="text-sm text-gray-400 truncate">{result.email}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {results.length === 0 && query && !loading && (
                    <p className="text-center text-gray-500 mt-8">Aucun utilisateur trouvé.</p>
                )}
            </main>
        </div>
    )
}
