export interface Product {
    id: number;
    _id?: string;
    name: string;
    price: number;
    image: string;
    images?: string[];
    brand?: string;
    category?: string;
    description?: string;
    rating?: number;
    isNewDrop?: boolean;
    newDropUntil?: string;
    createdAt?: string;
}

export function getFallbackProducts(): Product[] {
    return products;
}

export function getFallbackProductById(id: number): Product | undefined {
    return products.find(p => p.id === id);
}

const products: Product[] = [
    // ── Nike ──────────────────────────────────────────────────────────────────
    { id: 1, name: "Air Max Pulse", brand: "Nike", category: "Lifestyle", price: 150, image: "/images/air_max_pulse.png", isNewDrop: true },
    { id: 2, name: "Dunk Low Panda", brand: "Nike", category: "Lifestyle", price: 110, image: "/images/dunk_low_panda.png", isNewDrop: true },
    { id: 3, name: "Air Force 1 '07", brand: "Nike", category: "Lifestyle", price: 120, image: "/images/air_force_1.png", isNewDrop: true },
    { id: 4, name: "Zoom Vomero 5", brand: "Nike", category: "Running", price: 160, image: "/images/zoom_vomero_5.png" },
    { id: 5, name: "Metcon 9", brand: "Nike", category: "Training", price: 140, image: "/images/metcon_9.png" },
    { id: 6, name: "Air Max 97 Silver", brand: "Nike", category: "Lifestyle", price: 175, image: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop" },
    { id: 7, name: "React Infinity Run 4", brand: "Nike", category: "Running", price: 160, image: "/images/react_infinity_run_4.png" },
    { id: 8, name: "Blazer Mid '77", brand: "Nike", category: "Lifestyle", price: 105, image: "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?q=80&w=800&auto=format&fit=crop" },
    { id: 9, name: "Air Max 270", brand: "Nike", category: "Lifestyle", price: 150, image: "/images/air_max_270.png" },
    { id: 10, name: "Free Run 5.0", brand: "Nike", category: "Running", price: 110, image: "/images/free_run_5.png" },

    // ── Jordan ────────────────────────────────────────────────────────────────
    { id: 11, name: "Jordan Retro 4", brand: "Jordan", category: "Basketball", price: 210, image: "/images/jordan_retro_4.png" },
    { id: 12, name: "Jordan 1 High OG", brand: "Jordan", category: "Lifestyle", price: 180, image: "/images/jordan_1_high.png" },
    { id: 13, name: "Jordan 3 Retro", brand: "Jordan", category: "Basketball", price: 200, image: "/images/jordan_3_retro.png" },
    { id: 14, name: "Jordan 11 Concord", brand: "Jordan", category: "Basketball", price: 225, image: "/images/jordan_11_concord.png" },
    { id: 15, name: "Jordan 6 Rings", brand: "Jordan", category: "Basketball", price: 135, image: "/images/jordan_6_rings.png" },

    // ── Adidas ────────────────────────────────────────────────────────────────
    { id: 16, name: "Yeezy 350 V2 Zebra", brand: "Adidas", category: "Lifestyle", price: 230, image: "/images/yeezy_350_zebra.png" },
    { id: 17, name: "Ultraboost 23", brand: "Adidas", category: "Running", price: 190, image: "/images/ultraboost_23.png" },
    { id: 18, name: "Stan Smith", brand: "Adidas", category: "Lifestyle", price: 90, image: "/images/stan_smith.png" },
    { id: 19, name: "Forum Low", brand: "Adidas", category: "Lifestyle", price: 100, image: "/images/forum_low.png" },
    { id: 20, name: "NMD R1 V3", brand: "Adidas", category: "Lifestyle", price: 140, image: "/images/nmd_r1_v3.png" },
    { id: 21, name: "Samba OG", brand: "Adidas", category: "Lifestyle", price: 100, image: "/images/adidas_samba.png" },
    { id: 22, name: "Gazelle Indoor", brand: "Adidas", category: "Lifestyle", price: 110, image: "/images/gazelle_indoor.png" },
    { id: 23, name: "4D Fusion", brand: "Adidas", category: "Running", price: 250, image: "/images/adidas_4d_fusion.png" },

    // ── New Balance ───────────────────────────────────────────────────────────
    { id: 24, name: "New Balance 550", brand: "New Balance", category: "Lifestyle", price: 110, image: "/images/nb_550.png" },
    { id: 25, name: "New Balance 990v6", brand: "New Balance", category: "Running", price: 200, image: "/images/nb_990v6.png" },
    { id: 26, name: "New Balance 2002R", brand: "New Balance", category: "Lifestyle", price: 150, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop" },
    { id: 27, name: "New Balance 1906R", brand: "New Balance", category: "Lifestyle", price: 160, image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=800&auto=format&fit=crop" },
    { id: 28, name: "New Balance 574", brand: "New Balance", category: "Lifestyle", price: 90, image: "/images/nb_574.png" },

    // ── Puma ──────────────────────────────────────────────────────────────────
    { id: 29, name: "Puma Suede Classic", brand: "Puma", category: "Lifestyle", price: 80, image: "/images/puma_suede.png" },
    { id: 30, name: "Puma RS-X", brand: "Puma", category: "Lifestyle", price: 110, image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop" },
    { id: 31, name: "Puma Speedcat", brand: "Puma", category: "Lifestyle", price: 95, image: "/images/puma_speedcat.png" },
    { id: 32, name: "Puma Clyde All-Pro", brand: "Puma", category: "Basketball", price: 120, image: "/images/puma_clyde_all_pro.png" },

    // ── Converse ──────────────────────────────────────────────────────────────
    { id: 33, name: "Chuck 70 Hi", brand: "Converse", category: "Lifestyle", price: 90, image: "/images/converse_chuck70.png" },
    { id: 34, name: "Run Star Hike", brand: "Converse", category: "Lifestyle", price: 110, image: "/images/run_star_hike.png" },
    { id: 35, name: "Chuck Taylor All Star", brand: "Converse", category: "Lifestyle", price: 75, image: "/images/chuck_taylor_all_star.png" },

    // ── Vans ──────────────────────────────────────────────────────────────────
    { id: 36, name: "Vans Old Skool", brand: "Vans", category: "Lifestyle", price: 70, image: "/images/vans_old_skool.png" },
    { id: 37, name: "Vans Sk8-Hi", brand: "Vans", category: "Lifestyle", price: 80, image: "/images/vans_sk8_hi.png" },
    { id: 38, name: "Vans Slip-On Pro", brand: "Vans", category: "Skate", price: 65, image: "/images/vans_slip_on_pro.png" },

    // ── Reebok ────────────────────────────────────────────────────────────────
    { id: 39, name: "Reebok Club C 85", brand: "Reebok", category: "Lifestyle", price: 85, image: "/images/reebok_club_c.png" },
    { id: 40, name: "Reebok Nano X4", brand: "Reebok", category: "Training", price: 130, image: "/images/reebok_nano_x4.png" },
    { id: 41, name: "Reebok Classic Leather", brand: "Reebok", category: "Lifestyle", price: 80, image: "/images/reebok_classic_leather.png" },

    // ── ASICS ─────────────────────────────────────────────────────────────────
    { id: 42, name: "ASICS Gel-Kayano 30", brand: "ASICS", category: "Running", price: 160, image: "/images/asics_gel_kayano_30.png" },
    { id: 43, name: "ASICS Gel-Nimbus 25", brand: "ASICS", category: "Running", price: 180, image: "/images/asics_gel_nimbus_25.png" },
    { id: 44, name: "ASICS Gel-1130", brand: "ASICS", category: "Lifestyle", price: 110, image: "/images/asics_gel1130.png" },

    // ── Salomon ───────────────────────────────────────────────────────────────
    { id: 45, name: "Salomon XT-6", brand: "Salomon", category: "Trail", price: 200, image: "/images/salomon_xt6.png" },
    { id: 46, name: "Salomon Speedcross 6", brand: "Salomon", category: "Trail", price: 140, image: "/images/salomon_speedcross_6.png" },

    // ── On Running ────────────────────────────────────────────────────────────
    { id: 47, name: "On Cloudmonster 2", brand: "On", category: "Running", price: 170, image: "/images/on_cloudmonster.png" },
    { id: 48, name: "On Cloudstratus 3", brand: "On", category: "Running", price: 160, image: "/images/on_cloudstratus_3.png" },

    // ── Hoka ──────────────────────────────────────────────────────────────────
    { id: 49, name: "Hoka Clifton 9", brand: "Hoka", category: "Running", price: 145, image: "/images/hoka_clifton9.png" },
    { id: 50, name: "Hoka Bondi 8", brand: "Hoka", category: "Running", price: 165, image: "/images/hoka_bondi_8.png" },
    { id: 51, name: "Hoka Speedgoat 5", brand: "Hoka", category: "Trail", price: 155, image: "/images/hoka_speedgoat_5.png" },

    // ── Luxury / Collab ───────────────────────────────────────────────────────
    { id: 52, name: "New Balance x Aimé Leon Dore 550", brand: "New Balance", category: "Collab", price: 300, image: "/images/nb_x_ald_550.png" },
    { id: 53, name: "Nike x Off-White Dunk", brand: "Nike", category: "Collab", price: 450, image: "/images/nike_x_offwhite_dunk.png" },
    { id: 54, name: "Adidas x Wales Bonner Samba", brand: "Adidas", category: "Collab", price: 280, image: "/images/adidas_x_wales_bonner_samba.png" },
    { id: 55, name: "Jordan 1 x Travis Scott", brand: "Jordan", category: "Collab", price: 550, image: "/images/jordan_1_x_travis_scott.png" },
    { id: 56, name: "Puma x Rhude Mostro", brand: "Puma", category: "Collab", price: 220, image: "/images/puma_x_rhude_mostro.png" },

    // ── New Drops ─────────────────────────────────────────────────────────────
    { id: 57, name: "Kobe 6 Protro 'Reverse Grinch'", brand: "Nike", category: "Basketball", price: 180, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop" },
    { id: 58, name: "Adidas AE 1 'With Love'", brand: "Adidas", category: "Basketball", price: 120, image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?q=80&w=800&auto=format&fit=crop" },
    { id: 59, name: "Jordan 1 Low x Travis 'Canary'", brand: "Jordan", category: "Collab", price: 150, image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=800&auto=format&fit=crop" },
    { id: 60, name: "NB 9060 'Sea Salt'", brand: "New Balance", category: "Lifestyle", price: 150, image: "https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800&auto=format&fit=crop" },
    { id: 61, name: "Yeezy Slide 'Onyx'", brand: "Adidas", category: "Lifestyle", price: 70, image: "https://images.unsplash.com/photo-1628149422495-0647971b6c4f?q=80&w=800&auto=format&fit=crop" },
    { id: 62, name: "Air Max Plus 'OG Blue'", brand: "Nike", category: "Lifestyle", price: 180, image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=800&auto=format&fit=crop" },
    { id: 63, name: "Asics Gel-NYC 'Cream'", brand: "ASICS", category: "Lifestyle", price: 130, image: "https://images.unsplash.com/photo-1584735175315-9d5df23860e6?q=80&w=800&auto=format&fit=crop" },
    { id: 64, name: "NB 1906R 'Protection Pack'", brand: "New Balance", category: "Lifestyle", price: 170, image: "https://images.unsplash.com/photo-1605348532760-6753d2c43329?q=80&w=800&auto=format&fit=crop" },
    { id: 65, name: "Adidas Gazelle Bold 'Pink'", brand: "Adidas", category: "Lifestyle", price: 120, image: "https://images.unsplash.com/photo-1605405748313-a416a1b84491?q=80&w=800&auto=format&fit=crop" },
    { id: 66, name: "Nike Vomero 5 'Oatmeal'", brand: "Nike", category: "Running", price: 160, image: "https://images.unsplash.com/photo-1588099768531-a72d4a198538?q=80&w=800&auto=format&fit=crop" },
];

export default products;
