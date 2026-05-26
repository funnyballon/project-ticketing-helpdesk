/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Ticket, DateRange } from "../types.js";
import { 
  FileSpreadsheet, 
  Printer, 
  Search, 
  Trash2, 
  Edit3, 
  SlidersHorizontal, 
  RefreshCcw, 
  AlertOctagon, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  User, 
  HelpCircle 
} from "lucide-react";

interface TicketTableProps {
  tickets: Ticket[];
  onEditTicket: (ticket: Ticket) => void;
  onAddTicket: () => void;
  onResetDatabase: () => void;
  dateRange: DateRange;
  onChangeDateRange: (range: DateRange) => void;
}

const IndonesianMonths = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export default function TicketTable({
  tickets,
  onEditTicket,
  onAddTicket,
  onResetDatabase,
  dateRange,
  onChangeDateRange
}: TicketTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Quick preset dates triggers
  const setQuickDateRange = (daysOffset: number | null) => {
    const today = new Date();
    const formattedEnd = today.toISOString().substring(0, 10);
    
    if (daysOffset === null) {
      // Set to all time or extremely broad
      onChangeDateRange({ startDate: "2026-05-01", endDate: "2026-05-31" });
    } else {
      const pastDate = new Date();
      pastDate.setDate(today.getDate() - daysOffset);
      const formattedStart = pastDate.toISOString().substring(0, 10);
      onChangeDateRange({ startDate: formattedStart, endDate: formattedEnd });
    }
  };

  // Extract unique departments for drop-down selection
  const departments = Array.from(new Set(tickets.map(t => t.department))).filter(Boolean);

  // Data Filtering Logic
  const filteredTickets = tickets.filter(t => {
    // 1. Search term match
    const matchesSearch = 
      t.ticketId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.reporter.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.assignee && t.assignee.toLowerCase().includes(searchTerm.toLowerCase())) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    // 2. Status match
    const matchesStatus = !statusFilter || t.status === statusFilter;

    // 3. Priority match
    const matchesPriority = !priorityFilter || t.priority === priorityFilter;

    // 4. Department match
    const matchesDept = !deptFilter || t.department === deptFilter;

    // 5. Date-Range filter matching
    const createdTime = new Date(t.createdDate).getTime();
    const startTime = new Date(dateRange.startDate).getTime();
    // extend target end date to encompass the full day
    const endTime = new Date(dateRange.endDate).getTime() + 24 * 3600 * 1000 - 1;

    const matchesDate = createdTime >= startTime && createdTime <= endTime;

    return matchesSearch && matchesStatus && matchesPriority && matchesDept && matchesDate;
  });

  // Export to CSV Function
  const handleExportCSV = () => {
    if (filteredTickets.length === 0) return;
    
    // CSV columns matching our tickets structure
    const headers = [
      "Ticket ID", "Summary", "Issue Type", "Priority", "Status", "Reporter", 
      "Assignee", "Department", "Category", "Sub-Category", "Created Date", 
      "Updated Date", "Resolved Date", "Due Date", "SLA Breach", "Resolution Time (hrs)",
      "Description", "Resolution Notes"
    ];

    const csvRows = [headers.join(",")];

    for (const t of filteredTickets) {
      const values = [
        t.ticketId,
        `"${t.summary.replace(/"/g, '""')}"`,
        t.issueType,
        t.priority,
        t.status,
        t.reporter,
        t.assignee || "",
        t.department,
        t.category,
        t.subCategory || "",
        t.createdDate,
        t.updatedDate,
        t.resolvedDate || "",
        t.dueDate || "",
        t.slaBreach,
        t.resolutionTime !== undefined ? t.resolutionTime : "",
        `"${t.description.replace(/"/g, '""')}"`,
        t.resolutionNotes ? `"${t.resolutionNotes.replace(/"/g, '""')}"` : ""
      ];
      csvRows.push(values.join(","));
    }

    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Laporan_Tiket_IT_${new Date().toISOString().substring(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export / Print PDF Function
  const handleExportPDF = () => {
    // We add a window.print() trigger. Our optimized CSS styles inside index.css will hide components and adapt the table view beautifully to printable horizontal lists.
    window.print();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Resolved":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-650 dark:bg-emerald-500/20 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
        </span>;
      case "In Progress":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-650 dark:bg-amber-500/20 dark:text-amber-400">
          <Clock className="w-3.5 h-3.5" /> Diproses
        </span>;
      case "In Review":
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-violet-550/10 text-violet-650 dark:bg-violet-500/20 dark:text-violet-400">
          <SlidersHorizontal className="w-3.5 h-3.5" /> Ditinjau
        </span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-650 dark:bg-blue-500/20 dark:text-blue-400">
          <HelpCircle className="w-3.5 h-3.5" /> Terbuka
        </span>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "Critical":
        return <span className="font-extrabold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/40 px-2 py-0.5 rounded-md text-xs">Critical</span>;
      case "High":
        return <span className="font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-950/40 px-2 py-0.5 rounded-md text-xs">High</span>;
      case "Medium":
        return <span className="font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/40 px-2 py-0.5 rounded-md text-xs">Medium</span>;
      default:
        return <span className="text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-950/40 px-2 py-0.5 rounded-md text-xs">Low</span>;
    }
  };

  return (
    <div className="bg-white/45 dark:bg-white/3 backdrop-blur-xl border border-slate-250/55 dark:border-white/8 rounded-3xl overflow-hidden shadow-sm">
      
      {/* 1. Header and Controls */}
      <div className="p-6 border-b border-slate-200/50 dark:border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            Lembar Data Tiket IT Support
          </h3>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Menampilkan data masukan secara real-time. Menampilkan <strong>{filteredTickets.length}</strong> dari total <strong>{tickets.length}</strong> laporan terdaftar.
          </p>
        </div>

        {/* Buttons Operations */}
         <div className="flex flex-wrap gap-2">
          {/* Reset database button */}
          <button
            onClick={() => {
              if (window.confirm("Beneran ingin mereset seluruh database tiket ke nilai default (20 tiket)?")) {
                onResetDatabase();
              }
            }}
            className="p-3 text-slate-550 dark:text-slate-400 hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/20 border border-slate-200/50 dark:border-white/5 bg-white/40 dark:bg-white/5 rounded-2xl active:scale-95 transition-all text-sm flex items-center gap-1.5 cursor-pointer"
            title="Reset database tiket"
          >
            <RefreshCcw className="w-4 h-4 text-orange-500" />
            <span className="hidden sm:inline font-semibold">Tabel Reset</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="p-3 bg-white/45 hover:bg-white/90 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/40 dark:border-white/5 rounded-2xl active:scale-95 transition-all text-md flex items-center gap-1.5 font-semibold cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-4.5 h-4.5 text-emerald-500" />
            <span>Ekspor CSV</span>
          </button>

          {/* Cetak PDF (Browser Print) */}
          <button
            onClick={handleExportPDF}
            className="p-3 bg-white/45 hover:bg-white/90 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/40 dark:border-white/5 rounded-2xl active:scale-95 transition-all text-md flex items-center gap-1.5 font-semibold cursor-pointer shadow-xs"
          >
            <Printer className="w-4.5 h-4.5 text-blue-500" />
            <span>Cetak PDF</span>
          </button>

          {/* Create ticket button (touch) */}
          <button
            onClick={onAddTicket}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/10 active:scale-95 transition-all text-md cursor-pointer"
          >
            + Buat Tiket
          </button>
        </div>
      </div>

      {/* 2. Filters & Searches section */}
      <div className="p-6 bg-white/15 dark:bg-black/10 border-b border-slate-200/50 dark:border-white/5 space-y-4 no-print">
        
        {/* Date Filters Slider Row (Mobile layout friendly) */}
        <div id="date-range-slider-picker" className="space-y-2">
          <label className="block text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-wider">
            Saring Rentang Tanggal Terbit
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Real Range input */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => onChangeDateRange({ ...dateRange, startDate: e.target.value })}
                  className="px-3.5 py-2 border border-slate-250/60 dark:border-white/8 rounded-xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500/30"
                />
              </div>
              <span className="text-slate-400 text-sm">s.d</span>
              <div className="relative">
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => onChangeDateRange({ ...dateRange, endDate: e.target.value })}
                  className="px-3.5 py-2 border border-slate-250/60 dark:border-white/8 rounded-xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-xs font-mono focus:outline-none focus:ring-1 focus:ring-blue-500/30"
                />
              </div>
            </div>

            {/* Quick Touch presets triggers */}
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100/60 dark:bg-white/5 rounded-2xl self-start sm:self-center">
              {[
                { label: "Bulan Mei", offset: 147 }, // broad coverage
                { label: "14 Hari Terakhir", offset: 14 },
                { label: "7 Hari Terakhir", offset: 7 },
              ].map((b, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setQuickDateRange(b.offset)}
                  className="px-3 py-1.5 text-[11px] font-semibold text-slate-605 dark:text-slate-305 rounded-xl hover:bg-white dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                >
                  {b.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setQuickDateRange(null)}
                className="px-3 py-1.5 text-[11px] font-semibold text-slate-605 dark:text-slate-305 rounded-xl hover:bg-white dark:hover:bg-white/10 active:scale-95 transition-all border-l border-slate-205/50 cursor-pointer"
              >
                Reset Rentang
              </button>
            </div>
          </div>
        </div>

        {/* Search bar & Toggle extra dropdown Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari Tiket ID, ringkasan, nama pelapor, atau kategori..."
              className="w-full pl-11 pr-4 py-3 border border-slate-250/60 dark:border-white/8 rounded-2xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-3 border rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
              showFilters || statusFilter || priorityFilter || deptFilter
                ? "bg-blue-50/80 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900/40 text-blue-600 dark:text-blue-400"
                : "bg-white/60 border-slate-250/70 dark:bg-black/20 dark:border-white/8 text-slate-650 dark:text-slate-300"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Kriteria Saring</span>
            {(statusFilter || priorityFilter || deptFilter) && (
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-bounce" />
            )}
          </button>
        </div>

        {/* Extra Filters drop-downs items */}
        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 border border-slate-200/50 dark:border-white/5 bg-white/65 dark:bg-white/5 rounded-2xl transition-all duration-300">
            {/* Status Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Kondisi Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-250/60 dark:border-white/8 rounded-xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-xs"
              >
                <option value="" className="text-slate-900">Semua Status</option>
                <option value="Open" className="text-slate-900">Open</option>
                <option value="In Progress" className="text-slate-900">In Progress</option>
                <option value="In Review" className="text-slate-900">In Review</option>
                <option value="Resolved" className="text-slate-900">Resolved</option>
              </select>
            </div>

            {/* Priority Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Skala Prioritas
              </label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-250/60 dark:border-white/8 rounded-xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-xs"
              >
                <option value="" className="text-slate-900">Semua Prioritas</option>
                <option value="Low" className="text-slate-900">Low</option>
                <option value="Medium" className="text-slate-900">Medium</option>
                <option value="High" className="text-slate-900">High</option>
                <option value="Critical" className="text-slate-900">Critical</option>
              </select>
            </div>

            {/* Department Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Unit Departemen
              </label>
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-250/60 dark:border-white/8 rounded-xl bg-white/60 dark:bg-black/20 text-slate-800 dark:text-white text-xs"
              >
                <option value="" className="text-slate-900">Semua Divisi</option>
                {departments.map(dept => (
                  <option key={dept} value={dept} className="text-slate-900">{dept}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* 3. The Responsive Spreadsheet Panel/Mobile Grid Cards */}
      <div className="overflow-x-auto custom-scrollbar">
        {filteredTickets.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center space-y-2">
            <AlertOctagon className="w-12 h-12 text-slate-300 dark:text-slate-750" />
            <h4 className="text-base font-bold text-slate-700 dark:text-slate-300">Data Tiket Kosong</h4>
            <p className="text-xs text-slate-400 max-w-sm">
              Tidak ada data yang cocok dengan kriteria saringan Anda saat ini. Atur ulang pencarian atau perkecil rentang tanggal.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop View Table */}
            <table className="w-full min-w-[1000px] text-left border-collapse table-fixed select-text">
              <thead>
                <tr className="bg-slate-100/60 dark:bg-black/25 border-b border-slate-200/50 dark:border-white/5 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  <th className="p-4 w-[110px]">Ticket ID</th>
                  <th className="p-4 w-[280px]">Ringkasan / Kendala</th>
                  <th className="p-4 w-[130px]">Prioritas</th>
                  <th className="p-4 w-[140px]">Status</th>
                  <th className="p-4 w-[150px]">Reporter & Unit</th>
                  <th className="p-4 w-[160px]">Kategori & Sub-Kategori</th>
                  <th className="p-4 w-[130px]">Tgl Terbit</th>
                  <th className="p-4 w-[120px] text-center no-print">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/40 dark:divide-white/5 text-sm">
                {filteredTickets.map((row) => (
                  <tr 
                    key={row.ticketId} 
                    className="hover:bg-white/40 dark:hover:bg-white/5 transition-all font-sans"
                  >
                    {/* Ticket ID */}
                    <td className="p-4 font-mono font-bold text-slate-900 dark:text-white truncate">
                      {row.ticketId}
                    </td>

                    {/* Summary */}
                    <td className="p-4 min-w-0">
                      <div className="font-semibold text-slate-805 dark:text-slate-200 truncate" title={row.summary}>
                        {row.summary}
                      </div>
                      <div className="text-slate-450 dark:text-slate-500 truncate text-xs mt-0.5">
                        {row.issueType} | {row.sprint}
                      </div>
                    </td>

                    {/* Priority */}
                    <td className="p-4 truncate">
                      {getPriorityBadge(row.priority)}
                    </td>

                    {/* Status */}
                    <td className="p-4 truncate">
                      {getStatusBadge(row.status)}
                    </td>

                    {/* Reporter & Department */}
                    <td className="p-4 truncate">
                      <div className="font-bold text-slate-755 dark:text-slate-300 truncate flex items-center gap-1">
                        <User className="w-3.5 h-3.5 opacity-40 shrink-0" />
                        {row.reporter}
                      </div>
                      <div className="text-slate-450 dark:text-slate-500 text-xs truncate font-medium">
                        Div. {row.department}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4 truncate">
                      <div className="font-semibold text-slate-700 dark:text-slate-350 truncate">{row.category}</div>
                      {row.subCategory && (
                        <div className="text-slate-450 dark:text-slate-500 text-xs truncate mt-0.5">{row.subCategory}</div>
                      )}
                    </td>

                    {/* Created Date */}
                    <td className="p-4 font-mono text-xs text-slate-500 dark:text-slate-400 truncate">
                      {row.createdDate}
                    </td>

                    {/* Action controls */}
                    <td className="p-4 text-center no-print">
                      <button
                        onClick={() => onEditTicket(row)}
                        className="py-1.5 px-3 bg-blue-50/80 hover:bg-blue-105 dark:bg-blue-950/25 dark:hover:bg-blue-950/60 text-blue-650 dark:text-blue-400 border border-blue-200/50 dark:border-blue-900/20 shadow-xs rounded-xl active:scale-90 transition-all font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                        title="Detail dan edit tiket"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Sunting
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile View responsive stacked cards list */}
            <div className="block lg:hidden divide-y divide-slate-200/45 dark:divide-white/5 p-4 space-y-4 no-print">
              {filteredTickets.map((row) => (
                <div 
                  key={row.ticketId}
                  onClick={() => onEditTicket(row)}
                  className="p-4 bg-white/40 dark:bg-black/15 border border-slate-200/50 dark:border-white/5 rounded-2xl space-y-3.5 active:scale-98 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400">
                      {row.ticketId}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {row.createdDate}
                    </span>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-white leading-tight">
                      {row.summary}
                    </h5>
                    <p className="text-xs text-slate-400 mt-1">
                      {row.category} - {row.subCategory}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      {getPriorityBadge(row.priority)}
                      {getStatusBadge(row.status)}
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        {row.reporter}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        Div. {row.department}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </>
        )}
      </div>

    </div>
  );
}
