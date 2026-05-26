/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Ticket } from "../types.js";
import { 
  X, 
  Tag, 
  Calendar, 
  User, 
  Users, 
  Folder, 
  FileText, 
  Save, 
  CheckSquare, 
  Plus, 
  AlertCircle 
} from "lucide-react";

interface TicketModalProps {
  ticket: Ticket | null; // null means "Create New Mode"
  isOpen: boolean;
  onClose: () => void;
  onSave: (ticket: Ticket) => void;
  latestId: string; // To suggest next automatic ID, e.g. ITS-021
}

const statusOptions = ["Open", "In Progress", "In Review", "Resolved"];
const priorityOptions = ["Low", "Medium", "High", "Critical"];
const issueTypeOptions = ["Incident", "Service Request"];
const departmentOptions = [
  "IT", "Finance", "HR", "Sales", "Marketing", "Operations", 
  "Legal", "Accounting", "Executive", "Warehouse", "Business Dev"
];

const categoryOptions = ["Network", "Hardware", "Software", "Access Management", "Email", "Onboarding", "Communication", "Security", "Infrastructure", "Facilities", "Storage"];

export default function TicketModal({
  ticket,
  isOpen,
  onClose,
  onSave,
  latestId
}: TicketModalProps) {
  const isCreateMode = !ticket;

  const [form, setForm] = useState<Partial<Ticket>>({
    ticketId: "",
    summary: "",
    issueType: "Incident",
    priority: "Medium",
    status: "Open",
    reporter: "",
    assignee: "",
    department: "IT",
    category: "Network",
    subCategory: "",
    createdDate: new Date().toISOString().substring(0, 10),
    updatedDate: new Date().toISOString().substring(0, 10),
    resolvedDate: "",
    dueDate: "",
    slaBreach: "No",
    resolutionTime: undefined,
    description: "",
    resolutionNotes: "",
    labels: [],
    sprint: "Sprint 13"
  });

  const [labelInput, setLabelInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (ticket) {
      setForm({
        ...ticket,
        resolvedDate: ticket.resolvedDate || "",
        dueDate: ticket.dueDate || "",
        resolutionNotes: ticket.resolutionNotes || "",
        labels: ticket.labels || []
      });
    } else {
      // Suggest next Ticket ID automatically
      const numPart = parseInt(latestId.replace("ITS-", "")) || 20;
      const nextId = `ITS-${String(numPart + 1).padStart(3, "0")}`;
      
      setForm({
        ticketId: nextId,
        summary: "",
        issueType: "Incident",
        priority: "Medium",
        status: "Open",
        reporter: "",
        assignee: "",
        department: "IT",
        category: "Network",
        subCategory: "",
        createdDate: new Date().toISOString().substring(0, 10),
        updatedDate: new Date().toISOString().substring(0, 10),
        resolvedDate: "",
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().substring(0, 10), // + 7 days
        slaBreach: "No",
        resolutionTime: undefined,
        description: "",
        resolutionNotes: "",
        labels: [],
        sprint: "Sprint 13"
      });
    }
    setErrorMsg("");
  }, [ticket, latestId, isOpen]);

  if (!isOpen) return null;

  // Auto handle resolved states
  const handleStatusChange = (val: string) => {
    let extraPatch: Partial<Ticket> = { status: val };
    if (val === "Resolved") {
      extraPatch.resolvedDate = new Date().toISOString().substring(0, 10);
      if (!form.resolutionTime) {
        extraPatch.resolutionTime = 1.5; // default hours
      }
    } else {
      extraPatch.resolvedDate = "";
      extraPatch.resolutionTime = undefined;
    }
    setForm(prev => ({ ...prev, ...extraPatch }));
  };

  const handleAddLabel = () => {
    if (!labelInput.trim()) return;
    const cleanLabel = labelInput.trim().toLowerCase();
    if (form.labels && !form.labels.includes(cleanLabel)) {
      setForm(prev => ({ ...prev, labels: [...(prev.labels || []), cleanLabel] }));
    }
    setLabelInput("");
  };

  const handleRemoveLabel = (tag: string) => {
    setForm(prev => ({ ...prev, labels: (prev.labels || []).filter(l => l !== tag) }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ticketId || !form.summary || !form.reporter || !form.description) {
      setErrorMsg("Harap isi semua kolom wajib: ID, Ringkasan, Pelapor, dan Deskripsi.");
      return;
    }

    onSave(form as Ticket);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div 
        id="ticket-modal-container"
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-8"
      >
        {/* Head */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/10">
          <div>
            <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-blue-600/15 text-blue-600 dark:bg-blue-500/20 dark:text-blue-450 tracking-wider">
              {isCreateMode ? "Buat Baru" : "Detail Tiket / Sunting"}
            </span>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-1.5 flex items-center gap-1.5">
              {!isCreateMode && <span className="font-mono text-slate-400 dark:text-slate-550">{form.ticketId}</span>}
              {isCreateMode ? "Tiket IT Baru" : form.summary}
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-90 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form Scrollable */}
        <form onSubmit={handleFormSubmit} className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar space-y-5">
          {errorMsg && (
            <div className="p-3 text-xs md:text-sm rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 flex gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Ticket ID (only editable in create mode but with default generated value) */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Ticket ID *
              </label>
              <input
                type="text"
                value={form.ticketId}
                onChange={(e) => setForm(p => ({ ...p, ticketId: e.target.value.toUpperCase() }))}
                disabled={!isCreateMode}
                placeholder="misal: ITS-021"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed dark:bg-slate-800 text-slate-800 dark:text-white font-mono"
              />
            </div>

            {/* Issue Type */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Tipe Isu
              </label>
              <select
                value={form.issueType}
                onChange={(e) => setForm(p => ({ ...p, issueType: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                {issueTypeOptions.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary Input */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
              Ringkasan Isu *
            </label>
            <input
              type="text"
              value={form.summary}
              onChange={(e) => setForm(p => ({ ...p, summary: e.target.value }))}
              placeholder="Gambarkan kendala Anda dalam satu kalimat singkat..."
              className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Status Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                {statusOptions.map(st => (
                  <option key={st} value={st}>{st === "Resolved" ? "Resolved (Selesai)" : st}</option>
                ))}
              </select>
            </div>

            {/* Priority Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                skala Prioritas
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm(p => ({ ...p, priority: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                {priorityOptions.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Sprint */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Sprint Iterasi
              </label>
              <input
                type="text"
                value={form.sprint}
                onChange={(e) => setForm(p => ({ ...p, sprint: e.target.value }))}
                placeholder="Sprint 13"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Reporter * */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Pelapor / Reporter *
              </label>
              <input
                type="text"
                value={form.reporter}
                onChange={(e) => setForm(p => ({ ...p, reporter: e.target.value }))}
                placeholder="Nama pelapor..."
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              />
            </div>

            {/* Assignee */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                Assignee (Staf IT)
              </label>
              <input
                type="text"
                value={form.assignee}
                onChange={(e) => setForm(p => ({ ...p, assignee: e.target.value }))}
                placeholder="Diserahkan ke..."
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              />
            </div>

            {/* Department */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Departemen Pelapor
              </label>
              <select
                value={form.department}
                onChange={(e) => setForm(p => ({ ...p, department: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                {departmentOptions.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Folder className="w-3.5 h-3.5 text-slate-400" />
                Kategori Isu
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm(p => ({ ...p, category: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                {categoryOptions.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Sub-Category */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Sub-Kategori Isu
              </label>
              <input
                type="text"
                value={form.subCategory}
                onChange={(e) => setForm(p => ({ ...p, subCategory: e.target.value }))}
                placeholder="misal: VPN Connection, Mouse USB"
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Created Date */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Tanggal Terbit
              </label>
              <input
                type="date"
                value={form.createdDate}
                onChange={(e) => setForm(p => ({ ...p, createdDate: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-850 dark:text-white text-sm font-mono"
              />
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Deadline Target
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm(p => ({ ...p, dueDate: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-850 dark:text-white text-sm font-mono"
              />
            </div>

            {/* SLA Breach Indicator */}
            <div>
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                Pelanggaran SLA?
              </label>
              <select
                value={form.slaBreach}
                onChange={(e) => setForm(p => ({ ...p, slaBreach: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              >
                <option value="No">No (Aman)</option>
                <option value="Yes">Yes (Terlanggar/Overdue)</option>
              </select>
            </div>
          </div>

          {/* Description of error */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              Deskripsi Detail Kendala *
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Deskripsikan lebih dalam kronologinya..."
              className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          {/* Conditional Resolution inputs if status is Resolved */}
          {form.status === "Resolved" && (
            <div className="p-4 rounded-2xl bg-green-500/5 border border-green-500/10 dark:border-green-500/20 space-y-4">
              <h5 className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wide flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4" />
                Catatan Penyelesaian (Resolved Fields)
              </h5>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-550 mb-1">
                    Tanggal Selesai
                  </label>
                  <input
                    type="date"
                    value={form.resolvedDate}
                    onChange={(e) => setForm(p => ({ ...p, resolvedDate: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-750 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-550 mb-1">
                    Waktu Penyelesaian (Jam)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.resolutionTime || ""}
                    onChange={(e) => setForm(p => ({ ...p, resolutionTime: e.target.value ? parseFloat(e.target.value) : undefined }))}
                    placeholder="misal: 1.5"
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-750 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-550 mb-1">
                  Catatan Penyelesaian Isu / Solusi
                </label>
                <textarea
                  rows={2}
                  value={form.resolutionNotes}
                  onChange={(e) => setForm(p => ({ ...p, resolutionNotes: e.target.value }))}
                  placeholder="Langkah apa saja pemecahan masalahnya..."
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-750 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-xs"
                />
              </div>
            </div>
          )}

          {/* Tags / Labels */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              Tag / Label Penanda
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddLabel();
                  }
                }}
                placeholder="Tambah kata kunci (Tekan Enter)..."
                className="flex-1 px-4 py-2 border border-slate-200 dark:border-slate-700/80 rounded-xl bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm"
              />
              <button
                type="button"
                onClick={handleAddLabel}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl active:scale-95 transition-all text-sm shrink-0 flex items-center gap-1 font-semibold"
              >
                <Plus className="w-4 h-4" />
                Tambah
              </button>
            </div>

            {form.labels && form.labels.length > 0 && (
              <div aria-label="Selected labels" className="flex flex-wrap gap-1.5 mt-2.5">
                {form.labels.map((lbl) => (
                  <span 
                    key={lbl}
                    className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border border-slate-200/50 dark:border-slate-700/50"
                  >
                    {lbl}
                    <button
                      type="button"
                      onClick={() => handleRemoveLabel(lbl)}
                      className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-800 dark:hover:text-white"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-800/5">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-850 active:scale-95 transition-all text-sm"
          >
            Kembali
          </button>
          <button
            type="button"
            onClick={handleFormSubmit}
            className="px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 active:scale-95 transition-all text-sm flex items-center gap-1.5"
          >
            <Save className="w-4.5 h-4.5" />
            Simpan Data
          </button>
        </div>
      </div>
    </div>
  );
}
