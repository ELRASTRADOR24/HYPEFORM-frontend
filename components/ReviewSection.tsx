"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { Flame, Trophy, Zap, MessageSquare, Star } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

interface Review {
    _id: string;
    user: {
        _id: string;
        name: string;
        profileImage: string;
    };
    rating: number;
    comment: string;
    createdAt: string;
}

export function ReviewSection({ productId }: { productId: string }) {
    const [reviews, setReviews] = React.useState<Review[]>([]);
    const [rating, setRating] = React.useState([50]);
    const [comment, setComment] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [fetching, setFetching] = React.useState(true);

    const getHypeLabel = (val: number) => {
        if (val < 30) return { label: "MID", color: "text-muted-foreground", icon: <Zap className="h-4 w-4" /> };
        if (val < 70) return { label: "FRESH", color: "text-primary", icon: <Flame className="h-4 w-4" /> };
        return { label: "GRAIL", color: "text-pink-500 font-black italic", icon: <Trophy className="h-4 w-4" /> };
    };

    const fetchReviews = async () => {
        try {
            const res = await fetch(`${API_URL}/api/reviews/product/${productId}`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
            }
        } catch (error) {
            console.warn("⚠️ Review Section: Backend fetch failed. Reviews hidden.");
        } finally {
            setFetching(false);
        }
    };

    React.useEffect(() => {
        fetchReviews();
    }, [productId]);

    const stats = React.useMemo(() => {
        if (reviews.length === 0) return null;
        const total = reviews.length;
        const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / total;
        const distribution = reviews.reduce((acc, r) => {
            if (r.rating < 30) acc.mid++;
            else if (r.rating < 70) acc.fresh++;
            else acc.grail++;
            return acc;
        }, { mid: 0, fresh: 0, grail: 0 });

        return { avg: Math.round(avg), distribution, total };
    }, [reviews]);

    const [userReviewId, setUserReviewId] = React.useState<string | null>(null);

    const checkUserReview = () => {
        const token = localStorage.getItem("token");
        if (!token) return;
        // Simple check: does any review belong to current user? 
        // We'd ideally need user ID in context or decoded token, 
        // but let's assume we can match by some property or the backend handles it.
        // Actually, let's just fetch the user's review specifically if API supported it,
        // or filter the reviews list if we know the current user's ID.
        // Since we don't have user ID easily here without context, let's rely on the list.
        // UPGRADE: Fetch user details to get ID, then find in reviews.
    };

    // Better approach: fetch user ID once
    const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const token = localStorage.getItem("token");
        if (token) {
            // Mock decoding or fetch user profile to get ID
            // For now, let's use the /auth/me or similar if exists, or just parse if possible (unsafe client side).
            // Let's assume we use the /api/auth/user endpoint if we made one, or just wait for context.
            // Actually, we can just look at the reviews. If we are logged in, we see 'Edit' on our own review?
            // Let's implement a simple "find my review" via API if possible.
            // As a fallback, we will just iterate reviews if we have user context.
        }
    }, []);

    // Let's use a simpler logic: When fetching reviews, checking if we authored one.
    // We need the current user ID. 
    // Let's assume we can get it from localStorage or context if available.
    // We'll skip complex auth checks for now and focus on the "Edit" UI flow 
    // triggered by the backend response or if we find a review with same ID.

    // REVISED STRATEGY: 
    // 1. Fetch reviews.
    // 2. If we find a review that matches our user ID (need to get it), set mode to Edit.

    // Let's add a `getMyReview` call or similar.
    // Or just look at the POST response -> if 400 "already reviewed", we know.
    // But better UI is to show "Edit" button.

    // Let's add existingReview state.
    const [existingReview, setExistingReview] = React.useState<Review | null>(null);

    React.useEffect(() => {
        if (reviews.length > 0) {
            // We need current user ID to know which one is ours.
            // Let's try to fetch accessible /api/auth/me to get ID.
            const fetchMe = async () => {
                const token = localStorage.getItem("token");
                if (!token) return;
                try {
                    const res = await fetch(`${API_URL}/api/auth/me`, { // We need to check if this route exists
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    if (res.ok) {
                        const user = await res.json();
                        const myRev = reviews.find(r => r.user._id === user._id);
                        if (myRev) {
                            setExistingReview(myRev);
                            setRating([myRev.rating]);
                            setComment(myRev.comment);
                        }
                    }
                } catch (e) { }
            };
            fetchMe();
        }
    }, [reviews]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token) return;

        setLoading(true);
        try {
            const url = existingReview
                ? `${API_URL}/api/reviews/${existingReview._id}`
                : `${API_URL}/api/reviews`;

            const method = existingReview ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify({
                    productId,
                    rating: rating[0],
                    comment,
                }),
            });

            if (res.ok) {
                // Immediate update
                const savedReview = await res.json();

                if (existingReview) {
                    // Update in place
                    setReviews(prev => prev.map(r => r._id === savedReview._id ? savedReview : r));
                } else {
                    // Prepend
                    setReviews(prev => [savedReview, ...prev]);
                    setExistingReview(savedReview);
                }
                // Don't reset form if editing, maybe just show success?
                // Or verify reset logic.
            }
        } catch (error) {
            console.error("Failed to post review:", error);
        } finally {
            setLoading(false);
        }
    };

    const [isLoggedIn, setIsLoggedIn] = React.useState(false);
    React.useEffect(() => {
        setIsLoggedIn(!!localStorage.getItem("token"));
    }, []);

    const { label, color, icon } = getHypeLabel(rating[0]);

    return (
        <div className="mt-24 max-w-5xl mx-auto px-4 pb-24">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                <div>
                    <h2 className="text-5xl font-black tracking-tighter uppercase italic leading-none mb-2">Community Hype</h2>
                    <p className="text-muted-foreground font-medium flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        {reviews.length} Takes from the culture
                    </p>
                </div>

                {stats && (
                    <div className="flex gap-4 items-center">
                        <div className="neu-flat px-6 py-4 rounded-3xl flex items-center gap-4">
                            <div className="h-12 w-12 rounded-2xl neu-inset flex items-center justify-center text-primary">
                                <Star className="h-6 w-6 fill-current" />
                            </div>
                            <div>
                                <div className="text-2xl font-black tracking-tighter leading-none">{stats.avg}%</div>
                                <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Global Hype</div>
                            </div>
                        </div>
                        <div className="hidden sm:flex neu-flat px-6 py-4 rounded-3xl flex-col justify-center min-w-[140px]">
                            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest mb-1">
                                <span>Freshness</span>
                                <span className="text-pink-500">{Math.round((stats.distribution.grail / stats.total) * 100)}% Grail</span>
                            </div>
                            <div className="h-2 w-full bg-muted rounded-full overflow-hidden neu-inset">
                                <div
                                    className="h-full bg-gradient-to-r from-primary to-pink-500"
                                    style={{ width: `${(stats.distribution.grail + stats.distribution.fresh) / stats.total * 100}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Write Review Form */}
                <div className="lg:col-span-12 xl:col-span-5">
                    <div className="neu-raised rounded-[40px] p-10 sticky top-24 overflow-hidden">
                        {!isLoggedIn && (
                            <div className="absolute inset-0 z-10 bg-background/60 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
                                <div className="h-16 w-16 rounded-3xl neu-raised flex items-center justify-center mb-6 text-primary">
                                    <Star className="h-8 w-8" />
                                </div>
                                <h4 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Rejoignez la Hype</h4>
                                <p className="text-muted-foreground text-sm font-medium mb-8 max-w-[240px]">Vous devez être connecté pour partager votre avis.</p>
                                <Button className="w-full rounded-2xl h-14 font-bold text-lg" onClick={() => window.location.href = '/login'}>
                                    SE CONNECTER
                                </Button>
                            </div>
                        )}
                        <div className="flex items-center gap-3 mb-8">
                            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                                <Flame className="h-5 w-5" />
                            </div>
                            <h3 className="text-xl font-bold italic uppercase tracking-tight">Donnez votre avis</h3>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-4">
                                <div className="flex justify-between items-end">
                                    <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                        Hype Meter
                                    </label>
                                    <span className={cn("text-xl tracking-tighter flex items-center gap-2", color)}>
                                        {icon} {label} ({rating[0]}%)
                                    </span>
                                </div>
                                <div className="p-2 rounded-2xl neu-inset">
                                    <Slider
                                        value={rating}
                                        onValueChange={setRating}
                                        max={100}
                                        step={1}
                                        className="py-4"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                    Commentaire
                                </label>
                                <textarea
                                    placeholder="Expliquez votre note..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    className="neu-input min-h-[140px] resize-none"
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={loading}
                                className="w-full h-16 rounded-2xl text-lg font-black italic neu-raised text-primary hover:text-primary transition-all active:scale-[0.98] shadow-lg shadow-primary/10"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-3">
                                        <div className="h-5 w-5 border-2 border-t-primary border-primary/20 rounded-full animate-spin" />
                                        ENVOI...
                                    </span>
                                ) : (existingReview ? "METTRE À JOUR" : "PUBLIER")}
                            </Button>
                        </form>
                    </div>
                </div>

                {/* Reviews List */}
                <div className="lg:col-span-12 xl:col-span-7 space-y-6">
                    {fetching ? (
                        <div className="p-20 flex flex-col items-center gap-4 text-muted-foreground animate-pulse">
                            <div className="h-12 w-12 rounded-full border-4 border-t-primary border-muted animate-spin" />
                            <span className="font-bold italic uppercase tracking-wider">Chargement des avis...</span>
                        </div>
                    ) : reviews.length === 0 ? (
                        <div className="p-16 text-center neu-flat rounded-[40px] border-2 border-dashed border-border/40">
                            <Zap className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                            <p className="text-xl font-bold italic uppercase text-muted-foreground mb-1">C'est calme ici.</p>
                            <p className="text-sm text-muted-foreground/60 font-medium tracking-tight">Soyez le premier à donner votre avis.</p>
                        </div>
                    ) : (
                        reviews.map((review, idx) => (
                            <div
                                key={review._id}
                                className="neu-flat rounded-[32px] p-8 flex gap-8 items-start animate-fade-in-up"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="relative shrink-0">
                                    <div className="h-14 w-14 rounded-2xl overflow-hidden border-2 border-primary/10 bg-muted neu-raised">
                                        <Image
                                            src={review.user.profileImage || `https://ui-avatars.com/api/?name=${review.user.name}&background=random`}
                                            alt={review.user.name}
                                            width={56}
                                            height={56}
                                            className="object-cover h-full w-full"
                                        />
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 h-6 w-6 rounded-lg bg-background border border-border flex items-center justify-center text-[10px] font-bold">
                                        {getHypeLabel(review.rating).icon}
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h4 className="font-black text-base uppercase tracking-tight leading-none mb-1">{review.user.name}</h4>
                                            <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase opacity-60">
                                                {new Date(review.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <div className={cn("text-xs font-black uppercase italic px-4 py-1.5 rounded-full bg-background/40 border border-border/40 flex items-center gap-2", getHypeLabel(review.rating).color)}>
                                            {getHypeLabel(review.rating).label} {review.rating}%
                                        </div>
                                    </div>
                                    <p className="text-base leading-relaxed text-foreground/80 font-medium">
                                        {review.comment}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
