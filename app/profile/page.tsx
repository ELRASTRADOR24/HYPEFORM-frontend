"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Camera, Loader2, Save, CheckCircle2, XCircle } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUser } from "@/context/user-context";
import { useLanguage } from "@/context/language-context";

export default function ProfilePage() {
    const { updateUser } = useUser();
    const { t } = useLanguage();
    const [user, setUser] = React.useState<any>(null);
    const [name, setName] = React.useState("");
    const [bio, setBio] = React.useState("");
    const [image, setImage] = React.useState<File | null>(null);
    const [preview, setPreview] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [fetching, setFetching] = React.useState(true);
    const [status, setStatus] = React.useState<{ type: "success" | "error"; message: string } | null>(null);
    const router = useRouter();

    React.useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        const fetchUserData = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                const res = await fetch(`${apiUrl}/api/auth/me`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (res.ok) {
                    const freshData = await res.json();
                    localStorage.setItem("user", JSON.stringify(freshData));
                    setUser(freshData);
                    setName(freshData.name || "");
                    setBio(freshData.bio || "");
                    setPreview(freshData.profileImage || "");
                } else {
                    // Fallback to local storage if API fails
                    const userData = JSON.parse(localStorage.getItem("user") || "{}");
                    setUser(userData);
                    setName(userData.name || "");
                    setBio(userData.bio || "");
                    setPreview(userData.profileImage || "");
                }
            } catch (err) {
                console.warn("⚠️ Profile Page: Backend unreachable. Using local profile data.");
                const userData = JSON.parse(localStorage.getItem("user") || "{}");
                setUser(userData);
                setName(userData.name || "");
                setBio(userData.bio || "");
                setPreview(userData.profileImage || "");
            } finally {
                setFetching(false);
            }
        };

        fetchUserData();
    }, [router]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus(null);
        const token = localStorage.getItem("token");

        const formData = new FormData();
        formData.append("name", name);
        formData.append("bio", bio);
        if (image) {
            formData.append("image", image);
        }

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
            const res = await fetch(`${apiUrl}/api/profile/profile`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                },
                body: formData,
            });

            if (res.ok) {
                const updatedUser = await res.json();
                localStorage.setItem("user", JSON.stringify(updatedUser)); // Redundant but safe
                setUser(updatedUser);
                updateUser(updatedUser); // SYNCHRONIZE GLOBAL CONTEXT
                setStatus({ type: "success", message: t("profile_updated") });
            } else {
                const data = await res.json();
                setStatus({ type: "error", message: data.message || t("update_failed") });
            }
        } catch (error) {
            console.error("Profile update error:", error);
            setStatus({ type: "error", message: t("network_error") });
        } finally {
            setLoading(false);
            setTimeout(() => setStatus(null), 4000);
        }
    };

    if (fetching) return <div className="flex justify-center py-20"><Loader2 className="animate-spin h-10 w-10 text-primary" /></div>;

    return (
        <div className="container mx-auto py-20 px-4 max-w-2xl">
            <h1 className="text-5xl font-black tracking-tighter mb-12 uppercase italic">{t("profile_settings")}</h1>

            {/* Status Toast */}
            {status && (
                <div className={cn(
                    "flex items-center gap-3 px-6 py-4 rounded-2xl mb-8 font-bold text-sm transition-all animate-fade-in-up",
                    status.type === "success"
                        ? "bg-green-500/10 text-green-600 border border-green-500/20"
                        : "bg-destructive/10 text-destructive border border-destructive/20"
                )}>
                    {status.type === "success"
                        ? <CheckCircle2 className="h-5 w-5 shrink-0" />
                        : <XCircle className="h-5 w-5 shrink-0" />
                    }
                    {status.message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-10">
                {/* Profile Image */}
                <div className="flex flex-col items-center gap-6">
                    <div className="relative group">
                        <div className="h-32 w-32 rounded-full overflow-hidden neu-raised border-4 border-primary/20 bg-muted">
                            <Image
                                src={preview || "https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                                alt="Profile"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <label htmlFor="image-upload" className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                            <Camera className="h-8 w-8" />
                        </label>
                        <input
                            id="image-upload"
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                        />
                    </div>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{t("click_to_change")}</p>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{t("full_name")}</label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="rounded-2xl h-14 neu-inset bg-transparent border-none text-lg font-semibold"
                            placeholder={t("full_name")}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{t("bio_label")}</label>
                        <Textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="min-h-[120px]"
                            placeholder={t("bio_placeholder")}
                        />
                    </div>
                </div>

                <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-16 rounded-2xl text-xl font-black italic shadow-2xl tracking-tighter hover:translate-y-[-2px] active:translate-y-[1px] transition-all"
                >
                    {loading ? (
                        <><Loader2 className="mr-2 h-6 w-6 animate-spin" /> {t("saving").toUpperCase()}</>
                    ) : (
                        <><Save className="mr-2 h-6 w-6" /> {t("update_profile").toUpperCase()}</>
                    )}
                </Button>
            </form>
        </div>
    );
}
