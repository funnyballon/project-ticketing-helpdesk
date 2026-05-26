/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Ticket, ChartDataPoint } from "../types.js";
import { AlertCircle, CheckCircle2, TrendingUp, HelpCircle, Activity } from "lucide-react";

interface DashboardChartsProps {
  tickets: Ticket[];
  onSelectStatusFilter: (status: string | null) => void;
  selectedStatusFilter: string | null;
}

export default function DashboardCharts({
  tickets,
  onSelectStatusFilter,
  selectedStatusFilter
}: DashboardChartsProps) {
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  // 1. Calculate Status Distribution
  const statusStats = tickets.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusColors: Record<string, string> = {
    "Open": "#3b82f6",       // blue-500
    "In Progress": "#f59e0b", // amber-500
    "In Review": "#8b5cf6",   // violet-500
    "Resolved": "#10b981",    // emerald-500
  };

  const statusLabelsIndonesian: Record<string, string> = {
    "Open": "Terbuka (Open)",
    "In Progress": "Diproses (In Progress)",
    "In Review": "Ditinjau (In Review)",
    "Resolved": "Selesai (Resolved)",
  };

  const statusData: ChartDataPoint[] = ["Open", "In Progress", "In Review", "Resolved"].map(status => {
    const val = statusStats[status] || 0;
    return {
      name: status,
      value: val,
      percentage: tickets.length ? Math.round((val / tickets.length) * 100) : 0,
      color: statusColors[status] || "#64748b"
    };
  });

  // 2. Calculate Priority & SLA Breaches
  const priorityStats = tickets.reduce((acc, t) => {
    if (!acc[t.priority]) {
      acc[t.priority] = { total: 0, breached: 0 };
    }
    acc[t.priority].total++;
    if (t.slaBreach === "Yes") {
      acc[t.priority].breached++;
    }
    return acc;
  }, {} as Record<string, { total: number; breached: number }>);

  const priorityOrder = ["Critical", "High", "Medium", "Low"];
  const priorityColors: Record<string, string> = {
    "Critical": "bg-red-500",
    "High": "bg-orange-500",
    "Medium": "bg-amber-500",
    "Low": "bg-blue-500"
  };

  // 3. Department Breakdown (Top 5)
  const deptStats = tickets.reduce((acc, t) => {
    acc[t.department] = (acc[t.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedDepts = Object.entries(deptStats)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // 4. Daily Creation Trend Chart (last 10 days sorted)
  const dateTrend = tickets.reduce((acc, t) => {
    acc[t.createdDate] = (acc[t.createdDate] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedDates = Object.entries(dateTrend)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }))
    .slice(-10); // Display last 10 dates with tick marks

  // Render SVG Ring Doughnut Chart helper
  let cumulativePercent = 0;
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* 1. Status Breakdown Card (Doughnut) - Span 5 */}
      <div className="lg:col-span-5 bg-white/45 dark:bg-white/3 backdrop-blur-xl border border-slate-250/55 dark:border-white/8 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-white/5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Status Distribusi Tiket
            </h4>
            <span className="text-[10px] font-mono select-none px-2 py-0.5 rounded-full bg-slate-100/60 dark:bg-white/5 text-slate-500 dark:text-slate-400">
              {tickets.length} Tiket terdaftar
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
            Pilih status tiket di bagian legenda untuk menyaring tabel di bawah secara langsung.
          </p>
        </div>

        {/* Circular Ring Construction */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-6 home-doughnut-parent">
          <div className="relative w-44 h-44 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
              {/* Doughnut Track */}
              <circle cx="50" cy="50" r="38" fill="transparent" stroke="#f1f5f9" className="dark:stroke-slate-800" strokeWidth="12" />
              
              {/* Dynamic Slices */}
              {statusData.map((slice, index) => {
                const percentage = slice.value && tickets.length ? (slice.value / tickets.length) : 0;
                const strokeLength = percentage * 2 * Math.PI * 38;
                const strokeOffset = (1 - cumulativePercent) * 2 * Math.PI * 38;
                cumulativePercent += percentage;

                if (slice.value === 0) return null;

                const isSelected = selectedStatusFilter === slice.name;
                const isHovered = hoveredSlice === index;

                return (
                  <circle
                    key={slice.name}
                    cx="50"
                    cy="50"
                    r="38"
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={isSelected || isHovered ? "15" : "12"}
                    strokeDasharray={`${strokeLength} ${2 * Math.PI * 38}`}
                    strokeDashoffset={strokeOffset}
                    strokeLinecap="round"
                    className="cursor-pointer transition-all duration-300 hover:opacity-90"
                    onMouseEnter={() => setHoveredSlice(index)}
                    onMouseLeave={() => setHoveredSlice(null)}
                    onClick={() => onSelectStatusFilter(isSelected ? null : slice.name)}
                  />
                );
              })}
            </svg>

            {/* Inner Dashboard Core Info */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold font-mono tracking-tight text-slate-800 dark:text-white">
                {selectedStatusFilter 
                  ? tickets.filter(t => t.status === selectedStatusFilter).length 
                  : tickets.length
                }
              </span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500">
                {selectedStatusFilter ? `Status ${selectedStatusFilter}` : "Total Tiket"}
              </span>
            </div>
          </div>

          {/* Slices legend */}
          <div aria-label="Status Slices Legend" className="flex-1 w-full space-y-2">
            {statusData.map((slice, index) => {
              const isSelected = selectedStatusFilter === slice.name;
              return (
                <button
                  key={slice.name}
                  onClick={() => onSelectStatusFilter(isSelected ? null : slice.name)}
                  onMouseEnter={() => setHoveredSlice(index)}
                  onMouseLeave={() => setHoveredSlice(null)}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left border transition-all text-xs ${
                    isSelected 
                      ? "bg-white/85 dark:bg-white/10 border-slate-350 dark:border-white/10 font-bold" 
                      : "bg-transparent border-transparent hover:bg-white/40 dark:hover:bg-white/5 text-slate-600 dark:text-slate-405"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
                    <span className="truncate">{statusLabelsIndonesian[slice.name] || slice.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono">
                    <span className="font-bold text-slate-800 dark:text-white">{slice.value}</span>
                    <span className="opacity-60">({slice.percentage}%)</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Priority & SLA Metrics Card - Span 7 */}
      <div className="lg:col-span-7 bg-white/45 dark:bg-white/3 backdrop-blur-xl border border-slate-250/55 dark:border-white/8 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-200/50 dark:border-white/5">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Prioritas & Pelanggaran SLA Terdeteksi
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-red-500 bg-red-500/10 px-2.5 py-0.5 rounded-full font-bold">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>SLA Warning</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 leading-relaxed">
            Distribusi keparahan isu tiket (Priority Level) disertai persentase pelanggaran SLA (Target Solusi Overdue).
          </p>
        </div>

        {/* Horizontal comparison bar cards */}
        <div id="priority- SLA-matrix" className="space-y-4 py-4">
          {priorityOrder.map((p) => {
            const stats = priorityStats[p] || { total: 0, breached: 0 };
            const totalTickets = tickets.length || 1;
            const ratioWidth = (stats.total / totalTickets) * 100;
            const breachPercent = stats.total ? Math.round((stats.breached / stats.total) * 100) : 0;

            return (
              <div 
                key={p} 
                className="p-3.5 border border-slate-200/40 dark:border-white/5 bg-slate-50/30 dark:bg-white/2 rounded-2xl space-y-2 relative overflow-hidden active:scale-98 transition-all"
                onMouseEnter={() => setHoveredBar(p)}
                onMouseLeave={() => setHoveredBar(null)}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-705 dark:text-slate-300 flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${priorityColors[p] || "bg-slate-400"}`} />
                    {p}
                  </span>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-500 dark:text-slate-400">
                      <strong>{stats.total}</strong> Tiket
                    </span>
                    {stats.breached > 0 && (
                      <span className="text-red-500 font-semibold text-[11px] bg-red-500/10 px-2 py-0.2 rounded-lg">
                        {stats.breached} Overdue ({breachPercent}% Breach)
                      </span>
                    )}
                  </div>
                </div>

                {/* Main scale ratio */}
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden flex">
                  {/* Total Ticket ratio inside Priority */}
                  <div 
                    className={`h-full opacity-85 transition-all duration-500 rounded-l ${priorityColors[p] || "bg-slate-400"}`}
                    style={{ width: `${ratioWidth}%` }}
                  />
                  {/* Rest ratio */}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Top Departments Metrics & Trend - span 12 */}
      <div className="lg:col-span-12 bg-white/45 dark:bg-white/3 backdrop-blur-xl border border-slate-250/55 dark:border-white/8 rounded-3xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Top Departments (MD: 5) */}
        <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-slate-200/60 dark:border-white/5 md:pr-6 pb-6 md:pb-0 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-4 border-b border-slice border-slate-200/50 dark:border-white/5 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-blue-500" />
              Departemen Penyumbang Kendala
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 mb-4 leading-relaxed">
              Tinjauan volume pelaporan tiket dari masing-masing divisi operasional utama perusahaan.
            </p>
          </div>

          <div aria-label="Department Breakdown list" className="space-y-3 flex-1 flex flex-col justify-center">
            {sortedDepts.slice(0, 4).map((dept) => {
              const maxVal = sortedDepts[0]?.value || 1;
              const ratioWidth = (dept.value / maxVal) * 100;
              return (
                <div key={dept.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-705 dark:text-slate-350">{dept.name}</span>
                    <span className="font-mono text-slate-850 dark:text-white">{dept.value} tiket</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100/60 dark:bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500/80 rounded-full transition-all duration-300"
                      style={{ width: `${ratioWidth}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Smoothed Area-Fill Daily Trend (MD: 7) */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-4 border-b border-slate-200/50 dark:border-white/5 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-emerald-500" />
              Tren Harian Tiket Masuk
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 mb-4 leading-relaxed">
              Tren penambahan kasus baru per tanggal berdasarkan data yang sinkron dari Google Sheets.
            </p>
          </div>

          {/* Area Chart SVG Render */}
          <div className="h-44 w-full flex items-end relative pt-4">
            {sortedDates.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-400">
                Data tren harian kosong.
              </div>
            ) : (
              <div className="w-full h-full flex flex-col justify-between">
                {/* SVG Line & Area Container representation */}
                <div className="relative flex-1 w-full bg-slate-50/50 dark:bg-white/2 rounded-2xl border border-slate-200/40 dark:border-white/5 p-2 overflow-hidden">
                  <svg className="w-full h-full" viewBox="0 0 100 30" preserveAspectRatio="none">
                    {/* Grid lines */}
                    <line x1="0" y1="7.5" x2="100" y2="7.5" stroke="#f1f5f9" className="dark:stroke-slate-800/40" strokeWidth="0.2" />
                    <line x1="0" y1="15" x2="100" y2="15" stroke="#f1f5f9" className="dark:stroke-slate-800/40" strokeWidth="0.2" />
                    <line x1="0" y1="22.5" x2="100" y2="22.5" stroke="#f1f5f9" className="dark:stroke-slate-800/40" strokeWidth="0.2" />
                    
                    {/* Form SVG Path polygons */}
                    {(() => {
                      const maxVal = Math.max(...sortedDates.map(d => d.value)) || 1;
                      const segmentWidth = 100 / (sortedDates.length - 1 || 1);
                      const points = sortedDates.map((d, i) => {
                        const x = i * segmentWidth;
                        // Map y from [0..maxVal] to [28..3]
                        const y = 28 - (d.value / maxVal) * 23;
                        return { x, y };
                      });

                      const linePath = points.map(p => `${p.x},${p.y}`).join(" L ");
                      const areaPath = `0,30 L ${linePath} L 100,30 Z`;

                      return (
                        <>
                          {/* Gradient fill */}
                          <defs>
                            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
                              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          {/* Filled Area */}
                          <path d={areaPath} fill="url(#areaGrad)" />
                          {/* Top stroke line */}
                          <path d={`M ${linePath}`} fill="none" stroke="#3b82f6" strokeWidth="0.75" strokeLinecap="round" strokeLinejoin="round" />
                          
                          {/* Small interactable point circles */}
                          {points.map((p, idx) => (
                            <circle 
                              key={idx} 
                              cx={p.x} 
                              cy={p.y} 
                              r="0.8" 
                              fill="white" 
                              stroke="#3b82f6" 
                              strokeWidth="0.35" 
                              className="cursor-pointer hover:r-1.5 transition-all"
                            />
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                {/* X Axis ticks */}
                <div role="presentation" className="flex items-center justify-between px-2 pt-2 text-[10px] text-slate-400 font-mono">
                  {sortedDates.map((d) => (
                    <span key={d.name} className="truncate max-w-[45px]">
                      {d.name.substring(5)} {/* MM-DD */}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
