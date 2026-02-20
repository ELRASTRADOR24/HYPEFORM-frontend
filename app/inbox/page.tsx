"use client";

import * as React from "react";
import { Suspense } from 'react';
import { useUser } from "@/context/user-context";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, ArrowLeft, MessageSquare, CheckCheck, Ban, Trash, Trash2, ShieldAlert, ShieldCheck, UserX, Search, UserPlus, X } from "lucide-react";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Smile, Paperclip, ImageIcon as ImageIconLucide } from "lucide-react";
import { useLanguage } from "@/context/language-context";

interface Conversation {
    user: { _id: string; name: string; profileImage: string; email: string };
    lastMessage: { content: string; createdAt: string; read: boolean; sender: string };
}

interface Message {
    _id: string;
    sender: string;
    receiver: string;
    content: string;
    createdAt: string;
    read: boolean;
}

function InboxContent() {
    const { user, token } = useUser();
    const { t } = useLanguage();
    const router = useRouter();
    const searchParams = useSearchParams();

    // State
    const [conversations, setConversations] = React.useState<Conversation[]>([]);
    const [selectedUser, setSelectedUser] = React.useState<{ _id: string; name: string; profileImage: string; email: string } | null>(null);
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [newMessage, setNewMessage] = React.useState("");
    const [loading, setLoading] = React.useState(true);
    const [sending, setSending] = React.useState(false);
    const [isSearching, setIsSearching] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState("");
    const [searchResults, setSearchResults] = React.useState<any[]>([]);
    const [searchingUsers, setSearchingUsers] = React.useState(false);
    const [adminUserDirectory, setAdminUserDirectory] = React.useState<any[]>([]);
    const [loadingDirectory, setLoadingDirectory] = React.useState(false);
    const [isEmojiOpen, setIsEmojiOpen] = React.useState(false);
    const [isUploading, setIsUploading] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const messagesEndRef = React.useRef<HTMLDivElement>(null);

    const EMOJIS = ["🔥", "👟", "💯", "🚀", "✨", "👀", "🙌", "❤️", "🙏", "⚡", "💎", "📦", "🛒", "🤩", "😎", "🤝"];

    // Initial Load & Polling
    const { loading: userLoading } = useUser();

    React.useEffect(() => {
        if (!userLoading && !token) {
            router.push("/login");
            return;
        }

        const fetchConversations = async () => {
            if (!token) return;
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                const res = await fetch(`${apiUrl}/api/messages`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                setConversations(data);

                // Check if we need to open a specific chat via URL param
                const chatWith = searchParams.get("chatWith");
                if (chatWith) {
                    const existingConv = data.find((c: Conversation) => c.user._id === chatWith);
                    if (existingConv) {
                        setSelectedUser(existingConv.user);
                    } else if (!selectedUser) {
                        // If it's a new conversation not in list, we might need to fetch user details separately
                        // For simplicity, we just rely on existing list OR if the user manually navigates
                        // Improvement: Fetch user details if not found in conv list
                    }
                }

                setLoading(false);
            } catch (err) {
                console.error(err);
                setLoading(false);
            }
        };

        fetchConversations();
        const interval = setInterval(fetchConversations, 5000); // Poll every 5s for new chats
        return () => clearInterval(interval);
    }, [token, router, searchParams]);

    // Load Messages when Selected User changes
    React.useEffect(() => {
        if (!selectedUser || !token) return;

        const fetchMessages = async () => {
            if (!token) return;
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                const res = await fetch(`${apiUrl}/api/messages/${selectedUser._id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (!res.ok) throw new Error();
                const data = await res.json();
                setMessages(data);
            } catch (err) {
                if (messages.length === 0) {
                    console.warn("Inbox: Fetching messages failed. Using mock history.");
                    setMessages([
                        { _id: "m1", sender: selectedUser._id, receiver: user?.id || "me", content: `Hey! Thanks for Reaching out to ${selectedUser.name}.`, createdAt: new Date(Date.now() - 86400000).toISOString(), read: true },
                        { _id: "m2", sender: user?.id || "me", receiver: selectedUser._id, content: "Looking for tracking info on my last order.", createdAt: new Date(Date.now() - 43200000).toISOString(), read: true }
                    ]);
                }
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Poll every 3s for active chat
        return () => clearInterval(interval);
    }, [selectedUser, token]);

    // Scroll to bottom
    React.useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !selectedUser || !token) return

        setIsUploading(true)
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const formData = new FormData()
            formData.append('image', file)
            formData.append('receiverId', selectedUser._id)

            const res = await fetch(`${apiUrl}/api/messages/upload`, {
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

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser || !token) return;

        const tempMsg: Message = {
            _id: Date.now().toString(),
            sender: user?.id || "me",
            receiver: selectedUser._id,
            content: newMessage,
            createdAt: new Date().toISOString(),
            read: false
        };
        setMessages([...messages, tempMsg]);
        const currentMsg = newMessage;
        setNewMessage("");

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/messages`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    receiverId: selectedUser._id,
                    content: currentMsg
                })
            });

            if (!res.ok) throw new Error("Failed to send");
        } catch (err) {
            console.warn("Inbox: Send failed, but keeping message in local UI (Offline Mode).");
        } finally {
            setSending(false);
        }
    };

    // Handle Search
    React.useEffect(() => {
        const debounceTimer = setTimeout(async () => {
            if (searchQuery.length === 0) {
                setSearchResults([]);
                setSearchingUsers(false);
                return;
            }

            setSearchingUsers(true);
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                const res = await fetch(`${apiUrl}/api/auth/search?q=${encodeURIComponent(searchQuery)}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                // Filter out self and people already in conversations (optional, but cleaner)
                const filtered = data.filter((u: any) => u._id !== user?.id && u.id !== user?.id);
                setSearchResults(filtered);
            } catch (err) {
                console.error(err);
                setSearchResults([]);
            } finally {
                setSearchingUsers(false);
            }
        }, 300);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, token, user]);

    const handleSelectUser = (u: any) => {
        setSelectedUser({
            _id: u._id || u.id,
            name: u.name,
            profileImage: u.profileImage,
            email: u.email
        });
        setIsSearching(false);
        setSearchQuery("");
        setSearchResults([]);
    };

    // Fetch Admin Directory if needed
    React.useEffect(() => {
        if (isSearching && searchQuery === "" && user?.role === 'admin' && adminUserDirectory.length === 0 && token) {
            const fetchDirectory = async () => {
                setLoadingDirectory(true);
                try {
                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                    const res = await fetch(`${apiUrl}/api/admin/users`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    const data = await res.json();
                    setAdminUserDirectory(data.filter((u: any) => u._id !== user?.id));
                } catch (err) {
                    console.error(err);
                } finally {
                    setLoadingDirectory(false);
                }
            };
            fetchDirectory();
        }
    }, [isSearching, searchQuery, user, token, adminUserDirectory]);

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

    return (
        <div className="container mx-auto px-4 py-8 h-[calc(100vh-80px)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">

                {/* ── Contact List ────────────────────────────────────────── */}
                <div className={`${(selectedUser && isMobile) ? 'hidden' : 'block'} md:col-span-1 neu-raised rounded-[2.5rem] p-6 flex flex-col h-full border-none`}>
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-black italic tracking-tighter uppercase">{t("inbox_title")}</h2>
                        <Button
                            onClick={() => setIsSearching(!isSearching)}
                            size="icon"
                            className={`h-12 w-12 rounded-2xl transition-all ${isSearching ? 'neu-inset text-primary' : 'neu-raised'}`}
                        >
                            {isSearching ? <X className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
                        </Button>
                    </div>

                    {isSearching ? (
                        <div className="flex-1 flex flex-col min-h-0 relative">
                            <div className="relative mb-6 z-20">
                                <Input
                                    autoFocus
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    placeholder={t("search_users")}
                                    className="neu-input h-14 rounded-2xl border-none pl-4 pr-12 font-bold"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>

                            {/* Search Results Dropdown */}
                            <AnimatePresence>
                                {searchQuery.length > 0 && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        className="absolute top-16 left-0 right-0 z-50 neu-raised rounded-3xl overflow-hidden border border-border/50 bg-background/95 backdrop-blur-md max-h-[400px] overflow-y-auto p-2 space-y-1 shadow-2xl"
                                    >
                                        {searchingUsers ? (
                                            <div className="flex justify-center py-10"><Loader2 className="animate-spin opacity-20" /></div>
                                        ) : searchResults.length === 0 ? (
                                            <p className="text-center py-10 text-[10px] font-black uppercase opacity-30 italic">{t("no_users_found")}</p>
                                        ) : (
                                            searchResults.map((u) => (
                                                <button
                                                    key={u._id || u.id}
                                                    onClick={() => handleSelectUser(u)}
                                                    className="w-full p-3 rounded-2xl flex items-center gap-3 hover:neu-inset transition-all group text-left"
                                                >
                                                    <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-muted shrink-0 neu-inset">
                                                        <Image src={u.profileImage || `https://ui-avatars.com/api/?name=${u.name}`} alt={u.name} fill className="object-cover" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-black text-xs truncate uppercase">{u.name}</h4>
                                                        <p className="text-[9px] text-muted-foreground truncate opacity-60 uppercase">{u.email}</p>
                                                    </div>
                                                    <MessageSquare className="w-3.5 h-3.5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                                                </button>
                                            ))
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Directory View (Visible when search is empty) */}
                            {searchQuery.length === 0 && (
                                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                                    {user?.role === 'admin' && (
                                        <div className="space-y-3 pb-8">
                                            <p className="text-[9px] font-black uppercase tracking-[0.2em] opacity-30 ml-2 mb-4">{t("master_directory")}</p>

                                            {loadingDirectory ? (
                                                <div className="flex justify-center py-10"><Loader2 className="animate-spin opacity-20" /></div>
                                            ) : adminUserDirectory.length === 0 ? (
                                                <div className="p-10 text-center border-2 border-dashed border-border/20 rounded-[2rem] opacity-40">
                                                    <ShieldCheck className="w-10 h-10 mx-auto mb-3" />
                                                    <p className="text-[10px] font-black uppercase tracking-widest">{t("admin_access_active")}</p>
                                                    <p className="text-[9px] italic mt-1">{t("directory_sync")}</p>
                                                </div>
                                            ) : (
                                                adminUserDirectory.map((u) => (
                                                    <button
                                                        key={u._id}
                                                        onClick={() => handleSelectUser(u)}
                                                        className="w-full p-4 rounded-2xl flex items-center gap-3 hover:neu-inset transition-all group"
                                                    >
                                                        <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-muted shrink-0 neu-inset">
                                                            <Image src={u.profileImage || `https://ui-avatars.com/api/?name=${u.name}`} alt={u.name} fill className="object-cover" />
                                                        </div>
                                                        <div className="text-left flex-1 min-w-0">
                                                            <h4 className="font-black text-xs truncate uppercase">{u.name}</h4>
                                                            <p className="text-[9px] text-muted-foreground truncate opacity-60 uppercase">{u.email}</p>
                                                        </div>
                                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <MessageSquare className="w-3.5 h-3.5 text-primary" />
                                                        </div>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    )}
                                    {user?.role !== 'admin' && (
                                        <div className="p-10 text-center border-2 border-dashed border-border/20 rounded-[2.5rem] opacity-40">
                                            <MessageSquare className="w-10 h-10 mx-auto mb-3" />
                                            <p className="text-[10px] font-black uppercase tracking-widest">{t("find_new_friends")}</p>
                                            <p className="text-[9px] italic mt-1">{t("type_to_search") || "Start typing to find users..."}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                            {conversations.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 opacity-30 italic">
                                    <MessageSquare className="w-12 h-12 mb-2" />
                                    <p>{t("no_chats_found")}</p>
                                </div>
                            ) : (
                                conversations.map((conv) => (
                                    <button
                                        key={conv.user._id}
                                        onClick={() => setSelectedUser(conv.user)}
                                        className={`w-full p-5 rounded-3xl flex items-center gap-4 transition-all duration-300 ${selectedUser?._id === conv.user._id
                                            ? "neu-inset scale-[0.98]"
                                            : "hover:scale-[1.02]"
                                            }`}
                                    >
                                        <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-muted shrink-0 neu-inset">
                                            <Image src={conv.user.profileImage || `https://ui-avatars.com/api/?name=${conv.user.name}`} alt={conv.user.name} fill className="object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0 text-left">
                                            <div className="flex justify-between items-baseline mb-1">
                                                <h3 className="font-black truncate text-sm">{conv.user.name}</h3>
                                                <span className="text-[9px] font-bold text-muted-foreground whitespace-nowrap uppercase opacity-50">
                                                    {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: false })}
                                                </span>
                                            </div>
                                            <p className={`text-xs truncate italic ${conv.lastMessage.read || conv.lastMessage.sender === user?.id ? "text-muted-foreground opacity-60" : "font-black text-primary"}`}>
                                                {conv.lastMessage.sender === user?.id && t("you_prefix")}{conv.lastMessage.content}
                                            </p>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    )}
                </div>

                {/* ── Chat Window ────────────────────────────────────────── */}
                <div className={`${(!selectedUser && isMobile) ? 'hidden' : 'block'} md:col-span-2 neu-flat rounded-[3rem] p-8 flex flex-col h-full border-none`}>
                    {selectedUser ? (
                        <>
                            {/* Chat Header */}
                            <div className="flex items-center justify-between border-b border-border/10 pb-6 mb-6">
                                <div className="flex items-center gap-4">
                                    <Button variant="ghost" size="icon" className="md:hidden neu-icon-btn h-10 w-10 border-none" onClick={() => setSelectedUser(null)}>
                                        <ArrowLeft className="w-5 h-5" />
                                    </Button>
                                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden bg-muted neu-inset">
                                        <Image src={selectedUser.profileImage || `https://ui-avatars.com/api/?name=${selectedUser.name}`} alt={selectedUser.name} fill className="object-cover" />
                                    </div>
                                    <div>
                                        <h3 className="font-black text-xl tracking-tight">{selectedUser.name}</h3>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-1.5 px-2 py-0.5 neu-inset rounded-full inline-flex">
                                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                            {t("active_chat")}
                                        </p>
                                    </div>
                                </div>
                                {user?.role === 'admin' && (
                                    <div className="flex gap-2">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="neu-icon-btn h-12 w-12 border-none text-destructive hover:scale-110"
                                            onClick={async () => {
                                                if (confirm(`Ban ${selectedUser.name}?`)) {
                                                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                                                    await fetch(`${apiUrl}/api/admin/users/${selectedUser._id}/ban`, {
                                                        method: "PUT",
                                                        headers: { Authorization: `Bearer ${token}` }
                                                    });
                                                    alert("User status updated.");
                                                }
                                            }}
                                        >
                                            <Ban className="w-5 h-5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="neu-icon-btn h-12 w-12 border-none text-primary hover:scale-110"
                                            onClick={async () => {
                                                if (confirm(`Toggle messaging for ${selectedUser.name}?`)) {
                                                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                                                    await fetch(`${apiUrl}/api/admin/users/${selectedUser._id}/toggle-messaging`, {
                                                        method: "PUT",
                                                        headers: { Authorization: `Bearer ${token}` }
                                                    });
                                                    alert("Messaging permission toggled.");
                                                }
                                            }}
                                        >
                                            <UserX className="w-5 h-5" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="neu-icon-btn h-12 w-12 border-none text-destructive hover:scale-110"
                                            onClick={async () => {
                                                if (confirm(`Permanently delete ${selectedUser.name}?`)) {
                                                    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                                                    await fetch(`${apiUrl}/api/admin/users/${selectedUser._id}`, {
                                                        method: "DELETE",
                                                        headers: { Authorization: `Bearer ${token}` }
                                                    });
                                                    alert("User deleted.");
                                                    setSelectedUser(null);
                                                }
                                            }}
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </Button>
                                    </div>
                                )}
                            </div>

                            <div className="flex-1 overflow-y-auto space-y-6 pr-2 mb-6 scrollbar-hide">
                                {messages.map((msg) => {
                                    const isMe = msg.sender === user?.id;
                                    const isImg = (msg as any).type === 'image' || msg.content.startsWith('http'); // Fallback for old images
                                    return (
                                        <div key={msg._id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                            <div className={`max-w-[80%] p-4 shadow-sm border border-border/5 ${isMe
                                                ? "bg-primary text-white font-medium rounded-2xl rounded-tr-none"
                                                : "neu-inset rounded-tl-none font-medium italic border-white/40"
                                                }`}>
                                                {isImg ? (
                                                    <div className="relative w-48 h-48 md:w-64 md:h-64 rounded-xl overflow-hidden shadow-inner">
                                                        <Image src={msg.content} alt="sent" fill className="object-cover" />
                                                    </div>
                                                ) : (
                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                                )}
                                                <div className={`text-[9px] mt-2 font-black uppercase flex justify-end gap-1.5 ${isMe ? "text-white/50" : "text-muted-foreground opacity-40"}`}>
                                                    {formatDistanceToNow(new Date(msg.createdAt))}
                                                    {isMe && msg.read && <CheckCheck className="w-3.5 h-3.5" />}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input Container */}
                            <div className="pt-6 border-t border-border/10 relative">
                                {/* Emoji Picker Popover */}
                                <AnimatePresence>
                                    {isEmojiOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                            className="absolute bottom-24 left-0 p-4 neu-raised rounded-[2rem] z-[100] grid grid-cols-4 gap-3 bg-background/95 backdrop-blur-md border border-white/20 shadow-2xl"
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

                                {isUploading && (
                                    <div className="absolute inset-0 z-50 bg-background/40 backdrop-blur-sm flex items-center justify-center rounded-[2rem]">
                                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                    </div>
                                )}

                                <form onSubmit={handleSendMessage} className="flex gap-3 items-center neu-inset p-2 rounded-3xl bg-background/50 border border-white/5">
                                    <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />

                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className={`rounded-full h-10 w-10 ${isEmojiOpen ? 'text-primary neu-inset' : 'text-muted-foreground'}`}
                                            onClick={() => setIsEmojiOpen(!isEmojiOpen)}
                                        >
                                            <Smile className="h-5 w-5" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="text-muted-foreground hover:text-primary rounded-full h-10 w-10"
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <Paperclip className="h-5 w-5" />
                                        </Button>
                                    </div>

                                    <Input
                                        value={newMessage}
                                        onChange={e => setNewMessage(e.target.value)}
                                        placeholder={t("type_message")}
                                        className="bg-transparent border-none text-foreground focus-visible:ring-0 placeholder:text-muted-foreground/30 font-medium"
                                    />
                                    <Button type="submit" size="icon" className="bg-primary hover:bg-primary/90 text-white rounded-2xl h-11 w-11 shadow-lg shadow-primary/20" disabled={sending || !newMessage.trim()}>
                                        {sending ? <Loader2 className="animate-spin" /> : <Send className="w-5 h-5" />}
                                    </Button>
                                </form>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
                            <MessageSquare className="w-16 h-16 opacity-20 mb-4" />
                            <p className="font-medium">{t("select_conversation")}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function InboxPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <InboxContent />
        </Suspense>
    );
}
