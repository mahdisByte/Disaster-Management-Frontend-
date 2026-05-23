
export function timeAgo(date) {
    const diff = Math.floor((Date.now() - date) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
}

export const DISASTER_ICONS = {
    FLOOD: "🌊", CYCLONE: "🌀", EARTHQUAKE: "🏔️",
    FIRE: "🔥", TSUNAMI: "🌊", TORNADO: "🌪️",
};

/* ── Haversine distance (km) ─────────────────────────────────────────────── */
export function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}


/* ── Severity meta ───────────────────────────────────────────────────────── */
export const SEVERITY_CONFIG = {
    CRITICAL: {
        pulse: true, icon: "⚠️", label: "CRITICAL",
        textColor: "text-red-500", borderColor: "border-red-500",
        bgLight: "bg-red-500/10", badgeBorder: "border-red-500/40",
        dot: "bg-red-500", ring: "ring-red-500/30",
    },
    HIGH: {
        pulse: true, icon: "🔶", label: "HIGH",
        textColor: "text-orange-500", borderColor: "border-orange-500",
        bgLight: "bg-orange-500/10", badgeBorder: "border-orange-500/40",
        dot: "bg-orange-500", ring: "ring-orange-500/30",
    },
    MODERATE: {
        pulse: false, icon: "⚡", label: "MODERATE",
        textColor: "text-yellow-400", borderColor: "border-yellow-400",
        bgLight: "bg-yellow-400/10", badgeBorder: "border-yellow-400/40",
        dot: "bg-yellow-400", ring: "ring-yellow-400/30",
    },
    LOW: {
        pulse: false, icon: "ℹ️", label: "LOW",
        textColor: "text-emerald-400", borderColor: "border-emerald-400",
        bgLight: "bg-emerald-400/10", badgeBorder: "border-emerald-400/40",
        dot: "bg-emerald-400", ring: "ring-emerald-400/30",
    },
};

/* ── Mock disaster seed data ─────────────────────────────────────────────── */
export const MOCK_DISASTERS = [
    {
        id: 1, type: "FLOOD", severity: "CRITICAL",
        lat: 23.35, lon: 90.78,
        title: "Flash Flood Warning",
        description: "Severe flooding reported in low-lying areas. Evacuate immediately.",
        radius: 50, time: new Date(Date.now() - 5 * 60000),
    },
    {
        id: 2, type: "CYCLONE", severity: "HIGH",
        lat: 22.9, lon: 91.1,
        title: "Cyclone Alert",
        description: "Category 3 cyclone approaching. Take shelter immediately.",
        radius: 120, time: new Date(Date.now() - 12 * 60000),
    },
    {
        id: 3, type: "EARTHQUAKE", severity: "MODERATE",
        lat: 23.8, lon: 90.4,
        title: "Seismic Activity Detected",
        description: "Magnitude 5.2 earthquake detected. Check for structural damage.",
        radius: 80, time: new Date(Date.now() - 30 * 60000),
    },
    {
        id: 4, type: "FIRE", severity: "HIGH",
        lat: 23.1, lon: 91.3,
        title: "Wildfire Spreading",
        description: "Fast-moving fire in the eastern region. Avoid the area.",
        radius: 30, time: new Date(Date.now() - 2 * 60000),
    },
];

