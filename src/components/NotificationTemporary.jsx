
import { useState, useEffect, } from "react";
import { timeAgo, DISASTER_ICONS, haversine, SEVERITY_CONFIG } from "../utils/emergencyAlertUtils";




/* ── Notification Toast ──────────────────────────────────────────────────── */
function NotificationToast({ notification, onDismiss }) {
    const cfg = SEVERITY_CONFIG[notification.severity] || SEVERITY_CONFIG.MODERATE;
    const [visible, setVisible] = useState(false);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));
        const t = setTimeout(() => {
            setExiting(true);
            setTimeout(() => onDismiss(notification.notifId), 400);
        }, 7000);
        return () => clearTimeout(t);
    }, []);

    const dismiss = () => {
        setExiting(true);
        setTimeout(() => onDismiss(notification.notifId), 400);
    };

    return (
        <div
            onClick={dismiss}
            class={`
        relative overflow-hidden mb-2.5 max-w-sm rounded-xl cursor-pointer
        bg-dark border-l-4 ${cfg.borderColor}
        shadow-[0_8px_32px_#00000088]
        transition-all duration-400
        ${visible && !exiting ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"}
      `}
            style={{ border: "1px solid", borderLeftWidth: "4px" }}
        >
            {/* scan-line shimmer */}
            <div class={`absolute top-0 left-0 right-0 h-0.5 ${cfg.bgLight} animate-[scanline_2s_linear_infinite]`} />

            <div class="flex gap-3 items-start p-3.5">
                <span class="text-2xl shrink-0">{DISASTER_ICONS[notification.type] || "⚠️"}</span>
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <span class={`text-[10px] font-bold tracking-[2px] font-bold ${cfg.textColor}`}>
                            {cfg.icon} {cfg.label} ALERT
                        </span>
                        <span class="text-[10px] text-gray-600 font-bold">{timeAgo(notification.time)}</span>
                    </div>
                    <p class="text-[13px] font-semibold text-gray-100 mb-0.5">{notification.title}</p>
                    <p class="text-[11px] text-gray-500 leading-relaxed">{notification.description}</p>
                    <p class={`text-[10px] font-bold mt-1.5 ${cfg.textColor}`}>
                        📍 {notification.distance.toFixed(1)} km away · {notification.type}
                    </p>
                </div>
            </div>

            {/* countdown bar */}
            <div class={`absolute bottom-0 left-0 right-0 h-0.5 ${cfg.bgLight}`}>
                <div class={`h-full ${cfg.dot} animate-[countdown_7s_linear_forwards]`} />
            </div>
        </div>
    );
}


export default NotificationToast;