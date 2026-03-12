"use client";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

export default function EnergyChart({ data }: { data: number[] | string }) {
    // Safely parse if Supabase returned it as stringified JSON
    let parsedData: number[] = [];
    try {
        parsedData = typeof data === 'string' ? JSON.parse(data) : data;
        if (!Array.isArray(parsedData)) parsedData = [];
    } catch (e) {
        console.error("Failed to parse EnergyChart data", e);
    }

    // Transform the array of numbers into an array of objects for Recharts
    const chartData = parsedData.map((val, index) => ({
        time: `${index * 5}s`,
        energy: val,
    }));

    return (
        <div className="w-full h-[350px] pb-4 relative z-0">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 30, right: 20, bottom: 5, left: 0 }}>
                    <defs>
                        <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                    <XAxis
                        dataKey="time"
                        stroke="#8a8f98"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        dy={10}
                        fontFamily="var(--font-mono)"
                    />
                    <YAxis
                        stroke="#8a8f98"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value.toFixed(1)} LUFS`}
                        dx={-10}
                        fontFamily="var(--font-mono)"
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'rgba(21, 23, 30, 0.85)',
                            border: '1px solid rgba(255, 255, 255, 0.05)',
                            borderRadius: '12px',
                            color: '#ededed',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                            backdropFilter: 'blur(8px)',
                            fontFamily: 'var(--font-sans)'
                        }}
                        itemStyle={{ color: '#00f0ff', fontWeight: 'bold' }}
                        labelStyle={{ color: '#8a8f98', marginBottom: '4px', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="energy"
                        stroke="#00f0ff"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorEnergy)"
                        activeDot={{ r: 6, fill: "#00f0ff", stroke: "#15171e", strokeWidth: 2 }}
                        animationDuration={1500}
                        style={{ filter: `drop-shadow(0px 0px 10px rgba(0,240,255,0.3))` }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
