import { useState, useEffect, useCallback, useRef } from "react";
import StatCard from "../components/StatCard";
import AlertCard from "../components/AlertCart";
import NotificationToast from "../components/NotificationTemporary";

import { haversine, MOCK_DISASTERS } from "../utils/emergencyAlertUtils";



/* ── Main Component ──────────────────────────────────────────────────────── */
export default function EmergencyAlertSystem() {
    const [userLocation, setUserLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState("idle");
    const [disasters, setDisasters] = useState(MOCK_DISASTERS);
    const [notifications, setNotifications] = useState([]);
    const [acknowledged, setAcknowledged] = useState(new Set());
    const [alertRadius, setAlertRadius] = useState(100);
    const [filter, setFilter] = useState("ALL");
    const [monitoringActive, setMonitoringActive] = useState(false);
    const [stats, setStats] = useState({ total: 0, nearby: 0, critical: 0 });
    const notifIdRef = useRef(1000);
    const prevNearbyRef = useRef(new Set());

    /* stats */
    useEffect(() => {
        const nearby = userLocation
            ? disasters.filter(d => haversine(userLocation.lat, userLocation.lon, d.lat, d.lon) <= alertRadius).length
            : 0;
        setStats({ total: disasters.length, nearby, critical: disasters.filter(d => d.severity === "CRITICAL").length });
    }, [disasters, userLocation, alertRadius]);

    /* trigger toasts */
    const triggerNotifications = useCallback((loc, list, radius) => {
        const nowNearby = new Set();
        list.forEach(d => {
            const dist = haversine(loc.lat, loc.lon, d.lat, d.lon);
            if (dist <= radius) {
                nowNearby.add(d.id);
                if (!prevNearbyRef.current.has(d.id)) {
                    const nid = ++notifIdRef.current;
                    setNotifications(prev => [...prev, { ...d, notifId: nid, distance: dist }]);
                    if (Notification.permission === "granted") {
                        new Notification(`🚨 ${d.title}`, {
                            body: `${d.description}\n📍 ${dist.toFixed(1)} km away`,
                        });
                    }
                }
            }
        });
        prevNearbyRef.current = nowNearby;
    }, []);

    /* get location */
    const requestLocation = useCallback(() => {
        setLocationStatus("loading");
        if (!navigator.geolocation) { setLocationStatus("denied"); return; }
        navigator.geolocation.getCurrentPosition(
            pos => {
                const loc = { lat: pos.coords.latitude, lon: pos.coords.longitude };
                setUserLocation(loc);
                setLocationStatus("granted");
                setMonitoringActive(true);
                if (Notification.permission === "default") Notification.requestPermission();
                triggerNotifications(loc, disasters, alertRadius);
            },
            () => {
                const loc = { lat: 23.2573, lon: 90.8432 }; // fallback: Hājīganj
                setUserLocation(loc);
                setLocationStatus("granted");
                setMonitoringActive(true);
                triggerNotifications(loc, disasters, alertRadius);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    }, [disasters, alertRadius, triggerNotifications]);

    /* simulate live incoming disasters every 30 s */
    useEffect(() => {
        if (!monitoringActive) return;
        const id = setInterval(() => {
            const nd = {
                id: Date.now(),
                type: ["FLOOD", "FIRE", "CYCLONE", "EARTHQUAKE"][Math.floor(Math.random() * 4)],
                severity: ["LOW", "MODERATE", "HIGH", "CRITICAL"][Math.floor(Math.random() * 4)],
                lat: (userLocation?.lat || 23.25) + (Math.random() - 0.5) * 1.5,
                lon: (userLocation?.lon || 90.84) + (Math.random() - 0.5) * 1.5,
                title: "New Emergency Reported",
                description: "Emergency teams are responding. Stay alert and follow official guidance.",
                radius: 30 + Math.floor(Math.random() * 80),
                time: new Date(),
            };
            setDisasters(prev => [nd, ...prev]);
            if (userLocation) triggerNotifications(userLocation, [nd], alertRadius);
        }, 30000);
        return () => clearInterval(id);
    }, [monitoringActive, userLocation, alertRadius, triggerNotifications]);

    const dismissNotif = id => setNotifications(prev => prev.filter(n => n.notifId !== id));
    const acknowledgeAlert = id => setAcknowledged(prev => new Set([...prev, id]));

    const filteredDisasters = disasters.filter(d => {
        if (filter === "ALL") return true;
        if (filter === "NEARBY" && userLocation)
            return haversine(userLocation.lat, userLocation.lon, d.lat, d.lon) <= alertRadius;
        return d.severity === filter;
    });

    const FILTERS = ["ALL", "NEARBY", "CRITICAL", "HIGH", "MODERATE"];

    return (
        <>
            {/* custom keyframes injected once */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800;900&family=Syne:wght@700;800&display=swap');
        @keyframes scanline   { from{transform:translateX(-100%)} to{transform:translateX(100%)} }
        @keyframes countdown  { from{width:100%} to{width:0%} }
        @keyframes ring-expand{ 0%{transform:scale(.6);opacity:1} 100%{transform:scale(2.2);opacity:0} }
        @keyframes fadeSlideUp{ from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .anim-fade { animation: fadeSlideUp .45s ease both; }
        .delay-1   { animation-delay:.1s }
        .delay-2   { animation-delay:.2s }
        .delay-3   { animation-delay:.3s }
      `}</style>

            <div className="min-h-screen bg-[#010409] text-gray-200 py-6 px-4" style={{ fontFamily: "'Syne',sans-serif" }}>
                <div className="max-w-3xl mx-auto">

                    {/* ── Header ── */}
                    <div className="flex items-center gap-3 mb-7 anim-fade">
                        {/* radar rings */}
                        <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
                            <div className="absolute inset-0 rounded-full border-2 border-red-500"
                                style={{ animation: "ring-expand 2s ease-out infinite" }} />
                            <div className="absolute inset-0 rounded-full border-2 border-red-500"
                                style={{ animation: "ring-expand 2s ease-out infinite .8s" }} />
                            <span className="text-lg relative z-10">🚨</span>
                        </div>

                        <div>
                            <h1 className="text-xl font-extrabold tracking-tight text-gray-100 leading-none">
                                DISASTER ALERT SYSTEM
                            </h1>
                            <p className="text-[10px] text-gray-600 tracking-[2px] font-['Orbitron',sans-serif] font-bold mt-0.5">
                                EMERGENCY NOTIFICATION MODULE
                            </p>
                        </div>

                        {monitoringActive && (
                            <div className="ml-auto flex items-center gap-1.5 bg-emerald-400 rounded-full px-3 py-1.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-900 animate-pulse" />
                                <span className="text-[12px] text-emerald-900 font-bold tracking-wider">LIVE</span>
                            </div>
                        )}
                    </div>

                    {/* ── Stats ── */}
                    <div className="grid grid-cols-3 gap-3 mb-5 anim-fade delay-1">
                        <StatCard label="ACTIVE ALERTS" value={stats.total} colorClass="text-blue-400" borderClass="border-blue-400/20" />
                        <StatCard label="IN YOUR AREA" value={stats.nearby} colorClass="text-orange-500" borderClass="border-orange-500/20" />
                        <StatCard label="CRITICAL" value={stats.critical} colorClass="text-red-500" borderClass="border-red-500/20" />
                    </div>

                    {/* ── Location panel ── */}
                    <div className={`
            bg-[#0d1117] rounded-2xl p-5 mb-5 border anim-fade delay-1
            ${locationStatus === "granted" ? "border-emerald-400/30" : "border-[#21262d]"}
          `}>
                        <div className="flex justify-between items-center flex-wrap gap-3">
                            <div>
                                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#21262d] text-[12px] font-bold text-gray-300 tracking-widest mb-2">
                                    📡 LOCATION MONITORING
                                </span>
                                <p className="text-[14px] text-gray-300 font-semibold mt-1">
                                    {locationStatus === "idle" && "Enable to receive nearby emergency alerts"}
                                    {locationStatus === "loading" && "Acquiring GPS signal…"}
                                    {locationStatus === "granted" && userLocation &&
                                        `${userLocation.lat.toFixed(4)}°N, ${userLocation.lon.toFixed(4)}°E · ${alertRadius} km radius`}
                                    {locationStatus === "denied" && "Location denied — using approximate area"}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                {locationStatus === "granted" && (
                                    <div className="flex items-center gap-2">
                                        <label className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#21262d] text-[11px] font-bold text-gray-400 whitespace-nowrap">
                                            RADIUS: {alertRadius} km
                                        </label>
                                        <input
                                            type="range" min="10" max="300" value={alertRadius}
                                            onChange={e => {
                                                const r = Number(e.target.value);
                                                setAlertRadius(r);
                                                if (userLocation) triggerNotifications(userLocation, disasters, r);
                                            }}
                                            className="w-24 accent-emerald-400"
                                        />
                                    </div>
                                )}

                                <button
                                    onClick={requestLocation}
                                    disabled={locationStatus === "loading"}
                                    className={`
                    px-5 py-2.5 rounded-xl text-[13px] font-black font-['Orbitron',sans-serif] tracking-wider
                    cursor-pointer transition-all hover:-translate-y-px disabled:opacity-60
                    ${locationStatus === "granted"
                                            ? "bg-emerald-400/10 text-emerald-400 border border-emerald-400/30"
                                            : "bg-gradient-to-br from-red-500 to-orange-500 text-white border-0"
                                        }
                  `}
                                >
                                    {locationStatus === "idle" && "GET MY LOCATION"}
                                    {locationStatus === "loading" && "LOCATING…"}
                                    {locationStatus === "granted" && "✓ ACTIVE"}
                                    {locationStatus === "denied" && "RETRY"}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ── Filter bar ── */}
                    <div className="flex gap-2 mb-4 flex-wrap items-center anim-fade delay-2">
                        {FILTERS.map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`
                  px-4 py-1.5 rounded-full text-[12px] font-bold cursor-pointer transition-all hover:-translate-y-px
                  ${filter === f
                                        ? "bg-gray-100 text-gray-900"
                                        : "bg-[#21262d] text-gray-400 hover:bg-[#30363d] hover:text-gray-200"}
                `}
                            >
                                {f}
                            </button>
                        ))}
                        <span className="ml-auto inline-flex items-center px-3 py-1 rounded-full bg-[#21262d] text-[12px] font-bold text-gray-400">
                            {filteredDisasters.length} alerts
                        </span>
                    </div>

                    {/* ── Alert list ── */}
                    <div className="anim-fade delay-3">
                        {filteredDisasters.length === 0 ? (
                            <div className="text-center py-16 bg-[#0d1117] rounded-2xl border border-[#21262d]">
                                <p className="text-4xl mb-3">✅</p>
                                <p className="text-sm text-gray-500">No alerts in this category</p>
                            </div>
                        ) : (
                            filteredDisasters.map(alert => (
                                <AlertCard
                                    key={alert.id}
                                    alert={alert}
                                    userLocation={userLocation}
                                    onAcknowledge={acknowledgeAlert}
                                    acknowledged={acknowledged.has(alert.id)}
                                />
                            ))
                        )}
                    </div>

                    {/* ── Footer ── */}
                    <div className="mt-6 flex justify-center">
                        <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#21262d] text-[10px] font-bold text-gray-500 tracking-widest">
                            ALERTS REFRESH AUTOMATICALLY · ACKNOWLEDGE TO MARK AS SEEN
                        </span>
                    </div>
                </div>
            </div>

            {/* ── Toast stack ── */}
            <div className="fixed top-5 right-5 z-[9999] w-80 flex flex-col">
                {notifications.map(n => (
                    <NotificationToast key={n.notifId} notification={n} onDismiss={dismissNotif} />
                ))}
            </div>
        </>
    );
}