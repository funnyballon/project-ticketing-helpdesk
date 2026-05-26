/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Copy, Check, FileCode, CheckCircle2, Terminal, Info, ExternalLink } from "lucide-react";

export default function AppScriptGuide() {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"onEdit" | "syncBulk">("onEdit");

  const originUrl = window.location.origin;
  const webhookUrl = `${originUrl}/api/webhook`;

  const appScriptOnEditCode = `/**
 * Google Apps Script - Sinkronisasi Real-Time (onEdit)
 * Salin kode ini ke bilah Ekstensi > Apps Script di Google Sheets Anda.
 * Ganti URL Webhook dengan alamat live dashboard Anda di bawah.
 */

const WEBHOOK_URL = "${webhookUrl}";

function onEdit(e) {
  var sheet = e.source.getActiveSheet();
  var range = e.range;
  var row = range.getRow();
  
  // Abaikan baris judul (Baris 1)
  if (row <= 1) return;
  
  // Ambil Header tabel halaman aktif Anda
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var rowValues = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  // Rangkak data baris menjadi payload objek JSON
  var rowData = {};
  for (var i = 0; i < headers.length; i++) {
    if (headers[i]) {
      rowData[headers[i].toString().trim()] = rowValues[i];
    }
  }
  
  var payload = {
    event: "ROW_EDIT",
    row: row,
    timestamp: new Date().toISOString(),
    data: rowData
  };
  
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  try {
    UrlFetchApp.fetch(WEBHOOK_URL, options);
  } catch (err) {
    Logger.log("Gagal mengirim data webhook: " + err.message);
  }
}`;

  const appScriptBulkCode = `/**
 * Google Apps Script - Sinkronisasi Massal Seluruh Baris
 * Salin kode ini untuk mengirim seluruh baris sheet ke Dashboard.
 * Tambahkan tombol atau jalankan fungsi 'synchronizeAllRows' dari menu editor.
 */

const WEBHOOK_URL = "${webhookUrl}";

function synchronizeAllRows() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  
  if (lastRow <= 1) {
    SpreadsheetApp.getUi().alert("Tidak ada data untuk disinkronkan.");
    return;
  }
  
  // Ambil seluruh header & data baris
  var headers = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
  var allValues = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  
  var payloadData = [];
  for (var r = 0; r < allValues.length; r++) {
    var rowValues = allValues[r];
    var rowMap = {};
    for (var c = 0; c < headers.length; c++) {
      if (headers[c]) {
        rowMap[headers[c].toString().trim()] = rowValues[c];
      }
    }
    payloadData.push(rowMap);
  }
  
  var payload = {
    event: "SYNC_ALL",
    timestamp: new Date().toISOString(),
    data: payloadData
  };
  
  var options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };
  
  try {
    var response = UrlFetchApp.fetch(WEBHOOK_URL, options);
    var responseCode = response.getResponseCode();
    if (responseCode === 200) {
      SpreadsheetApp.getUi().alert("Sukses! " + payloadData.length + " baris berhasil disinkronkan ke Dashboard.");
    } else {
      SpreadsheetApp.getUi().alert("Gagal sinkronisasi. Respon server: " + response.getContentText());
    }
  } catch (err) {
    SpreadsheetApp.getUi().alert("Kesalahan koneksi: " + err.message);
  }
}`;

  const handleCopy = () => {
    const code = activeTab === "onEdit" ? appScriptOnEditCode : appScriptBulkCode;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400">
              <FileCode className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
              Integrasi Google Apps Script
            </h3>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Hubungkan Spreadsheet Google Sheets asli Anda secara dua arah dengan dashboard ini.
          </p>
        </div>

        <div className="flex shrink-0 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl md:self-center">
          <button
            onClick={() => setActiveTab("onEdit")}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              activeTab === "onEdit"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            Trigger Real-Time (onEdit)
          </button>
          <button
            onClick={() => setActiveTab("syncBulk")}
            className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              activeTab === "syncBulk"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-white shadow-sm"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800"
            }`}
          >
            Sinkronisasi Total (Bulk)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Step-by-Step UI Card */}
        <div className="lg:col-span-5 space-y-4">
          <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Panduan Pemasangan 3-Langkah
          </h4>

          <div className="space-y-3">
            {[
              {
                step: "1",
                title: "Buka Editor Apps Script",
                desc: "Masuk ke Google Sheet Anda, klik menu Ekstensi > Apps Script di baris menu atas."
              },
              {
                step: "2",
                title: "Tempel Skrip Terintegrasi",
                desc: "Hapus editor kosong bawaan dan tempelkan kode Apps Script di panel kanan yang telah disiapkan secara dinamis."
              },
              {
                step: "3",
                title: "Simpan & Edit Data",
                desc: activeTab === "onEdit" 
                  ? "Klik ikon simpan. Setiap kali Anda mengubah data baris di Google Sheets, perubahan tersebut langsung didorong ke dashboard ini!"
                  : "Buat tombol gambar atau klik jalankan fungsi 'synchronizeAllRows' untuk mengirimkan ribuan baris data seketika."
              }
            ].map((item, index) => (
              <div key={index} className="flex gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/20">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 text-sm font-bold shrink-0">
                  {item.step}
                </div>
                <div>
                  <h6 className="text-sm font-bold text-slate-800 dark:text-white">{item.title}</h6>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-200/50 dark:border-blue-500/20 text-xs leading-relaxed text-blue-700 dark:text-blue-400 flex gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Kunci Sinkronisasi:</strong> Pastikan nama header kolom di baris pertama Google Sheets Anda persis sama dengan dataset awal agar parser webhook memetakan kolom secara presisi! (Contoh: "Ticket ID", "Summary", "Priority", "Status", dll).
            </div>
          </div>
        </div>

        {/* Dynamic Code Block Card */}
        <div className="lg:col-span-7 flex flex-col h-full min-h-[350px]">
          <div className="flex items-center justify-between px-4 py-3 bg-slate-800 dark:bg-slate-950 text-slate-200 rounded-t-2xl border-b border-slate-700/50">
            <div className="flex items-center gap-2 text-xs font-mono">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>{activeTab === "onEdit" ? "Code.gs (Real-Time)" : "BulkSync.gs"}</span>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-700/50 dark:bg-slate-900 rounded-lg active:scale-95 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-400" />
                  <span className="text-green-400 font-semibold">Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Kode</span>
                </>
              )}
            </button>
          </div>

          <div className="relative flex-1 p-4 bg-slate-900 dark:bg-slate-950 rounded-b-2xl overflow-auto border-t-0 font-mono text-xs text-slate-300 leading-relaxed custom-scrollbar max-h-[460px]">
            <pre className="whitespace-pre-wrap word-break">
              {activeTab === "onEdit" ? appScriptOnEditCode : appScriptBulkCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
