"use client"

import { useState, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import { Send, Image as ImageIcon, MoreVertical, Trash2, Smile, Paperclip, Loader2, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useUser } from "@/context/user-context"
import { motion, AnimatePresence } from "framer-motion"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface Message {
    _id: string
    sender: string
    content: string
    type?: 'text' | 'image'
    createdAt: string
}

interface ChatUser {
    _id: string
    name: string
    profileImage?: string
}

export default function ChatPage() {
    const { userId: targetUserId } = useParams()
    const { user } = useUser()

    const [messages, setMessages] = useState<Message[]>([])
    const [newMessage, setNewMessage] = useState("")
    const [targetUser, setTargetUser] = useState<ChatUser | null>(null)
    const [isEmojiOpen, setIsEmojiOpen] = useState(false)
    const [isUploading, setIsUploading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const EMOJIS = ["🔥", "👟", "💯", "🚀", "✨", "👀", "🙌", "❤️", "🙏", "⚡", "💎", "📦", "🛒", "🤩", "😎", "🤝"]

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api"

    // Helper to fetch user details if not in list
    const fetchTargetUser = async () => {
        try {
            // In a real app we would have a proper endpoint like GET /users/:id
            // Since we rely on /auth/search hack or friends list, we try to find them in friends first
            const token = localStorage.getItem('token')
            // Just use search by ID if backend supported specific ID search or rely on UI passing state (not possible here directly)
            // Fallback: Just show "User" until we implement GET /api/users/:id
            // Let's implement a quick fetch for name if possible, or just wait for messages to populate name? 
            // Actually, message list often populates sender name. 
        } catch (e) { }
    }

    useEffect(() => {
        if (!user || !targetUserId) return

        const fetchChatData = async () => {
            try {
                const token = localStorage.getItem('token')
                const headers = {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }

                const msgRes = await fetch(`${API_URL}/messages/${targetUserId}`, { headers })
                if (msgRes.ok) {
                    const data = await msgRes.json()
                    setMessages(data)
                    // Try to infer target user info from their messages if any
                    // Finds first message where sender is target
                    const targetMsg = data.find((m: any) => m.sender === targetUserId)
                    // If backend populated sender, great. If not (it returns ID), we can't show name yet without endpoint.
                    // The backend route I saw calculates conversations but the specific chat route returns just messages.
                    // Let's assume for now we can't easily get the name without an extra endpoint, 
                    // BUT the sidebar layout has the name if they are friends. 
                    // So layout handles the "List", this page just handles the "Chat".
                }
            } catch (error) {
                console.error("Failed to fetch chat", error)
            }
        }

        fetchChatData()
        const interval = setInterval(fetchChatData, 3000)
        return () => clearInterval(interval)
    }, [user, targetUserId, API_URL])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages])

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newMessage.trim()) return

        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${API_URL}/messages`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    receiverId: targetUserId,
                    content: newMessage,
                    type: 'text'
                })
            })

            if (res.ok) {
                const sentMsg = await res.json()
                setMessages([...messages, sentMsg])
                setNewMessage("")
            }
        } catch (error) {
            console.error("Failed to send", error)
        }
    }

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        try {
            const token = localStorage.getItem('token')
            const formData = new FormData()
            formData.append('image', file)
            formData.append('receiverId', targetUserId as string)

            const res = await fetch(`${API_URL}/messages/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })

            if (res.ok) {
                const sentMsg = await res.json()
                setMessages(prev => [...prev, sentMsg])
            }
        } catch (error) {
            console.error("Failed to upload image", error)
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ""
        }
    }

    const addEmoji = (emoji: string) => {
        setNewMessage(prev => prev + emoji)
        setIsEmojiOpen(false)
    }

    const deleteFriend = async () => {
        const token = localStorage.getItem('token')
        if (confirm("Supprimer cet ami ?")) {
            await fetch(`${API_URL}/auth/friends/${targetUserId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })
            window.location.href = '/chat'
        }
    }

    return (
        <div className="flex-1 flex flex-col h-full bg-transparent">
            {/* Chat Header */}
            <div className="h-20 flex items-center justify-between px-6 neu-flat rounded-bl-3xl z-20">
                <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 neu-raised">
                        <AvatarFallback className="bg-transparent text-foreground">U</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="font-bold text-foreground">Utilisateur {targetUserId?.toString().slice(-4)}</h3>
                        <p className="text-xs text-muted-foreground">En discussion</p>
                    </div>
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="neu-flat hover:neu-raised rounded-full h-10 w-10">
                            <MoreVertical className="h-5 w-5 text-muted-foreground" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="neu-raised border-none text-foreground">
                        <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer" onClick={deleteFriend}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Supprimer des amis
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {messages.map((msg) => {
                    const isMe = msg.sender === user?.id
                    return (
                        <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
                                <div className={`p-4 shadow-sm border border-border/5 ${isMe
                                    ? 'bg-primary text-white font-medium rounded-2xl rounded-tr-sm'
                                    : 'neu-raised text-foreground font-medium rounded-2xl rounded-tl-sm border-white/40'
                                    }`}>
                                    {msg.type === 'image' ? (
                                        <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-xl overflow-hidden shadow-inner">
                                            <Image
                                                src={msg.content}
                                                alt="sent"
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                    )}
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 mt-1.5 px-1 block">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        </div>
                    )
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Overlay for Uploading */}
            <AnimatePresence>
                {isUploading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-background/40 backdrop-blur-sm flex items-center justify-center"
                    >
                        <div className="neu-raised p-6 rounded-3xl flex flex-col items-center gap-4">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            <p className="font-black text-xs uppercase tracking-widest italic">Uploading drop...</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Input Container */}
            <div className="p-6 bg-transparent relative">
                {/* Emoji Picker Popover */}
                <AnimatePresence>
                    {isEmojiOpen && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute bottom-20 left-0 p-4 neu-raised rounded-[2rem] z-[1000] grid grid-cols-4 gap-3 bg-background/95 backdrop-blur-md border border-white/20 shadow-2xl"
                        >
                            {EMOJIS.map(emoji => (
                                <button
                                    key={emoji}
                                    onClick={() => addEmoji(emoji)}
                                    className="text-2xl hover:scale-125 transition-transform active:scale-90"
                                >
                                    {emoji}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                <form onSubmit={sendMessage} className="flex gap-4 neu-inset p-3 rounded-3xl items-center transition-all bg-background/50 backdrop-blur-sm border border-white/10 group focus-within:border-primary/50">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handlePhotoUpload}
                        className="hidden"
                        accept="image/*"
                    />

                    <div className="flex items-center gap-1.5 px-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className={`rounded-full h-10 w-10 transition-all ${isEmojiOpen ? 'text-primary neu-inset' : 'text-muted-foreground'}`}
                            onClick={() => setIsEmojiOpen(!isEmojiOpen)}
                        >
                            <Smile className="h-5 w-5" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-primary rounded-full h-10 w-10 transition-colors"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <Paperclip className="h-5 w-5" />
                        </Button>
                    </div>

                    <Input
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="bg-transparent border-none text-foreground focus-visible:ring-0 placeholder:text-muted-foreground/40 font-medium h-12"
                    />

                    <Button type="submit" size="icon" className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-11 w-11 shrink-0 shadow-lg shadow-primary/20 transition-all active:scale-90">
                        <Send className="h-5 w-5" />
                    </Button>
                </form>
            </div>
        </div>
    )
}
