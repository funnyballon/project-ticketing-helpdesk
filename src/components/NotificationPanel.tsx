/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { AppNotification, WebhookLog } from "../types.js";
import { 
  Bell, 
  Database, 
  Trash2, 
  CheckCheck, 
  X, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Clock, 
  Activity, 
  ServerCrash 
} from "lucide-react";

interface NotificationPanelProps {
  notifications: AppNotification[];
  webhookLogs: WebhookLog[];
  onReadAll: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export default function NotificationPanel({
  notifications,
  webhookLogs,
  onReadAll,
  onClearAll,
  onClose
}: NotificationPanelProps) {
  
  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-4.5 h-4.5 text-green-500" />;
      case "warning":
        return <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />;
      case "error":
        return <ServerCrash className="w-4.5 h-4.5 text-red-500" />;
      default:
        return <Info className="w-4.5 h-4.5 text-blue-500" />;
    }
  };

  const getLogBg = (status: string) => {
    return status === "success" 
      ? "border-green-500/10 bg-green-500/5 text-green-700 dark:text-green-350"
      : "border-red-500/10 bg-red-500/5 text-red-700 dark:text-red-350";
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-slate-800/80 shadow-2xl">
      {/* Header Panel */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="w-5 h-5 text-slate-700 dark:text-white" />
            {notifications.some(n => !n.read) && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
            )}
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white">Aktivitas & Notifikasi</h3>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Ops Control */}
      <div className="flex items-center justify-between px-5 py-2.5 bg-slate-50/50 dark:bg-slate-800/20 border-b border-slate-100 dark:border-slate-800/40 text-xs">
        <button 
          onClick={onReadAll}
          disabled={notifications.length === 0 || !notifications.some(n => !n.read)}
          className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
        >
          <CheckCheck className="w-3.5 h-3.5" />
          Tandai Semua Dibaca
        </button>
        <button 
          onClick={onClearAll}
          disabled={notifications.length === 0}
          className="flex items-center gap-1.5 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 font-medium disabled:opacity-45"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Bersihkan
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
        {/* Real-time Alerts Section */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5" />
            Notifikasi Push ({notifications.length})
          </h4>

          {notifications.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-400">Tidak ada notifikasi baru hari ini.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className={`p-3.5 border rounded-2xl flex gap-3 transition-colors ${
                    notif.read 
                      ? "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-350" 
                      : "bg-blue-50/20 dark:bg-blue-950/20 border-blue-100/50 dark:border-blue-900/50 text-slate-800 dark:text-white"
                  }`}
                >
                  <div className="shrink-0 mt-0.5">{getIcon(notif.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold truncate leading-tight">{notif.title}</p>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{notif.message}</p>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-2 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(notif.timestamp).toLocaleTimeString("id-ID")}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Apps Script webhook trigger logs */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5" />
            Log Sinkronisasi Webhook ({webhookLogs.length})
          </h4>

          {webhookLogs.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-400">Menunggu kiriman Webhook Google Apps Script...</p>
            </div>
          ) : (
            <div className="space-y-2.5 font-mono">
              {webhookLogs.slice(0, 15).map((log) => (
                <div 
                  key={log.id}
                  className={`p-3 border rounded-xl text-xs flex flex-col gap-1.5 ${getLogBg(log.status)}`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800 dark:text-white flex items-center gap-1 text-[11px]">
                      <Activity className="w-3.5 h-3.5" />
                      {log.event}
                    </span>
                    <span className={`px-1.5 py-0.5 text-[9px] rounded uppercase ${
                      log.status === "success" 
                        ? "bg-green-500/10 text-green-600" 
                        : "bg-red-500/10 text-red-600"
                    }`}>
                      {log.status}
                    </span>
                  </div>
                  <p className="text-[10.5px] leading-relaxed opacity-90">{log.details}</p>
                  <span className="text-[9px] text-slate-400 mt-1 self-end block">
                    {new Date(log.timestamp).toLocaleTimeString("id-ID")} ({new Date(log.timestamp).toLocaleDateString("id-ID")})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
