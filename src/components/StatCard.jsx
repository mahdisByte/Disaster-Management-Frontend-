import React from 'react'
function StatCard({ label, value, colorClass, borderClass }) {
    return (
        <div class={`bg-[#0d1117] border ${borderClass} rounded-xl p-4 text-center`}>
            <p class={`text-4xl font-extrabold font-mono leading-none ${colorClass}`}>{value}</p>
            <p class="text-[12px] border rounded border-gray-600 text-gray-300 tracking-[2px] mt-1">{label}</p>
        </div>
    );
}

export default StatCard;

