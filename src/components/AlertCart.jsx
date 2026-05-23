import { timeAgo, DISASTER_ICONS, haversine, SEVERITY_CONFIG } from "../utils/emergencyAlertUtils";



function AlertCard({ alert, userLocation, onAcknowledge, acknowledged }) {
    const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.MODERATE;
    const distance = userLocation
        ? haversine(userLocation.lat, userLocation.lon, alert.lat, alert.lon)
        : null;
    const isNearby = distance !== null && distance <= alert.radius;

    return (
        <div class={`
      relative overflow-hidden rounded-2xl p-5 mb-3 border
      bg-[#0d1117] transition-all duration-300 text-3xl
      ${acknowledged ? "opacity-50" : "opacity-100"}
      ${isNearby ? `${cfg.borderColor} border-opacity-40` : "border-[#21262d]"}
    `}>
            {/* nearby glow */}
            {isNearby && !acknowledged && (
                <div class="absolute inset-0 pointer-events-none bg-gradient-to-br from-white/[0.03] to-transparent" />
            )}

            {/* pulse dot top-right */}
            {isNearby && cfg.pulse && !acknowledged && (
                <div class={`absolute top-4 right-4 w-2.5 h-2.5 rounded-full ${cfg.dot} animate-pulse`} />
            )}

            <div class="flex gap-4 items-start">
                {/* icon box */}
                <div class={`
          w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0
          ${cfg.bgLight} border ${cfg.badgeBorder}
        `}>
                    {DISASTER_ICONS[alert.type] || "⚠️"}
                </div>

                <div class="flex-1">
                    <div class="flex justify-between flex-wrap gap-2 mb-1">
                        <div>
                            <span class={`
                inline-block text-[10px] font-bold tracking-[2px] font-bold
                px-2 py-0.5 rounded mb-1.5
                ${cfg.textColor} ${cfg.bgLight}
              `}>
                                {alert.type} · {alert.severity}
                            </span>
                            <h3 class="text-[15px] font-bold text-gray-100">{alert.title}</h3>
                        </div>
                        <span class="text-[11px] text-gray-600 font-bold whitespace-nowrap">{timeAgo(alert.time)}</span>
                    </div>

                    <p class="text-[14px]  text-gray-300 leading-relaxed">{alert.description}</p>

                    <div class="flex gap-4 items-center flex-wrap">
                        {distance !== null && (
                            <div class="flex gap-3">
                                <span class={`text-[11px] font-bold ${isNearby ? cfg.textColor : "text-gray-600"}`}>
                                    📍 {distance.toFixed(1)} km away
                                </span>
                                <span class="text-[11px] font-bold text-gray-600">⭕ {alert.radius} km radius</span>
                            </div>
                        )}

                        <div class="flex gap-2 ml-auto items-center">
                            {!acknowledged ? (
                                <>
                                    <button
                                        onClick={() => onAcknowledge(alert.id)}
                                        class={`
                      px-3.5 py-1 rounded-lg text-[11px] font-bold font-bold tracking-wider
                      border cursor-pointer transition-all hover:-translate-y-px
                      ${cfg.textColor} ${cfg.bgLight} ${cfg.badgeBorder}
                    `}
                                    >
                                        ACKNOWLEDGE
                                    </button>
                                    {isNearby && (
                                        <span class={`
                      px-3 py-1 rounded-lg text-[10px] font-bold font-bold tracking-wider
                      border ${cfg.borderColor} ${cfg.bgLight} ${cfg.textColor}
                      animate-pulse
                    `}>
                                            ⚡ YOU ARE NEARBY
                                        </span>
                                    )}
                                </>
                            ) : (
                                <span class="text-[11px] text-gray-600 font-bold">✓ Acknowledged</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AlertCard;   