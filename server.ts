/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { Ticket, WebhookLog, AppNotification } from "./src/types.js";

// Multi-environment directory helper
let currentDirname = "";
// @ts-ignore
if (typeof __dirname !== "undefined") {
  // @ts-ignore
  currentDirname = __dirname;
} else {
  currentDirname = path.dirname(fileURLToPath(import.meta.url));
}

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Semicolon-separated values representation of initial database
const csvRawData = `ITS-001;Cannot login to VPN;Incident;High;Resolved;Budi Santoso;Andi Wijaya;Finance;Network;VPN;2026-05-01;2026-05-01;2026-05-01;2026-05-01;No;3;User unable to connect to corporate VPN after password reset;Reset VPN credentials and cleared cache. Issue resolved.;vpn,network,login;Sprint 12
ITS-002;Laptop running very slow;Incident;Medium;In Progress;Sari Dewi;Rizky Pratama;Marketing;Hardware;Laptop;2026-05-02;2026-05-05;;2026-05-07;No;;Laptop takes 10+ minutes to boot, high CPU usage at idle;Investigating startup programs and malware scan in progress;laptop,performance;Sprint 12
ITS-003;Request new monitor 27 inch;Service Request;Low;Open;Hendra Kusuma;;Operations;Hardware;Monitor;2026-05-03;2026-05-03;;2026-05-10;No;;User needs additional 27-inch monitor for dual-screen setup;;hardware-request,monitor;Sprint 12
ITS-004;Email not syncing on mobile;Incident;Medium;Resolved;Dewi Rahayu;Toni Hidayat;HR;Email;Mobile Email;2026-05-03;2026-05-04;2026-05-04;2026-05-05;No;5;Outlook mobile app not syncing new emails for past 2 days;Reconfigured Exchange ActiveSync profile on iPhone. Sync restored.;email,mobile,outlook;Sprint 12
ITS-005;Access request to CRM system;Service Request;Medium;In Review;Fajar Nugroho;Lina Susanti;Sales;Access Management;Application Access;2026-05-04;2026-05-06;;2026-05-08;No;;New sales rep needs access to Salesforce CRM and reporting module;Pending approval from Sales Manager;access,crm,salesforce;Sprint 12
ITS-006;Printer on 3rd floor offline;Incident;High;Resolved;Mega Wulandari;Andi Wijaya;Accounting;Hardware;Printer;2026-05-04;2026-05-04;2026-05-04;2026-05-04;No;1;HP LaserJet on 3rd floor shows offline, all users affected;Restarted print spooler service and reconnected network printer;printer,network,offline;Sprint 12
ITS-007;Software installation - Adobe Acrobat;Service Request;Low;Open;Doni Setiawan;;Legal;Software;Installation;2026-05-05;2026-05-05;;2026-05-12;No;;Need Adobe Acrobat Pro DC for contract editing;;software,adobe,installation;Sprint 12
ITS-008;Internet connection unstable;Incident;Critical;Resolved;Rina Fitriani;Rizky Pratama;IT;Network;Internet;2026-05-05;2026-05-05;2026-05-05;2026-05-05;No;2;Entire office internet intermittent, affecting all departments;ISP outage confirmed. ISP resolved at their end. Monitoring stable.;network,internet,outage;Sprint 12
ITS-009;Reset Windows password;Incident;Medium;Resolved;Agus Hermawan;Toni Hidayat;Warehouse;Account Management;Password Reset;2026-05-06;2026-05-06;2026-05-06;2026-05-06;No;0.5;Forgot Windows login password after vacation leave;Password reset via Active Directory. User notified new temp password.;password,ad,windows;Sprint 12
ITS-010;Teams video call not working;Incident;High;In Progress;Putri Anggraini;Lina Susanti;Executive;Communication;MS Teams;2026-05-06;2026-05-07;;2026-05-07;Yes;;Video does not appear in MS Teams meetings, only audio works;Checking camera drivers and Teams permissions;teams,video,communication;Sprint 12
ITS-011;New employee onboarding setup;Service Request;High;In Progress;Budi Santoso;Andi Wijaya;HR;Onboarding;New User Setup;2026-05-07;2026-05-08;;2026-05-09;No;;Setup laptop, accounts, email, and applications for new employee starting Monday;Creating accounts in AD, O365, and installing standard software;onboarding,new-user,setup;Sprint 12
ITS-012;Excel file corrupted;Incident;High;Resolved;Sari Dewi;Rizky Pratama;Finance;Software;Microsoft Office;2026-05-07;2026-05-07;2026-05-07;2026-05-07;No;1.5;Critical quarterly report Excel file shows corruption error on open;Recovered file from SharePoint version history. Data intact.;excel,corruption,office;Sprint 12
ITS-013;Request for SSD upgrade;Service Request;Low;Open;Hendra Kusuma;;IT;Hardware;Storage;2026-05-08;2026-05-08;;2026-05-15;No;;Current HDD is full, request upgrade to 512GB SSD;;ssd,upgrade,storage;Sprint 12
ITS-014;Cannot access shared drive;Incident;Medium;Resolved;Fajar Nugroho;Toni Hidayat;Sales;Storage;Network Drive;2026-05-08;2026-05-08;2026-05-08;2026-05-09;No;2;Cannot map network drive \\server\sales after PC rebuild;Remapped drive and updated group policy permissions;network-drive,access,gpo;Sprint 12
ITS-015;Antivirus alert - suspicious file;Incident;Critical;Resolved;Mega Wulandari;Lina Susanti;Marketing;Security;Antivirus;2026-05-09;2026-05-09;2026-05-09;2026-05-09;No;1;Kaspersky flagged suspicious executable in Downloads folder;Quarantined file, ran full scan, no further threats found. File was false positive.;security,antivirus,malware;Sprint 12
ITS-016;Request standing desk;Service Request;Low;Open;Doni Setiawan;;Operations;Facilities;Ergonomics;2026-05-09;2026-05-09;;2026-05-20;No;;Request for ergonomic standing desk per doctor recommendation;;ergonomics,hardware-request,facilities;Sprint 13
ITS-017;Zoom account license needed;Service Request;Medium;In Review;Rina Fitriani;Andi Wijaya;Business Dev;Software;Licensing;2026-05-10;2026-05-11;;2026-05-14;No;;Need Zoom Pro license for external client meetings - Teams not permitted;Pending budget approval from Finance;zoom,license,video-conf;Sprint 13
ITS-018;Server room temperature alert;Incident;Critical;Resolved;Agus Hermawan;Rizky Pratama;IT;Infrastructure;Server;2026-05-10;2026-05-10;2026-05-10;2026-05-10;No;0.5;Server room DCIM monitoring shows temp above 28°C threshold;CRAC unit restarted. Temperature normalized to 22°C. Escalated to facilities.;server,temperature,infrastructure;Sprint 13
ITS-019;Keyboard and mouse not working;Incident;Medium;Resolved;Putri Anggraini;Toni Hidayat;Finance;Hardware;Peripherals;2026-05-11;2026-05-11;2026-05-11;2026-05-11;No;0.5;USB keyboard and mouse suddenly stopped responding;Replaced USB hub, devices working normally;keyboard,mouse,usb;Sprint 13
ITS-020;MFA setup for new staff;Service Request;Medium;In Progress;Budi Santoso;Lina Susanti;HR;Security;MFA;2026-05-12;2026-05-12;;2026-05-13;No;;5 new employees need Microsoft Authenticator MFA configured;Setting up MFA via Azure AD for each user account;mfa,security,azure-ad;Sprint 13`;

// Parse CSV into strongly-typed Ticket objects
function parseCsv(csvText: string): Ticket[] {
  const result: Ticket[] = [];
  const lines = csvText.trim().split("\n");
  for (const line of lines) {
    if (!line.trim() || line.startsWith("Ticket ID")) continue;
    const cols = line.split(";");
    if (cols.length < 10) continue;

    result.push({
      ticketId: cols[0] || "",
      summary: cols[1] || "",
      issueType: cols[2] || "Incident",
      priority: cols[3] || "Medium",
      status: cols[4] || "Open",
      reporter: cols[5] || "",
      assignee: cols[6] || "",
      department: cols[7] || "",
      category: cols[8] || "",
      subCategory: cols[9] || "",
      createdDate: cols[10] || "2026-05-01",
      updatedDate: cols[11] || "2026-05-01",
      resolvedDate: cols[12] || undefined,
      dueDate: cols[13] || undefined,
      slaBreach: cols[14] || "No",
      resolutionTime: cols[15] ? parseFloat(cols[15].replace(",", ".")) : undefined,
      description: cols[16] || "",
      resolutionNotes: cols[17] || undefined,
      labels: cols[18] ? cols[18].split(",").map(lbl => lbl.trim()).filter(Boolean) : [],
      sprint: cols[19] || "Backlog"
    });
  }
  return result;
}

// Global In-Memory Database
let tickets: Ticket[] = parseCsv(csvRawData);
let webhookLogs: WebhookLog[] = [];
let notifications: AppNotification[] = [
  {
    id: "notif-1",
    timestamp: new Date().toISOString(),
    title: "Sistem Terinisialisasi",
    message: "Dashboard berhasil dimuat dengan data awal 20 tiket IT Support.",
    type: "success",
    read: false
  }
];

// Simple System Password (customizable to lock down access)
let SYSTEM_PASSWORD = "admin";

// Keep track of periodic auto-simulation updates (simulates incoming appscript / sheets data edits)
setInterval(() => {
  // Let's occasionally trigger a simulation of live AppScript sync to make "Real-Time" extremely visible and awesome!
  const randomChance = Math.random();
  if (randomChance < 0.25) { // 25% chance every minute
    simulateAppScriptUpdate();
  }
}, 60000);

function createId(prefix: string = "id"): string {
  return `${prefix}-${Math.floor(Date.now() % 1000000)}-${Math.floor(Math.random() * 1000)}`;
}

// AppScript Webhook simulation to show real-time changes
function simulateAppScriptUpdate() {
  if (tickets.length === 0) return;
  
  const randTicketIndex = Math.floor(Math.random() * tickets.length);
  const ticket = { ...tickets[randTicketIndex] };
  const oldStatus = ticket.status;
  
  // Progress status randomly
  let newStatus = oldStatus;
  const statuses = ["Open", "In Progress", "In Review", "Resolved"];
  const currentIdx = statuses.indexOf(oldStatus);
  
  if (oldStatus === "Resolved") {
    // reopen or change assignee
    newStatus = "In Progress";
    ticket.resolvedDate = undefined;
  } else if (currentIdx !== -1 && currentIdx < statuses.length - 1) {
    newStatus = statuses[currentIdx + 1];
    if (newStatus === "Resolved") {
      ticket.resolvedDate = new Date().toISOString().substring(0, 10);
      ticket.resolutionTime = parseFloat((Math.random() * 5 + 0.5).toFixed(1));
    }
  }

  ticket.status = newStatus;
  ticket.updatedDate = new Date().toISOString().substring(0, 10);
  tickets[randTicketIndex] = ticket;

  // Log Webhook AppScript event
  const log: WebhookLog = {
    id: createId("log"),
    timestamp: new Date().toISOString(),
    event: "Real-Time Sheets Edit Sync (MOCK_APPSCRIPT)",
    status: "success",
    details: `AppScript synchronized cell edits. Ticket ${ticket.ticketId} updated: Status changed from ${oldStatus} to ${newStatus}.`
  };
  webhookLogs.unshift(log);
  if (webhookLogs.length > 50) webhookLogs.pop();

  // Highlight notice
  const notif: AppNotification = {
    id: createId("notif"),
    timestamp: new Date().toISOString(),
    title: `Sync Real-Time Sheets: ${ticket.ticketId}`,
    message: `Tiket [${ticket.ticketId}] "${ticket.summary}" - status diubah dari ${oldStatus} menjadi ${newStatus}.`,
    type: newStatus === "Resolved" ? "success" : "info",
    read: false
  };
  notifications.unshift(notif);
  if (notifications.length > 50) notifications.pop();
}

// API Routes

// Authenticate Session
app.post("/api/auth/login", (req, res) => {
  const { password } = req.body;
  if (password === SYSTEM_PASSWORD) {
    return res.json({ success: true, token: "session-token-established-" + Date.now() });
  }
  return res.status(401).json({ success: false, error: "Password salah!" });
});

// Update System Password
app.post("/api/auth/update-password", (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 3) {
    return res.status(400).json({ success: false, error: "Password baru harus minimal 3 karakter." });
  }
  if (oldPassword === SYSTEM_PASSWORD) {
    SYSTEM_PASSWORD = newPassword;
    return res.json({ success: true, message: "Password berhasil diperbarui!" });
  }
  return res.status(401).json({ success: false, error: "Password lama tidak cocok!" });
});

// Reset Database to Initial
app.post("/api/reset", (req, res) => {
  tickets = parseCsv(csvRawData);
  webhookLogs.unshift({
    id: createId("log"),
    timestamp: new Date().toISOString(),
    event: "RESET_DATABASE",
    status: "success",
    details: "Seluruh data di-reset kembali ke nilai bawaan 20 tiket."
  });
  notifications.unshift({
    id: createId("notif"),
    timestamp: new Date().toISOString(),
    title: "Database Di-reset",
    message: "Seluruh tiket telah diatur ulang ke kondisi bawaan (20 tiket).",
    type: "warning",
    read: false
  });
  res.json({ success: true, tickets });
});

// Retrieve tickets list
app.get("/api/tickets", (req, res) => {
  res.json({ tickets });
});

// Add or edit ticket directly
app.post("/api/tickets", (req, res) => {
  const { ticket } = req.body;
  if (!ticket || !ticket.ticketId) {
    return res.status(400).json({ error: "Data tiket tidak lengkap" });
  }

  const existingIdx = tickets.findIndex(t => t.ticketId.toUpperCase() === ticket.ticketId.toUpperCase());
  
  if (existingIdx !== -1) {
    const oldStatus = tickets[existingIdx].status;
    tickets[existingIdx] = {
      ...tickets[existingIdx],
      ...ticket,
      updatedDate: new Date().toISOString().substring(0, 10)
    };
    
    // Add activity log
    if (oldStatus !== ticket.status) {
      notifications.unshift({
        id: createId("notif"),
        timestamp: new Date().toISOString(),
        title: `Status Diperbarui: ${ticket.ticketId}`,
        message: `Tiket ${ticket.ticketId} diubah statusnya menjadi ${ticket.status}.`,
        type: "info",
        read: false
      });
    }
  } else {
    // New ticket
    const newT: Ticket = {
      ...ticket,
      ticketId: ticket.ticketId.toUpperCase(),
      createdDate: ticket.createdDate || new Date().toISOString().substring(0, 10),
      updatedDate: new Date().toISOString().substring(0, 10),
      labels: Array.isArray(ticket.labels) ? ticket.labels : []
    };
    tickets.unshift(newT);
    
    notifications.unshift({
      id: createId("notif"),
      timestamp: new Date().toISOString(),
      title: `Tiket Baru: ${newT.ticketId}`,
      message: `Tiket baru dibuat oleh ${newT.reporter}: "${newT.summary}"`,
      type: "success",
      read: false
    });
  }
  
  res.json({ success: true, tickets });
});

// AppScript Webhook Endpoint
// Google Script sends JSON payload like:
// { "event": "ROW_EDIT", "row": 5, "data": { "Ticket ID": "ITS-001", "Status": "Resolved", ... } }
// OR { "event": "SYNC_ALL", "data": [ {...}, {...} ] }
app.post("/api/webhook", (req, res) => {
  try {
    const payload = req.body;
    
    if (!payload || !payload.event) {
      // Record failed log
      const errLog: WebhookLog = {
        id: createId("log"),
        timestamp: new Date().toISOString(),
        event: "AppScript Webhook Received",
        status: "failed",
        details: "Payload tidak valid atau parameter 'event' hilang."
      };
      webhookLogs.unshift(errLog);
      return res.status(400).json({ success: false, error: "Sintaks payload Webhook salah" });
    }

    const logId = createId("log");
    
    if (payload.event === "ROW_EDIT") {
      const editData = payload.data;
      if (!editData) {
        return res.status(400).json({ success: false, error: "Data baris tidak ditemukan" });
      }

      // Map spreadsheet column keys to camelCase JSON model
      const mappedTicket: Partial<Ticket> = {
        ticketId: editData["Ticket ID"] || editData["ticketId"] || editData["ID"],
        summary: editData["Summary"] || editData["summary"] || editData["Ringkasan"],
        issueType: editData["Issue Type"] || editData["issueType"] || editData["Tipe"],
        priority: editData["Priority"] || editData["priority"] || editData["Prioritas"],
        status: editData["Status"] || editData["status"] || editData["Status"],
        reporter: editData["Reporter"] || editData["reporter"] || editData["Pelapor"],
        assignee: editData["Assignee"] || editData["assignee"] || editData["Penerima"],
        department: editData["Department"] || editData["department"] || editData["Departemen"],
        category: editData["Category"] || editData["category"] || editData["Kategori"],
        subCategory: editData["Sub-Category"] || editData["subCategory"] || editData["Sub-Kategori"],
        createdDate: editData["Created Date"] || editData["createdDate"] || new Date().toISOString().substring(0, 10),
        updatedDate: new Date().toISOString().substring(0, 10),
        resolvedDate: editData["Resolved Date"] || editData["resolvedDate"] || undefined,
        dueDate: editData["Due Date"] || editData["dueDate"] || undefined,
        slaBreach: editData["SLA Breach"] || editData["slaBreach"] || "No",
        sprint: editData["Sprint"] || editData["sprint"] || "Sprint 12",
        description: editData["Description"] || editData["description"] || "",
        resolutionNotes: editData["Resolution Notes"] || editData["resolutionNotes"] || ""
      };

      if (editData["Resolution Time (hrs)"]) {
        mappedTicket.resolutionTime = parseFloat(String(editData["Resolution Time (hrs)"]).replace(",", "."));
      }

      if (editData["Labels"]) {
        mappedTicket.labels = String(editData["Labels"]).split(",").map((l: string) => l.trim()).filter(Boolean);
      }

      if (!mappedTicket.ticketId) {
        return res.status(400).json({ success: false, error: "Ticket ID wajib diisi" });
      }

      // Check if ticket exists to update, otherwise insert
      const idx = tickets.findIndex(t => t.ticketId.toUpperCase() === mappedTicket.ticketId!.toUpperCase());
      let actionTaken = "Dibuat";
      
      if (idx !== -1) {
        tickets[idx] = { ...tickets[idx], ...mappedTicket as Ticket };
        actionTaken = "Diperbarui";
      } else {
        tickets.unshift(mappedTicket as Ticket);
      }

      // Create Success logs
      webhookLogs.unshift({
        id: logId,
        timestamp: new Date().toISOString(),
        event: "AppScript ROW_EDIT Sync",
        status: "success",
        details: `Baris di Google Sheets berhasil sinkron. Tiket ${mappedTicket.ticketId} telah ${actionTaken}.`
      });

      notifications.unshift({
        id: createId("notif"),
        timestamp: new Date().toISOString(),
        title: `Sheets Webhook Sync: ${mappedTicket.ticketId}`,
        message: `Tiket ${mappedTicket.ticketId} berhasil ${actionTaken} otomatis dari Google Sheets.`,
        type: "success",
        read: false
      });

      return res.json({ success: true, details: `Ticket ${mappedTicket.ticketId} synchronized successfully.` });

    } else if (payload.event === "SYNC_ALL") {
      // Direct array sync
      const incomingList = payload.data;
      if (!Array.isArray(incomingList)) {
        return res.status(400).json({ success: false, error: "Format sync_all data harus berupa array" });
      }

      const formattedList: Ticket[] = incomingList.map((item: any, i) => {
        return {
          ticketId: item["Ticket ID"] || item["ticketId"] || item["ID"] || `ITS-SYNC-${i}`,
          summary: item["Summary"] || item["summary"] || "",
          issueType: item["Issue Type"] || item["issueType"] || "Incident",
          priority: item["Priority"] || item["priority"] || "Medium",
          status: item["Status"] || item["status"] || "Open",
          reporter: item["Reporter"] || item["reporter"] || "",
          assignee: item["Assignee"] || item["assignee"] || "",
          department: item["Department"] || item["department"] || "",
          category: item["Category"] || item["category"] || "",
          subCategory: item["Sub-Category"] || item["subCategory"] || "",
          createdDate: item["Created Date"] || item["createdDate"] || new Date().toISOString().substring(0, 10),
          updatedDate: item["Updated Date"] || item["updatedDate"] || new Date().toISOString().substring(0, 10),
          resolvedDate: item["Resolved Date"] || item["resolvedDate"] || undefined,
          dueDate: item["Due Date"] || item["dueDate"] || undefined,
          slaBreach: item["SLA Breach"] || item["slaBreach"] || "No",
          resolutionTime: item["Resolution Time (hrs)"] ? parseFloat(String(item["Resolution Time (hrs)"]).replace(",", ".")) : undefined,
          description: item["Description"] || item["description"] || "",
          resolutionNotes: item["Resolution Notes"] || item["resolutionNotes"] || undefined,
          labels: item["Labels"] ? String(item["Labels"]).split(",").map((l: string) => l.trim()).filter(Boolean) : [],
          sprint: item["Sprint"] || item["sprint"] || "Backlog"
        };
      });

      tickets = formattedList;

      webhookLogs.unshift({
        id: logId,
        timestamp: new Date().toISOString(),
        event: "AppScript SYNC_ALL",
        status: "success",
        details: `Sinkronisasi massal berhasil. Mengimpor ${tickets.length} baris dari Google Sheets.`
      });

      notifications.unshift({
        id: createId("notif"),
        timestamp: new Date().toISOString(),
        title: "Sinkronisasi Masal Berhasil",
        message: `Menerima ${tickets.length} baris data tiket terbaru langsung dari spreadsheet Google Sheets.`,
        type: "success",
        read: false
      });

      return res.json({ success: true, importedCount: tickets.length });
    }

    res.status(400).json({ success: false, error: "Event Webhook tidak dikenali" });

  } catch (error: any) {
    console.error("Webhook processing error:", error);
    webhookLogs.unshift({
      id: createId("log"),
      timestamp: new Date().toISOString(),
      event: "Webhook Error",
      status: "failed",
      details: error?.message || "Kesalahan internal dalam memproses payload JSON."
    });
    res.status(500).json({ success: false, error: "Kesalahan internal Webhook" });
  }
});

// Retrieve system notifications and sync logs
app.get("/api/notifications", (req, res) => {
  res.json({ notifications });
});

// Mark all as read
app.post("/api/notifications/read-all", (req, res) => {
  notifications = notifications.map(n => ({ ...n, read: true }));
  res.json({ success: true, count: notifications.length });
});

// Clear notifications
app.post("/api/notifications/clear", (req, res) => {
  notifications = [];
  res.json({ success: true });
});

// Get Webhook Sync Logs
app.get("/api/webhook/logs", (req, res) => {
  res.json({ webhookLogs });
});

// Simulate ticket update via api trigger (manual refresh/polling tester)
app.post("/api/simulate-update", (req, res) => {
  simulateAppScriptUpdate();
  res.json({ success: true, tickets, notifications, webhookLogs });
});

// Vite & Static file handler
async function startAppServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startAppServer().catch((err) => {
  console.error("Gagal memulai server:", err);
});
