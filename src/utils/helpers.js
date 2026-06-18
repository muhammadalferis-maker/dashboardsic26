import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import html2canvas from 'html2canvas';

// Indonesian number formatting
export function formatNumber(num) {
  if (num === null || num === undefined) return "-";
  return num.toLocaleString('id-ID');
}

export function formatShort(num) {
  if (num === null || num === undefined) return "-";
  if (Math.abs(num) >= 1e12) return (num / 1e12).toFixed(1).replace('.', ',') + " T";
  if (Math.abs(num) >= 1e9) return (num / 1e9).toFixed(1).replace('.', ',') + " M";
  if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(1).replace('.', ',') + " Jt";
  if (Math.abs(num) >= 1e3) return (num / 1e3).toFixed(1).replace('.', ',') + " Rb";
  return num.toFixed(2).replace('.', ',');
}

export function formatPercent(num) {
  if (num === null || num === undefined) return "-";
  return num.toFixed(1).replace('.', ',') + "%";
}

// Export to Excel
export function exportToExcel(data, filename = "export", sheetName = "Data") {
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([buf], { type: 'application/octet-stream' }), `${filename}.xlsx`);
}

// Export chart to PNG
export async function exportToPNG(elementId, filename = "chart") {
  const el = document.getElementById(elementId);
  if (!el) return;
  const canvas = await html2canvas(el, { backgroundColor: null, scale: 2 });
  canvas.toBlob((blob) => {
    saveAs(blob, `${filename}.png`);
  });
}

// Export to PDF
export async function exportToPDF(elementId, filename = "report", title = "Laporan") {
  const el = document.getElementById(elementId);
  if (!el) return;
  const canvas = await html2canvas(el, { scale: 2 });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF('l', 'mm', 'a4');
  const w = pdf.internal.pageSize.getWidth();
  const h = (canvas.height * w) / canvas.width;
  pdf.setFontSize(16);
  pdf.text(title, 14, 15);
  pdf.addImage(imgData, 'PNG', 0, 25, w, Math.min(h, pdf.internal.pageSize.getHeight() - 30));
  pdf.save(`${filename}.pdf`);
}

// Export table to PDF
export function exportTableToPDF(columns, rows, filename = "table", title = "Data") {
  const pdf = new jsPDF('l', 'mm', 'a4');
  pdf.setFontSize(14);
  pdf.text(title, 14, 15);
  pdf.autoTable({
    head: [columns],
    body: rows,
    startY: 25,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [26, 110, 181] }
  });
  pdf.save(`${filename}.pdf`);
}

// Import from Excel
export function importFromExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target.result, { type: 'array' });
        const result = {};
        wb.SheetNames.forEach(name => {
          result[name] = XLSX.utils.sheet_to_json(wb.Sheets[name]);
        });
        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
