/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Ticket, WebhookLog, AppNotification, DateRange } from "./types.js";
import AuthModal from "./components/AuthModal.tsx";
import AppScriptGuide from "./components/AppScriptGuide.tsx";
import NotificationPanel from "./components/NotificationPanel.tsx";
import TicketModal from "./components/TicketModal.tsx";
import TicketTable from "./components/TicketTable.tsx";
import DashboardCharts from "./components/DashboardCharts.tsx";
import { 
  Bell, 
  Moon, 
  Sun, 
  Database, 
  RefreshCw, 
  ShieldAlert, 
  Sliders, 
  User, 
  Unlock, 
  Settings, 
  Activity, 
  CloudRain, 
  LayoutDashboard, 
  HelpCircle, 
  FileCheck2, 
  ListTodo, 
  AlertOctagon,
  Clock
} from "lucide-react";

export default function App() {
  // 1. Theme state (Dark Mode)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("dark_mode");
    if (saved !== null) return JSON.parse(saved);
    return true; // default to a visual tech dark-mode
  });

  // 2. Authentication Sessions
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const token = sessionStorage.getItem("dashboard_auth_token");
    return !!token;
  });

  // 3. App States
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string | null>(null);

  // 4. Interactive Dialog Panels
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null); // For edit/view modal
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);

  // 5. Date Range Filters (Initial range is full May 2026 based on records)
  const [dateRange, setDateRange] = useState<DateRange>({
    startDate: "2026-05-01",
    endDate: "2026-05-31"
  });

  // 6. Refresh minute tracker countdown counter
  const [countdown, setCountdown] = useState<number>(60);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // Trigger dark mode styles on document Element
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("dark_mode", JSON.stringify(darkMode));
  }, [darkMode]);

  // Initial Data Fetch
  const fetchTickets = async () => {
    try {
      const res = await fetch("/api/tickets");
      const data = await res.json();
      if (res.ok && data.tickets) {
        setTickets(data.tickets);
      }
    } catch (err) {
      console.error("Gagal mengambil data tiket:", err);
    }
  };

  const fetchLogsAndNotifications = async () => {
    try {
      // Get Logs
      const logsRes = await fetch("/api/webhook/logs");
      const logsData = await logsRes.json();
      if (logsRes.ok && logsData.webhookLogs) {
        setWebhookLogs(logsData.webhookLogs);
      }

      // Get Push notifications
      const notifRes = await fetch("/api/notifications");
      const notifData = await notifRes.json();
      if (notifRes.ok && notifData.notifications) {
        setNotifications(notifData.notifications);
      }
    } catch (err) {
      console.error("Gagal menyinkronkan aktivitas log:", err);
    }
  };

  const handleManualSync = async () => {
    setIsSyncing(true);
    // Call simulation to get fresh activity or just pull data
    try {
      const res = await fetch("/api/tickets");
      const data = await res.json();
      if (res.ok && data.tickets) {
        setTickets(data.tickets);
      }
      await fetchLogsAndNotifications();
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => {
        setIsSyncing(false);
        setCountdown(60);
      }, 500);
    }
  };

  // Simulate an Apps Script trigger edit from client instantly
  const handleSimulateAppScriptEdit = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/simulate-update", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.tickets) {
        setTickets(data.tickets);
        setNotifications(data.notifications);
        setWebhookLogs(data.webhookLogs);
        
        // Show audio/vibe feedback if status transitions
        if (navigator.vibrate) {
          navigator.vibrate([100, 50, 100]);
        }
      }
    } catch (err) {
      console.error("Eror simulasi edit:", err);
    } finally {
      setTimeout(() => {
        setIsSyncing(false);
        setCountdown(60);
      }, 600);
    }
  };

  // Core countdown timer: ticks down from 60 to 1, then polls
  useEffect(() => {
    if (!isAuthenticated) return;
    
    // Fetch initial
    fetchTickets();
    fetchLogsAndNotifications();

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Trigger automated reload
          fetchTickets();
          fetchLogsAndNotifications();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Operations
  const handleSaveTicket = async (t: Ticket) => {
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: t })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTickets(data.tickets);
        fetchLogsAndNotifications();
      }
    } catch (err) {
      console.error("Eror menyimpan tiket:", err);
    }
  };

  const handleResetDatabase = async () => {
    try {
      const res = await fetch("/api/reset", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.success) {
        setTickets(data.tickets);
        fetchLogsAndNotifications();
        setSelectedStatusFilter(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotificationsAsRead = async () => {
    try {
      const res = await fetch("/api/notifications/read-all", { method: "POST" });
      if (res.ok) {
        fetchLogsAndNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      const res = await fetch("/api/notifications/clear", { method: "POST" });
      if (res.ok) {
        fetchLogsAndNotifications();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("dashboard_auth_token");
    setIsAuthenticated(false);
  };

  // KPI calculations
  const filteredByDateTickets = tickets.filter(t => {
    const createdTime = new Date(t.createdDate).getTime();
    const startTime = new Date(dateRange.startDate).getTime();
    const endTime = new Date(dateRange.endDate).getTime() + 24 * 3600 * 1000 - 1;
    return createdTime >= startTime && createdTime <= endTime;
  });

  const totalTickets = filteredByDateTickets.length;
  const activeTickets = filteredByDateTickets.filter(t => t.status !== "Resolved").length;
  const resolvedTickets = filteredByDateTickets.filter(t => t.status === "Resolved").length;
  const slaBreachedTickets = filteredByDateTickets.filter(t => t.slaBreach === "Yes").length;
  const completionRatio = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

  // Sorted list logic of filtered tickets to pass down next auto ID recommendation
  const latestTicketId = tickets[0]?.ticketId || "ITS-020";

  // Double Check filters after status clicked on doughnut legends
  const finalFilteredTickets = selectedStatusFilter 
    ? filteredByDateTickets.filter(t => t.status === selectedStatusFilter)
    : filteredByDateTickets;

  // Unread badge count
  const unreadNotifCount = notifications.filter(n => !n.read).length;

  if (!isAuthenticated) {
    return <AuthModal isOpen={true} onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  const glassClass = darkMode ? "glass-panel" : "glass-panel-light";

  return (
    <div className={`min-h-screen ${darkMode ? "glass-container text-slate-100" : "glass-container-light text-slate-800"} flex flex-col md:flex-row select-none overflow-x-hidden relative`}>
      {/* Decorative colored background glow points for real Glassmorphism backdrop-blur depth feel */}
      <div className={darkMode ? "mesh-gradient-overlay" : "mesh-gradient-overlay-light"} />
      
      {/* Sidebar Navigation */}
      <aside className={`w-full md:w-64 shrink-0 flex flex-col justify-between no-print border-r relative z-10 ${
        darkMode ? "bg-slate-950/40 border-slate-800/80 text-white" : "bg-white/40 border-slate-205/80 text-slate-800"
      } backdrop-blur-xl`}>
        <div>
          {/* Main Title Identity */}
          <div className={`p-6 border-b ${darkMode ? "border-white/10" : "border-slate-200/60"}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-green-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-green-500/10">
                <Database className="w-5.5 h-5.5 text-slate-900 font-extrabold" />
              </div>
              <div>
                <h1 className={`font-extrabold tracking-tight leading-tight ${darkMode ? "text-white" : "text-slate-905"}`}>Sheet Live</h1>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-500"}`}>Dashboard IT</p>
              </div>
            </div>
            {/* Status Sync Badge */}
            <div className={`mt-4 flex items-center justify-between p-2.5 rounded-xl border ${darkMode ? "bg-white/5 border-white/5" : "bg-white/70 border-slate-200"} shadow-xs`}>
              <span className={`text-[10px] font-bold flex items-center gap-1 ${darkMode ? "text-slate-400" : "text-slate-600"}`}>
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full pulsing-dot relative" />
                SINKRON: OTOMATIS
              </span>
              <span className={`text-[10px] font-mono font-bold ${darkMode ? "text-green-400" : "text-green-650"}`}>
                Tiap 60s
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-4 space-y-1.5">
            {[
              { label: "Metrik Utama", icon: <LayoutDashboard className="w-4.5 h-4.5" />, active: !isGuideOpen, onClick: () => setIsGuideOpen(false) },
              { label: "Integrasi Sheets", icon: <Settings className="w-4.5 h-4.5" />, active: isGuideOpen, onClick: () => setIsGuideOpen(true) }
            ].map((item, index) => (
              <button
                key={index}
                onClick={item.onClick}
                className={`w-full flex items-center gap-3 py-3 px-4 rounded-xl text-left font-semibold text-sm transition-all active:scale-95 cursor-pointer ${
                  item.active 
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/15" 
                    : darkMode 
                      ? "text-slate-450 hover:bg-white/5 hover:text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer User detail */}
        <div className={`p-6 border-t ${darkMode ? "border-white/10" : "border-slate-205"} space-y-4`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm ${
              darkMode ? "bg-slate-805 border-slate-700 text-blue-400" : "bg-slate-10 border-slate-200 text-blue-600"
            } border`}>
              U
            </div>
            <div className="min-w-0">
              <p className={`text-sm font-bold truncate ${darkMode ? "text-white" : "text-slate-800"}`}>Administrator</p>
              <button 
                onClick={handleLogout}
                className={`text-[10px] uppercase font-bold tracking-wider transition-all text-left cursor-pointer ${
                  darkMode ? "text-slate-500 hover:text-red-400" : "text-slate-500 hover:text-red-650"
                }`}
              >
                Sign Out
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
            <span>v1.2.0-AppScript</span>
          </div>
        </div>
      </aside>

      {/* Main Control Panel Dashboard Area */}
      <main className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Top Header Controls bar */}
        <header className={`px-6 py-4 border-b flex items-center justify-between gap-4 no-print shadow-xs backdrop-blur-md ${
          darkMode ? "bg-black/10 border-white/5" : "bg-white/40 border-slate-200/80"
        }`}>
          {/* Quick Stats Summary */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsGuideOpen(false)}
              className={`md:hidden p-2 rounded-xl transition-all cursor-pointer ${
                darkMode ? "bg-white/5 hover:bg-white/10 text-white" : "bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 shadow-xs"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                <span>Tanggal Dasbor:</span>
                <span className={`font-mono ${darkMode ? "text-slate-300" : "text-slate-655"}`}>{dateRange.startDate} s.d {dateRange.endDate}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Automatic Refresh Poll Timer Widget */}
            <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-full text-xs shadow-xs ${
              darkMode ? "bg-white/5 border-white/5 text-slate-300" : "bg-white border-slate-250 text-slate-600"
            }`}>
              <Clock className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>Pembaruan: <strong className="font-mono">{countdown}s</strong></span>
              <button
                onClick={handleManualSync}
                disabled={isSyncing}
                className={`p-1 rounded border transition-all font-semibold active:rotate-45 cursor-pointer ${
                  darkMode ? "bg-slate-900/60 hover:bg-slate-850 border-white/10 text-slate-300" : "bg-white hover:bg-slate-100 border-slate-200 text-slate-600"
                }`}
                title="Sinkronkan Data Manual Saja"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncing ? "animate-spin" : ""}`} />
              </button>
            </div>

            {/* Simulated Live Edit Push (AppScript Webhook Driver Tester) */}
            <button
              onClick={handleSimulateAppScriptEdit}
              disabled={isSyncing}
              className={`py-2 px-3 font-bold text-xs rounded-full border active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer ${
                darkMode 
                  ? "bg-green-500/10 hover:bg-green-500/20 text-green-400 border-green-500/20" 
                  : "bg-green-500/10 hover:bg-green-500/20 text-green-700 border-green-500/20"
              }`}
              title="Simulasi edit sel di Google Sheets"
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Simulasi Edit Sheet</span>
            </button>

            {/* Dark Mode Theme switch */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-2xl border active:scale-90 transition-all cursor-pointer shadow-xs ${
                darkMode ? "bg-white/5 hover:bg-white/10 border-white/5 text-slate-250" : "bg-white hover:bg-slate-100 border-slate-200/80 text-slate-600"
              }`}
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Bell Notice Toggler Dropdown */}
            <button
              onClick={() => setIsNotifDrawerOpen(!isNotifDrawerOpen)}
              className={`relative p-2.5 rounded-2xl border active:scale-90 transition-all cursor-pointer shadow-xs ${
                darkMode ? "bg-white/5 hover:bg-white/10 border-white/5 text-slate-250" : "bg-white hover:bg-slate-100 border-slate-200/80 text-slate-600"
              }`}
            >
              <Bell className="w-4.5 h-4.5" />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-red-500 text-white font-mono font-extrabold text-[8px] animate-pulse">
                  {unreadNotifCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Real Content Scrolling Workspace */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 print-container custom-scrollbar max-w-[1400px] w-full mx-auto">
          {isGuideOpen ? (
            <AppScriptGuide />
          ) : (
            <>
              {/* 1. KPI Cards Bento Grid */}
              <div aria-label="Key Performance Indicators" className="grid grid-cols-2 md:grid-cols-5 gap-4">
                
                {/* KPI Card: Total cases */}
                <div className={`col-span-1 p-5 ${glassClass} rounded-2xl shadow-xs text-left flex flex-col justify-between`}>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-505"}`}>
                    Total Kasus
                  </span>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className={`text-3xl font-extrabold font-mono tracking-tight ${darkMode ? "text-white" : "text-slate-900"}`}>
                      {totalTickets}
                    </span>
                    <span className={`text-xs ${darkMode ? "text-slate-405" : "text-slate-500"}`}>Total</span>
                  </div>
                </div>

                {/* KPI Card: Active cases */}
                <div className={`col-span-1 p-5 ${glassClass} rounded-2xl shadow-xs text-left flex flex-col justify-between`}>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-505"}`}>
                    Kasus Aktif
                  </span>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-amber-500 dark:text-amber-400">
                      {activeTickets}
                    </span>
                    <span className={`text-xs ${darkMode ? "text-slate-405" : "text-slate-500"} font-medium`}>Beban</span>
                  </div>
                </div>

                {/* KPI Card: Resolved Ratio */}
                <div className={`col-span-1 p-5 ${glassClass} rounded-2xl shadow-xs text-left flex flex-col justify-between`}>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-505"}`}>
                    Rasio Selesai
                  </span>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-extrabold font-mono tracking-tight text-emerald-500 dark:text-emerald-400 font-bold">
                      {completionRatio}%
                    </span>
                    <span className={`text-xs ${darkMode ? "text-slate-405" : "text-slate-500"} font-medium`}>Rate</span>
                  </div>
                </div>

                {/* KPI Card: SLA Breached */}
                <div className={`col-span-1 p-5 ${glassClass} rounded-2xl shadow-xs text-left flex flex-col justify-between`}>
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? "text-slate-400" : "text-slate-505"}`}>
                    Breach SLA
                  </span>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className={`text-3xl font-extrabold font-mono tracking-tight ${
                      slaBreachedTickets > 0 ? "text-red-500 dark:text-red-400" : "text-emerald-500"
                    }`}>
                      {slaBreachedTickets}
                    </span>
                    <span className={`text-xs ${darkMode ? "text-slate-405" : "text-slate-500"} font-medium`}>Overdue</span>
                  </div>
                </div>

                {/* KPI Card: Polling Status connection */}
                <div className={`col-span-2 md:col-span-1 p-5 ${
                  darkMode ? "bg-sky-500/5 border-sky-500/10 text-sky-400" : "bg-sky-500/5 border-sky-500/20 text-sky-700"
                } ${glassClass} rounded-2xl shadow-xs text-left flex flex-col justify-between`}>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-450">
                    Integrasi Google
                  </span>
                  <div className="mt-3">
                    <p className={`text-xs font-bold leading-none ${darkMode ? "text-slate-350" : "text-slate-700"}`}>
                      Webhook Aktif
                    </p>
                    <span className="inline-flex items-center gap-1.5 pt-2 text-[11px] text-slate-500 dark:text-slate-405 font-mono font-bold leading-none select-none">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 pulsing-dot relative" />
                      READY FOR SYNC
                    </span>
                  </div>
                </div>

              </div>

              {/* 2. Interactive SVG Charts Row */}
              <DashboardCharts 
                tickets={filteredByDateTickets} 
                onSelectStatusFilter={setSelectedStatusFilter} 
                selectedStatusFilter={selectedStatusFilter} 
              />

              {/* Legend filters clearing notice indicator */}
              {selectedStatusFilter && (
                <div className={`flex items-center justify-between p-3.5 border rounded-2xl text-xs md:text-sm font-semibold ${
                  darkMode ? "bg-blue-500/10 border-blue-500/20 text-blue-300" : "bg-blue-50/80 border-blue-200 text-blue-700"
                }`}>
                  <div className="flex items-center gap-2">
                    <ListTodo className="w-5 h-5 shrink-0 text-blue-505" />
                    <span>Menampilkan tabel filter khusus tiket berstatus <strong>"{selectedStatusFilter}"</strong></span>
                  </div>
                  <button 
                    onClick={() => setSelectedStatusFilter(null)}
                    className="underline text-xs hover:text-blue-900 dark:hover:text-white cursor-pointer"
                  >
                    Hapus Filter Legenda
                  </button>
                </div>
              )}

              {/* 3. High Fidelity Spreadsheet Table */}
              <TicketTable 
                tickets={finalFilteredTickets} 
                onEditTicket={(t) => {
                  setActiveTicket(t);
                  setIsTicketModalOpen(true);
                }}
                onAddTicket={() => {
                  setActiveTicket(null);
                  setIsTicketModalOpen(true);
                }}
                onResetDatabase={handleResetDatabase}
                dateRange={dateRange}
                onChangeDateRange={setDateRange}
              />

              {/* Easy-setup footer banner card */}
              <div className={`p-6 rounded-2xl ${glassClass} flex flex-col md:flex-row items-center justify-between gap-4 no-print text-center md:text-left`}>
                <div>
                  <h4 className={`font-bold ${darkMode ? "text-white" : "text-slate-805"}`}>Butuh menyinkronkan data dari Spreadsheet eksternal?</h4>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Gunakan kode Google Apps Script eksklusif yang siap pakai untuk mengimpor data spreadsheet Anda secara instan.</p>
                </div>
                <button
                  onClick={() => setIsGuideOpen(true)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl active:scale-95 transition-all text-sm shadow-md cursor-pointer"
                >
                  Panduan Setup & Apps Script GS
                </button>
              </div>
            </>
          )}
        </div>
      </main>

      {/* Notifications Drawer (Bell Drawer triggered from Header) */}
      {isNotifDrawerOpen && (
        <aside className="fixed inset-y-0 right-0 z-40 w-full sm:w-96 no-print">
          <NotificationPanel 
            notifications={notifications}
            webhookLogs={webhookLogs}
            onReadAll={handleMarkNotificationsAsRead}
            onClearAll={handleClearNotifications}
            onClose={() => setIsNotifDrawerOpen(false)}
          />
        </aside>
      )}

      {/* Detail or Add Ticket Modal */}
      <TicketModal 
        ticket={activeTicket}
        isOpen={isTicketModalOpen}
        onClose={() => setIsTicketModalOpen(false)}
        onSave={handleSaveTicket}
        latestId={latestTicketId}
      />

    </div>
  );
}
