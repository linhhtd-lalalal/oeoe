// =====================================================================
// js/ui.js - Thành phần giao diện dùng chung: Modal, Toast, Badge, QR, PDF
// =====================================================================
window.FSSC_UI = (() => {
  const I18N = window.FSSC_I18N;

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(message, type = "info") {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 4500);
  }

  function statusBadge(status) {
    const label = I18N.statusNames[status] || status;
    return `<span class="badge badge-${escapeHtml(status)}">${escapeHtml(label)}</span>`;
  }

  function programBadge(status) {
    const label = I18N.programStatusNames[status] || status;
    return `<span class="badge badge-${escapeHtml(status)}">${escapeHtml(label)}</span>`;
  }

  function renderStepper(type, currentStatus) {
    const flows = {
      course_reg: ["pending", "received", "confirmed", "completed"],
      event_reg: ["pending", "received", "confirmed", "completed"],
      job_apply: ["pending", "received", "reviewing", "suitable", "completed"],
      counsel: ["pending", "received", "confirmed", "completed"],
      support: ["pending", "received", "reviewing", "approved", "completed"]
    };
    const steps = flows[type] || ["pending", "received", "completed"];
    const currentIdx = steps.indexOf(currentStatus);

    const chips = steps.map((st, idx) => {
      let cls = "step-chip";
      if (currentStatus === st) {
        cls += " current";
      } else if (currentIdx > idx) {
        cls += " done";
      }
      return `<span class="${cls}">${escapeHtml(I18N.statusNames[st] || st)}</span>`;
    });

    if (currentStatus === "waitlisted" || currentStatus === "rejected" || currentStatus === "cancelled") {
      chips.push(`<span class="step-chip ${currentStatus === "rejected" ? "rejected" : "current"}">${escapeHtml(I18N.statusNames[currentStatus])}</span>`);
    }
    return `<div class="stepper" aria-label="Tiến độ xử lý">${chips.join("")}</div>`;
  }

  function openModal({ title, bodyHtml, footerButtons = [], onMount }) {
    const backdrop = document.getElementById("modal-backdrop");
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");
    const footerEl = document.getElementById("modal-footer");

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    footerEl.innerHTML = "";

    footerButtons.forEach((btnCfg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn ${btnCfg.className || "btn-outline"}`;
      btn.textContent = btnCfg.label;
      btn.addEventListener("click", () => {
        if (btnCfg.onClick) btnCfg.onClick({ close: closeModal, bodyEl });
      });
      footerEl.appendChild(btn);
    });

    backdrop.classList.remove("hidden");
    if (onMount) onMount({ bodyEl, close: closeModal });
  }

  function closeModal() {
    const backdrop = document.getElementById("modal-backdrop");
    backdrop.classList.add("hidden");
    document.getElementById("modal-body").innerHTML = "";
    document.getElementById("modal-footer").innerHTML = "";
  }

  // Tạo tệp PDF hợp lệ tối giản để demo và xem trực tiếp
  function createSamplePdfDataUrl(docLabel, ownerName) {
    const safeAscii = (s) => String(s || "").replace(/[^\x20-\x7E]/g, "?");
    const line1 = safeAscii(`FSSC FTU - ${docLabel}`);
    const line2 = safeAscii(`Student: ${ownerName}`);
    const line3 = safeAscii(`Demo PDF Document - Verified Format`);
    const content = `BT /F1 14 Tf 50 750 Td (${line1}) Tj 0 -24 Td (${line2}) Tj 0 -24 Td (${line3}) Tj ET`;
    const pdf = [
      "%PDF-1.4",
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
      `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj`,
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
      "xref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000400 00000 n \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n468\n%%EOF"
    ].join("\n");
    const encoded = btoa(unescape(encodeURIComponent(pdf)));
    return `data:application/pdf;base64,${encoded}`;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Không thể đọc tệp đã chọn."));
      reader.readAsDataURL(file);
    });
  }

  function openPdfPreviewModal(fileUrl, docTitle) {
    const isDataOrBlob = fileUrl && (fileUrl.startsWith("data:application/pdf") || fileUrl.startsWith("blob:"));
    const bodyHtml = isDataOrBlob
      ? `<iframe src="${escapeHtml(fileUrl)}" title="${escapeHtml(docTitle)}" class="pdf-frame"></iframe>`
      : `<div class="alert alert-info">
           <p><strong>${escapeHtml(docTitle)}</strong></p>
           <p>Đường dẫn tệp mẫu: <a href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(fileUrl)}</a></p>
           <p style="margin-bottom:0;">Đây là liên kết minh họa từ dữ liệu mẫu ban đầu. Các tệp PDF bạn tải lên từ biểu mẫu sẽ hiển thị trực tiếp ngay tại đây.</p>
         </div>`;

    openModal({
      title: `Xem tài liệu: ${docTitle}`,
      bodyHtml,
      footerButtons: [
        ...(isDataOrBlob ? [] : [{
          label: "Mở liên kết",
          className: "btn-primary",
          onClick: () => window.open(fileUrl, "_blank", "noopener,noreferrer")
        }]),
        { label: I18N.common.close, className: "btn-outline", onClick: ({ close }) => close() }
      ]
    });
  }

  function renderSampleQrSvg(seedText) {
    const size = 21;
    const cell = 7;
    let hash = 0;
    for (let i = 0; i < seedText.length; i++) {
      hash = ((hash << 5) - hash + seedText.charCodeAt(i)) | 0;
    }
    const rects = [];
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        let filled = false;
        if (isFinder(r, c)) {
          const lr = r >= size - 7 ? r - (size - 7) : r;
          const lc = c >= size - 7 ? c - (size - 7) : c;
          filled = lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
        } else {
          filled = ((hash + r * 31 + c * 17) & 3) === 0;
        }
        if (filled) {
          rects.push(`<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="var(--navy)" />`);
        }
      }
    }
    const dim = size * cell;
    return `<svg class="qr-svg" width="${dim}" height="${dim}" viewBox="0 0 ${dim} ${dim}" role="img" aria-label="Mã QR thanh toán mẫu">${rects.join("")}</svg>`;
  }

  // Gắn sự kiện đóng modal qua nút X, click nền hoặc phím Escape
  document.addEventListener("DOMContentLoaded", () => {
    const closeBtn = document.getElementById("modal-close-btn");
    const backdrop = document.getElementById("modal-backdrop");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && !backdrop.classList.contains("hidden")) {
        closeModal();
      }
    });
  });

  return {
    escapeHtml,
    toast,
    statusBadge,
    programBadge,
    renderStepper,
    openModal,
    closeModal,
    createSamplePdfDataUrl,
    readFileAsDataUrl,
    openPdfPreviewModal,
    renderSampleQrSvg
  };
})();
