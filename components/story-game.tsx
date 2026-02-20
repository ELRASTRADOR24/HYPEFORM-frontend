"use client";

import React, { useState, useEffect } from "react";
import { X, Trophy, Skull, Star, Zap, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/language-context";

// --- Game Types ---
type SceneId = string;

interface Choice {
    text: string;
    next: SceneId;
    effect?: (stats: GameStats) => GameStats;
}

interface Scene {
    id: SceneId;
    title: string;
    text: string;
    choices: Choice[];
    type?: "normal" | "end";
}

interface GameStats {
    hype: number;
    cash: number;
    karma: number;
}

// --- Story Content Factories ---
const getScenes = (lang: "en" | "fr"): Record<SceneId, Scene> => {
    const isFr = lang === "fr";

    return {
        start: {
            id: "start",
            title: isFr ? "Le Début de la Queue" : "The Queue begins",
            text: isFr
                ? "Il est 4h du mat'. Tu es devant le flagship HYPEFORM. La drop 'Omega-X' est dans 3 heures. Un type louche t'approche."
                : "It's 4:00 AM. You are standing outside the HYPEFORM flagship store. The 'Omega-X' sneakers drop in 3 hours. A shady guy approaches you.",
            choices: [
                { text: isFr ? "L'ignorer" : "Ignore him", next: "ignore_guy", effect: (s) => ({ ...s, karma: s.karma + 1 }) },
                { text: isFr ? "L'écouter" : "Listen", next: "talk_guy", effect: (s) => ({ ...s, hype: s.hype + 5 }) },
                { text: isFr ? "Gratter une place" : "Cut the line", next: "cut_line", effect: (s) => ({ ...s, karma: s.karma - 2, hype: s.hype + 2 }) },
            ],
        },
        ignore_guy: {
            id: "ignore_guy",
            title: isFr ? "Concentration" : "Focus",
            text: isFr
                ? "Tu l'ignores. Il marmonne un truc sur des 'bots'. Soudain, il commence à pleuvoir des cordes."
                : "You ignore the guy. He mutters about 'bots'. Suddenly, rain starts pouring.",
            choices: [
                { text: isFr ? "Rester sous la pluie" : "Tough it out", next: "tough_out", effect: (s) => ({ ...s, hype: s.hype + 2 }) },
                { text: isFr ? "Acheter parapluie ($10)" : "Buy umbrella ($10)", next: "buy_umbrella", effect: (s) => ({ ...s, cash: s.cash - 10 }) },
                { text: isFr ? "Partager l'abri devant" : "Share cover", next: "share_cover", effect: (s) => ({ ...s, karma: s.karma + 3 }) },
            ],
        },
        talk_guy: {
            id: "talk_guy",
            title: isFr ? "L'Offre" : "The Offer",
            text: isFr
                ? "Il ouvre son manteau. C'est rempli de clés USB. 'J'ai le script bot backdoor', chuchote-t-il. '$50 pour le W garanti'."
                : "He opens his coat. Full of USB sticks. 'I have the backdoor bot script,' he whispers. '$50 for a guaranteed W.'",
            choices: [
                { text: isFr ? "Acheter ($50)" : "Buy Script ($50)", next: "buy_script", effect: (s) => ({ ...s, cash: s.cash - 50, karma: s.karma - 5 }) },
                { text: isFr ? "Le dénoncer" : "Report him", next: "report_guy", effect: (s) => ({ ...s, karma: s.karma + 5, hype: s.hype + 2 }) },
                { text: isFr ? "Refuser en riant" : "Decline", next: "ignore_guy", effect: (s) => ({ ...s, hype: s.hype + 1 }) },
            ],
        },
        cut_line: {
            id: "cut_line",
            title: isFr ? "Risqué" : "Risky Business",
            text: isFr
                ? "Tu te faufiles devant un campeur endormi. Succès ! Mais un videur géant te regarde bizarrement."
                : "You slide past a sleeping camper. Success! But a massive bouncer is eyeing you suspiciously.",
            choices: [
                { text: isFr ? "Profil bas" : "Stay low", next: "stay_low", effect: (s) => ({ ...s, hype: s.hype + 1 }) },
                { text: isFr ? "Faire genre" : "Act regular", next: "act_belong", effect: (s) => ({ ...s, hype: s.hype + 3 }) },
                { text: isFr ? "Retourner à sa place" : "Go back", next: "start", effect: (s) => ({ ...s, karma: s.karma + 1 }) },
            ],
        },
        // ... Mid Game & Endings ...
        share_cover: {
            id: "share_cover",
            title: isFr ? "Nouvel Ami" : "New Friend",
            text: isFr
                ? "Alex, devant toi, apprécie le geste. Il connaît le manager ! 'Je peux te faire rentrer liste Friends & Family'."
                : "Alex appreciates it. Turns out Alex knows the manager. 'I can get you on the Friends & Family list.'",
            choices: [
                { text: isFr ? "Accepter !" : "Accept!", next: "win_ff", effect: (s) => ({ ...s, hype: s.hype + 10 }) },
                { text: isFr ? "Refuser (Loyal)" : "Decline", next: "store_opens", effect: (s) => ({ ...s, karma: s.karma + 10 }) },
            ],
        },
        buy_script: {
            id: "buy_script",
            title: "Hacked?",
            text: isFr ? "Tu branches la clé. Ton téléphone meurt instantanément. Arnaque totale." : "You plug it in. It bricks your phone immediately. Total scam.",
            choices: [
                { text: isFr ? "Crier" : "Scream", next: "game_over_broke", effect: (s) => ({ ...s, hype: 0 }) },
                { text: isFr ? "Courir chez soi" : "Run home", next: "game_over_late", effect: (s) => ({ ...s }) },
            ],
        },
        store_opens: {
            id: "store_opens",
            title: isFr ? "Ouverture" : "Doors Open",
            text: isFr ? "Les portes s'ouvrent. La foule pousse. Tu vois la paire dorée. Plus qu'une seule en taille 42." : "Doors open. Stampede. You see the golden pair. Only one left in your size.",
            choices: [
                { text: isFr ? "Sprinter !" : "Sprint!", next: "sprint", effect: (s) => ({ ...s, hype: s.hype + 5 }) },
                { text: isFr ? "Marcher cool" : "Walk cool", next: "casual", effect: (s) => ({ ...s, hype: s.hype + 10 }) },
            ],
        },
        // Endings
        win_ff: { id: "win_ff", title: isFr ? "FIN: L'Initié" : "ENDING: The Insider", text: isFr ? "Tu rentres par l'arrière, champagne, paire sécurisée. Easy win." : "Backdoor entry, champagne, sneakers secured. Easy win.", choices: [], type: "end" },
        game_over_broke: { id: "game_over_broke", title: isFr ? "FIN: Ruiné" : "ENDING: Scammed", text: isFr ? "Plus d'argent, plus de tel. Game Over." : "No money, no phone. Game Over.", choices: [], type: "end" },
        game_over_late: { id: "game_over_late", title: isFr ? "FIN: Trop Tard" : "ENDING: Too Late", text: isFr ? "Sold out le temps que tu rentres. Game Over." : "Sold out by the time you got home. Game Over.", choices: [], type: "end" },
        sprint: { id: "sprint", title: isFr ? "FIN: Béni" : "ENDING: Blessed", text: isFr ? "Tu plonges. Kanye West l'attrape en même temps. Il te la donne. 'Force à toi'." : "You dive. Kanye grabs it too. He hands it to you. 'Fresh,' he says.", choices: [], type: "end" },
        casual: { id: "casual", title: isFr ? "FIN: Trop Cool" : "ENDING: Too Cool", text: isFr ? "Quelqu'un d'autre l'a prise pendant que tu faisais le beau. Dommage." : "Someone else grabbed it while you were strutting. Too bad.", choices: [], type: "end" },

        // Fallbacks
        tough_out: { id: "tough_out", title: "...", text: "...", choices: [{ text: "...", next: "store_opens" }] },
        buy_umbrella: { id: "buy_umbrella", title: "...", text: "...", choices: [{ text: "...", next: "store_opens" }] },
        report_guy: { id: "report_guy", title: "...", text: "...", choices: [{ text: "...", next: "store_opens" }] },
        stay_low: { id: "stay_low", title: "...", text: "...", choices: [{ text: "...", next: "store_opens" }] },
        act_belong: { id: "act_belong", title: "...", text: "...", choices: [{ text: "...", next: "store_opens" }] },
    };
};

export function StoryGame({ onClose }: { onClose: () => void }) {
    const { language } = useLanguage();
    const SCENES = getScenes(language);

    const [currentSceneId, setCurrentSceneId] = useState<SceneId>("start");
    const [stats, setStats] = useState<GameStats>({ hype: 10, cash: 100, karma: 50 });
    const [history, setHistory] = useState<SceneId[]>([]);

    // Reset if language changes mid-game? Maybe keep state but reload text.
    // SCENES will re-compute on render.

    const scene = SCENES[currentSceneId] || SCENES["start"];

    const handleChoice = (choice: Choice) => {
        if (choice.effect) {
            setStats((prev) => choice.effect!(prev));
        }
        setHistory([...history, currentSceneId]);
        setCurrentSceneId(choice.next);
    };

    const restart = () => {
        setCurrentSceneId("start");
        setStats({ hype: 10, cash: 100, karma: 50 });
        setHistory([]);
    };

    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = "unset"; };
    }, []);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-500">
            <div className="relative w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(100,0,255,0.2)]">

                {/* Header Stats */}
                <div className="flex justify-between items-center p-4 bg-zinc-950 border-b border-zinc-800 text-xs font-mono uppercase tracking-widest text-zinc-500">
                    <div className="flex gap-4">
                        <span className="flex items-center gap-1 text-yellow-500"><Zap className="w-3 h-3" /> {stats.hype}</span>
                        <span className="flex items-center gap-1 text-green-500"><Activity className="w-3 h-3" /> ${stats.cash}</span>
                        <span className="flex items-center gap-1 text-blue-500"><Star className="w-3 h-3" /> {stats.karma}</span>
                    </div>
                    <button onClick={onClose} className="hover:text-white transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-8 md:p-12 min-h-[500px] flex flex-col justify-center relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSceneId + language} // Re-animate on lang change too
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-8"
                        >
                            <div className="inline-block px-3 py-1 bg-primary/20 text-primary text-[10px] font-black uppercase tracking-widest rounded-full">
                                {language === 'fr' ? 'Chapitre' : 'Chapter'} {history.length + 1}
                            </div>

                            <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none break-words">
                                {scene.title}
                            </h2>

                            <p className="text-xl md:text-2xl text-zinc-400 font-medium leading-relaxed border-l-4 border-primary/50 pl-6 max-w-2xl">
                                {scene.text}
                            </p>

                            {/* Horizontal Choices Grid */}
                            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 pt-8">
                                {scene.choices.length > 0 ? (
                                    scene.choices.map((choice, i) => (
                                        <motion.button
                                            key={i}
                                            onClick={() => handleChoice(choice)}
                                            whileHover={{ scale: 1.02, y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                            className="group flex flex-col items-start gap-3 p-6 text-left bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700 hover:border-primary/50 rounded-2xl transition-all duration-200 h-full"
                                        >
                                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-zinc-500 font-bold text-[10px] group-hover:bg-primary group-hover:text-white transition-colors">
                                                {String.fromCharCode(65 + i)}
                                            </span>
                                            <span className="text-base font-bold text-zinc-300 group-hover:text-white uppercase tracking-wider leading-tight">
                                                {choice.text}
                                            </span>
                                        </motion.button>
                                    ))
                                ) : (
                                    <div className="col-span-full space-y-4 max-w-md mx-auto">
                                        <div className="p-6 bg-gradient-to-br from-zinc-800 to-zinc-900 rounded-2xl text-center border border-zinc-700">
                                            <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                                            <p className="text-zinc-400 text-sm mb-2">{language === 'fr' ? 'FIN' : 'THE END'}</p>
                                            <p className="text-2xl font-black text-white uppercase tracking-widest">{scene.title}</p>
                                        </div>
                                        <Button onClick={restart} className="w-full h-14 rounded-xl font-bold bg-white text-black hover:bg-zinc-200">
                                            {language === 'fr' ? 'Rejouer' : 'Play Again'}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                <div className="h-1 w-full bg-zinc-900 absolute bottom-0">
                    <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                        style={{ width: `${Math.min((history.length / 8) * 100, 100)}%` }}
                    />
                </div>
            </div>
        </div>
    );
}
