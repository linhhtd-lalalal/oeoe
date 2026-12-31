// =====================================================================
// js/staff.js - Giao diện và nghiệp vụ dành cho Chuyên viên FSSC
// =====================================================================
window.FSSC_STAFF = (() => {
  const I18N = window.FSSC_I18N;
  const DB = window.FSSC_DB;
  const UI = window.FSSC_UI;

  const state = {
    filterProcess: "all",
    filterStatus: "all",
    search: ""
  };

  function resetState() {
    state.filterProcess = "all";
    state.filterStatus = "all";
    state.search = "";
  }

  function getRequestTitle(r) {
    if (r.type === "course_reg") {
      const d = DB.queryOne(
        `SELECT c.course_code, c.content FROM fssc_course_registration cr JOIN fssc_course c ON c.course_id = cr.course_id WHERE cr.request_id = ?`,
        [r.request_id]
      );
      return d ? `${d.course_code} – ${d.content}` : "";
    }
    if (r.type === "job_apply") {
      const d = DB.queryOne(
        `SELECT j.position, co.company_name FROM fssc_job_application ja JOIN fssc_job j ON j.job_id = ja.job_id JOIN fssc_company co ON co.company_id = j.company_id WHERE ja.request_id = ?`,
        [r.request_id]
      );
      return d ? `${d.position} – ${d.company_name}` : "";
    }
    if (r.type === "counsel") {
      const d = DB.queryOne(
        `SELECT cq.service_type, cp.title FROM fssc_counsel_request cq JOIN fssc_counsel_program cp ON cp.program_id = cq.program_id WHERE cq.request_id = ?`,
        [r.request_id]
      );
      return d ? `${I18N.counselServiceNames[d.service_type] || d.service_type} – ${d.title}` : "";
    }
    if (r.type === "support") {
      const d = DB.queryOne(
        `SELECT sp.program_code FROM fssc_support_application sa JOIN fssc_support_program sp ON sp.program_id = sa.program_id WHERE sa.request_id = ?`,
        [r.request_id]
      );
      return d ? `Học bổng / Hỗ trợ ${d.program_code}` : "";
    }
    if (r.type === "event_reg") {
      const d = DB.queryOne(
        `SELECT e.event_code, e.content FROM fssc_event_registration er JOIN fssc_event e ON e.event_id = er.event_id WHERE er.request_id = ?`,
        [r.request_id]
      );
      return d ? `${d.event_code} – ${d.content}` : "";
    }
    return "";
  }

  function renderQueue(container) {
    const rows = DB.queryAll(`
      SELECT r.request_id, r.type, r.status, r.opened_at, r.closed_at,
             p.full_name, p.email, p.phone
      FROM fact_request r
      JOIN core_person p ON p.person_id = r.person_id
      WHERE r.type IN ('course_reg','job_apply','counsel','support','event_reg')
      ORDER BY r.opened_at DESC, r.request_id DESC
    `);

    const enriched = rows.map((r) => ({ ...r, subject: getRequestTitle(r) }));

    const filtered = enriched.filter((r) => {
      if (state.filterProcess !== "all" && r.type !== state.filterProcess) return false;
      if (state.filterStatus !== "all" && r.status !== state.filterStatus) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        const hay = `${r.full_name} ${r.email} ${r.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const processTabs = ["all", "course_reg", "job_apply", "counsel", "support", "event_reg"]
      .map((p) => {
        const label = p === "all" ? I18N.common.all : I18N.processNames[p];
        const count = p === "all" ? enriched.length : enriched.filter((x) => x.type === p).length;
        return `<button type="button" class="tab-btn ${state.filterProcess === p ? "active" : ""}" data-proc="${p}">${UI.escapeHtml(
          label
        )} (${count})</button>`;
      })
      .join("");

    const statusOpts = Object.keys(I18N.statusNames)
      .map((st) => `<option value="${st}" ${state.filterStatus === st ? "selected" : ""}>${UI.escapeHtml(I18N.statusNames[st])}</option>`)
      .join("");

    const tableRows = filtered.length
      ? filtered
          .map(
            (r) => `
          <tr>
            <td><strong>${UI.escapeHtml(r.full_name)}</strong><br/><small class="text-muted">${UI.escapeHtml(r.email)}</small></td>
            <td>${UI.escapeHtml(I18N.processNames[r.type] || r.type)}</td>
            <td>${UI.escapeHtml(r.subject)}</td>
            <td>${UI.escapeHtml(I18N.formatDateTime(r.opened_at))}</td>
            <td>${UI.statusBadge(r.status)}</td>
            <td>
              <button type="button" class="btn btn-primary btn-sm" data-open-req="${r.request_id}">Xử lý</button>
            </td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="6" class="text-muted" style="text-align:center;">${UI.escapeHtml(I18N.common.noData)}</td></tr>`;

    container.innerHTML = `
      <div class="page-header">
        <h1>${UI.escapeHtml(I18N.staff.queueTitle)}</h1>
        <p class="page-subtitle">${UI.escapeHtml(I18N.staff.queueSubtitle)}</p>
      </div>
      <div class="process-tabs" role="tablist">${processTabs}</div>
      <div class="filter-bar">
        <input id="staff-search" type="search" class="form-control" placeholder="${UI.escapeHtml(I18N.common.searchPlaceholder)}" value="${UI.escapeHtml(
          state.search
        )}" />
        <select id="staff-status-filter" class="form-control" aria-label="${UI.escapeHtml(I18N.staff.filterByStatus)}">
          <option value="all">${UI.escapeHtml(I18N.staff.filterByStatus)}: ${UI.escapeHtml(I18N.common.all)}</option>
          ${statusOpts}
        </select>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Sinh viên</th>
              <th>Quy trình</th>
              <th>Nội dung / Chương trình</th>
              <th>Ngày nộp</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    `;

    container.querySelectorAll("[data-proc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filterProcess = btn.dataset.proc;
        renderQueue(container);
      });
    });

    container.querySelector("#staff-search").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderQueue(container);
    });

    container.querySelector("#staff-status-filter").addEventListener("change", (e) => {
      state.filterStatus = e.target.value;
      renderQueue(container);
    });

    container.querySelectorAll("[data-open-req]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openProcessModal(Number(btn.dataset.openReq), () => renderQueue(container));
      });
    });
  }

  function openProcessModal(requestId, onUpdate) {
    const r = DB.queryOne(
      `SELECT r.*, p.full_name, p.email, p.phone
       FROM fact_request r
       JOIN core_person p ON p.person_id = r.person_id
       WHERE r.request_id = ?`,
      [requestId]
    );
    if (!r) return;

    const subject = getRequestTitle(r);
    const docs = DB.queryAll(`SELECT doc_type, file_url, file_format FROM fssc_document WHERE request_id = ?`, [requestId]);
    const validNext = DB.queryAll(
      `SELECT to_status FROM fssc_status_flow WHERE type = ? AND from_status = ?`,
      [r.type, r.status]
    ).map((x) => x.to_status);

    const docButtons = docs.length
      ? docs
          .map(
            (d) =>
              `<button type="button" class="btn btn-outline btn-sm" data-staff-preview="${UI.escapeHtml(d.file_url)}" data-staff-doc-title="${UI.escapeHtml(
                I18N.docTypeNames[d.doc_type] || d.doc_type
              )}">${UI.escapeHtml(I18N.common.viewFile)} (${UI.escapeHtml(I18N.docTypeNames[d.doc_type] || d.doc_type)})</button>`
          )
          .join(" ")
      : `<span class="text-muted text-sm">Không có tệp đính kèm.</span>`;

    const processSectionHtml = buildProcessActionsHtml(r);

    const nextButtonsHtml = validNext.length
      ? validNext
          .map((st) => {
            const cls = st === "rejected" || st === "cancelled" ? "btn-outline-red" : "btn-primary";
            return `<button type="button" class="btn ${cls} btn-sm" data-transition-to="${st}">${UI.escapeHtml(
              I18N.statusNames[st] || st
            )}</button>`;
          })
          .join(" ")
      : `<span class="text-muted text-sm">Đơn đã ở trạng thái cuối cùng.</span>`;

    const allStatusesOpts = Object.keys(I18N.statusNames)
      .filter((st) => st !== r.status)
      .map((st) => `<option value="${st}">${UI.escapeHtml(I18N.statusNames[st])}</option>`)
      .join("");

    UI.openModal({
      title: `${I18N.processNames[r.type]} – ${r.full_name}`,
      bodyHtml: `
        <div id="staff-modal-alert" class="alert alert-error hidden"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div><strong>${UI.escapeHtml(subject)}</strong></div>
          ${UI.statusBadge(r.status)}
        </div>
        ${UI.renderStepper(r.type, r.status)}
        <div class="meta-list meta-box">
          <div class="meta-row"><strong>Sinh viên:</strong> ${UI.escapeHtml(r.full_name)} &bull; ${UI.escapeHtml(r.email)} &bull; ${UI.escapeHtml(
            r.phone || "—"
          )}</div>
          <div class="meta-row"><strong>Ngày nộp:</strong> ${UI.escapeHtml(I18N.formatDateTime(r.opened_at))}</div>
          <div class="meta-row"><strong>Tài liệu đính kèm:</strong> ${docButtons}</div>
        </div>

        <div class="detail-section">
          <h3 style="margin-bottom:10px;">${UI.escapeHtml(I18N.staff.processActionTitle)}</h3>
          ${processSectionHtml}
        </div>

        <div class="detail-section">
          <h3 style="margin-bottom:8px;">${UI.escapeHtml(I18N.staff.statusTransitionsTitle)}</h3>
          <div class="form-inline-row" style="margin-bottom:12px;">${nextButtonsHtml}</div>
          <details class="text-muted text-sm">
            <summary style="cursor:pointer;font-weight:700;">Kiểm tra chuyển trạng thái khác (thử quy tắc)</summary>
            <div class="form-inline-row" style="margin-top:8px;">
              <select id="test-any-status" class="form-control" style="flex:1;">${allStatusesOpts}</select>
              <button id="btn-test-any-status" type="button" class="btn btn-outline btn-sm">Thử chuyển</button>
            </div>
          </details>
        </div>
      `,
      onMount: ({ bodyEl, close }) => {
        const alertBox = bodyEl.querySelector("#staff-modal-alert");
        const showError = (msg) => {
          alertBox.textContent = msg;
          alertBox.classList.remove("hidden");
          alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        };

        const refreshModal = () => {
          close();
          if (onUpdate) onUpdate();
          openProcessModal(requestId, onUpdate);
        };

        bodyEl.querySelectorAll("[data-staff-preview]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const url = btn.dataset.staffPreview;
            const title = btn.dataset.staffDocTitle;
            UI.openPdfPreviewModal(url, title);
          });
        });

        // Status transitions
        bodyEl.querySelectorAll("[data-transition-to]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const toStatus = btn.dataset.transitionTo;
            try {
              DB.runTransaction(({ execute }) => {
                execute(`UPDATE fact_request SET status = ? WHERE request_id = ?`, [toStatus, requestId]);
              });
              UI.toast(I18N.staff.statusUpdateSuccess, "success");
              refreshModal();
            } catch (err) {
              showError(err.message);
            }
          });
        });

        const testBtn = bodyEl.querySelector("#btn-test-any-status");
        if (testBtn) {
          testBtn.addEventListener("click", () => {
            const target = bodyEl.querySelector("#test-any-status").value;
            try {
              DB.runTransaction(({ execute }) => {
                execute(`UPDATE fact_request SET status = ? WHERE request_id = ?`, [target, requestId]);
              });
              UI.toast(I18N.staff.statusUpdateSuccess, "success");
              refreshModal();
            } catch (err) {
              showError(err.message);
            }
          });
        }

        bindProcessActionHandlers(r, bodyEl, showError, refreshModal);
      },
      footerButtons: [{ label: I18N.common.close, className: "btn-outline", onClick: ({ close }) => close() }]
    });
  }

  function buildProcessActionsHtml(r) {
    if (r.type === "course_reg") {
      const cr = DB.queryOne(
        `SELECT cr.*, c.fee, c.capacity,
                (SELECT COUNT(*) FROM fssc_course_registration x JOIN fact_request fr ON fr.request_id = x.request_id
                 WHERE x.course_id = cr.course_id AND fr.status IN ('confirmed','completed')) AS confirmed_count
         FROM fssc_course_registration cr
         JOIN fssc_course c ON c.course_id = cr.course_id
         WHERE cr.request_id = ?`,
        [r.request_id]
      );
      const sessions = DB.queryAll(
        `SELECT s.*, EXISTS(SELECT 1 FROM fssc_attendance a WHERE a.request_id = rs.request_id AND a.session_id = s.session_id) AS attended
         FROM fssc_registration_session rs
         JOIN fssc_course_session s ON s.session_id = rs.session_id
         WHERE rs.request_id = ?`,
        [r.request_id]
      );
      const sessionRows = sessions
        .map(
          (s) => `
        <div class="session-row">
          <span>${UI.escapeHtml(I18N.formatDateTime(s.start_at))} (${UI.escapeHtml(s.location || "Trực tuyến")})</span>
          ${
            s.attended
              ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.courseActions.attendedSession)}</span>`
              : `<button type="button" class="btn btn-outline btn-sm" data-attend-session="${s.session_id}">${UI.escapeHtml(
                  I18N.staff.courseActions.markAttendance
                )}</button>`
          }
        </div>
      `
        )
        .join("");

      return `
        <div class="meta-list">
          <div class="meta-row"><strong>Chỉ tiêu lớp:</strong> ${cr.confirmed_count} / ${cr.capacity} &bull; <strong>Học phí:</strong> ${UI.escapeHtml(
            I18N.formatCurrency(cr.fee)
          )}</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          ${
            cr.fee > 0 && !cr.payment_confirmed_at
              ? `<button type="button" class="btn btn-outline btn-sm" id="btn-course-pay">${UI.escapeHtml(I18N.staff.courseActions.confirmPayment)}</button>`
              : `<span class="badge badge-confirmed">${
                  cr.fee === 0 ? I18N.common.free : I18N.staff.courseActions.paymentDone
                }</span>`
          }
          ${
            !cr.class_assigned_at
              ? `<button type="button" class="btn btn-outline btn-sm" id="btn-course-class">${UI.escapeHtml(I18N.staff.courseActions.assignClass)}</button>`
              : `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.courseActions.classDone)}</span>`
          }
        </div>
        <div><strong>Điểm danh buổi học:</strong>${sessionRows || "<p>Chưa chọn buổi học.</p>"}</div>
      `;
    }

    if (r.type === "job_apply") {
      const reqDocs = DB.queryAll(
        `SELECT rd.doc_type FROM fssc_job_application ja JOIN fssc_job_required_doc rd ON rd.job_id = ja.job_id WHERE ja.request_id = ?`,
        [r.request_id]
      );
      const ct = DB.queryOne(`SELECT contacted_at FROM fssc_contact WHERE request_id = ?`, [r.request_id]);
      return `
        ${
          reqDocs.length
            ? `<p style="font-size:0.88rem;"><strong>Giấy tờ tin yêu cầu:</strong> ${reqDocs
                .map((d) => UI.escapeHtml(I18N.docTypeNames[d.doc_type] || d.doc_type))
                .join(", ")}</p>`
            : ""
        }
        ${
          ct
            ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.jobActions.contactedAt)}: ${UI.escapeHtml(
                I18N.formatDateTime(ct.contacted_at)
              )}</span>`
            : `<button type="button" class="btn btn-outline btn-sm" id="btn-job-contact">${UI.escapeHtml(
                I18N.staff.jobActions.recordContact
              )}</button>`
        }
      `;
    }

    if (r.type === "counsel") {
      const cq = DB.queryOne(
        `SELECT cq.*, ip.position_name FROM fssc_counsel_request cq LEFT JOIN fssc_interview_position ip ON ip.position_id = cq.position_id WHERE cq.request_id = ?`,
        [r.request_id]
      );
      const fields = DB.queryAll(
        `SELECT cf.field_name FROM fssc_counsel_field f JOIN fssc_career_field cf ON cf.field_id = f.field_id WHERE f.request_id = ?`,
        [r.request_id]
      );
      const advisors = DB.queryAll(
        `SELECT a.advisor_id, p.full_name FROM fssc_advisor a JOIN core_person p ON p.person_id = a.person_id`
      );
      const appt = DB.queryOne(`SELECT * FROM fssc_appointment WHERE request_id = ?`, [r.request_id]);

      const advOpts = advisors
        .map(
          (a) =>
            `<option value="${a.advisor_id}" ${appt && appt.advisor_id === a.advisor_id ? "selected" : ""}>${UI.escapeHtml(
              a.full_name
            )}</option>`
        )
        .join("");

      const defDate = appt ? appt.start_at.slice(0, 10) : "2027-01-18";
      const defStart = appt ? appt.start_at.slice(11, 16) : "09:00";
      const defEnd = appt ? appt.end_at.slice(11, 16) : cq.service_type === "career" ? "09:30" : "10:00";

      return `
        <div class="meta-list">
          ${fields.length ? `<div class="meta-row"><strong>Lĩnh vực quan tâm (${fields.length}):</strong> ${fields.map((f) => UI.escapeHtml(f.field_name)).join(", ")}</div>` : ""}
          ${cq.position_name ? `<div class="meta-row"><strong>Vị trí phỏng vấn thử:</strong> ${UI.escapeHtml(cq.position_name)}</div>` : ""}
          ${cq.study_year ? `<div class="meta-row"><strong>Năm học:</strong> Năm ${cq.study_year}</div>` : ""}
          ${cq.expert_question ? `<div class="meta-row"><strong>Câu hỏi sinh viên:</strong> ${UI.escapeHtml(cq.expert_question)}</div>` : ""}
        </div>
        ${
          cq.service_type === "career"
            ? `<div class="alert alert-info" style="font-size:0.84rem;">${UI.escapeHtml(I18N.staff.counselActions.careerDurationHint)}</div>`
            : ""
        }
        <div class="form-grid">
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.counselActions.assignAdvisor)}</label>
            <select id="appt-advisor" class="form-control">${advOpts}</select>
          </div>
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.counselActions.dateLabel)}</label>
            <input id="appt-date" type="date" class="form-control" value="${defDate}" />
          </div>
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.counselActions.startTimeLabel)}</label>
            <input id="appt-start" type="time" class="form-control" value="${defStart}" />
          </div>
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.counselActions.endTimeLabel)}</label>
            <input id="appt-end" type="time" class="form-control" value="${defEnd}" />
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-save-appt">${UI.escapeHtml(
            I18N.staff.counselActions.saveAppointment
          )}</button>
          ${
            appt
              ? appt.attended_at
                ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.counselActions.attendedDone)}</span>`
                : `<button type="button" class="btn btn-outline btn-sm" id="btn-appt-attend" data-appt-id="${appt.appointment_id}">${UI.escapeHtml(
                    I18N.staff.counselActions.markAttended
                  )}</button>`
              : ""
          }
        </div>
      `;
    }

    if (r.type === "support") {
      const sa = DB.queryOne(`SELECT * FROM fssc_support_application WHERE request_id = ?`, [r.request_id]);
      const units = DB.queryAll(`SELECT * FROM core_unit ORDER BY unit_id`);
      const disb = DB.queryOne(`SELECT * FROM fssc_disbursement WHERE request_id = ?`, [r.request_id]);

      const unitOpts = units
        .map(
          (u) =>
            `<option value="${u.unit_id}" ${sa.review_unit_id === u.unit_id ? "selected" : ""}>${UI.escapeHtml(u.unit_name)}</option>`
        )
        .join("");

      return `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px;">
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.supportActions.validityLabel)}</label>
            <select id="sup-valid" class="form-control">
              <option value="1" ${sa.is_valid === 1 ? "selected" : ""}>${UI.escapeHtml(I18N.staff.supportActions.validOption)}</option>
              <option value="0" ${sa.is_valid === 0 ? "selected" : ""}>${UI.escapeHtml(I18N.staff.supportActions.invalidOption)}</option>
            </select>
          </div>
          <div>
            <label class="form-label">${UI.escapeHtml(I18N.staff.supportActions.reviewUnitLabel)}</label>
            <select id="sup-unit" class="form-control">
              <option value="">-- Chọn đơn vị --</option>
              ${unitOpts}
            </select>
          </div>
        </div>
        <div class="form-group">
          <input id="sup-invalid-reason" type="text" class="form-control" placeholder="${UI.escapeHtml(
            I18N.staff.supportActions.invalidReasonPlaceholder
          )}" value="${UI.escapeHtml(sa.invalid_reason || "")}" />
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <button type="button" class="btn btn-outline btn-sm" id="btn-sup-save-valid">${UI.escapeHtml(
            I18N.staff.supportActions.saveValidity
          )}</button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-sup-approve">${UI.escapeHtml(
            I18N.staff.supportActions.approveBtn
          )}</button>
          <button type="button" class="btn btn-outline-red btn-sm" id="btn-sup-reject">${UI.escapeHtml(
            I18N.staff.supportActions.rejectBtn
          )}</button>
        </div>
        ${
          sa.decision
            ? `<div style="margin-bottom:10px;"><strong>Quyết định đã ghi:</strong> ${UI.statusBadge(sa.decision)} (${UI.escapeHtml(
                I18N.formatDateTime(sa.decided_at)
              )})</div>`
            : ""
        }
        ${
          disb
            ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.supportActions.disbursedBadge)}: ${UI.escapeHtml(
                I18N.formatCurrency(disb.amount)
              )}</span>`
            : `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                 <input id="sup-disb-amount" type="number" min="100000" step="100000" value="3000000" class="form-control" style="max-width:200px;" aria-label="${UI.escapeHtml(
                   I18N.staff.supportActions.disburseAmountLabel
                 )}" />
                 <button type="button" class="btn btn-accent btn-sm" id="btn-sup-disburse">${UI.escapeHtml(
                   I18N.staff.supportActions.disburseBtn
                 )}</button>
               </div>`
        }
      `;
    }

    if (r.type === "event_reg") {
      const er = DB.queryOne(
        `SELECT er.*, e.capacity,
                (SELECT COUNT(*) FROM fssc_event_registration x JOIN fact_request fr ON fr.request_id = x.request_id
                 WHERE x.event_id = er.event_id AND fr.status IN ('confirmed','completed')) AS confirmed_count
         FROM fssc_event_registration er
         JOIN fssc_event e ON e.event_id = er.event_id
         WHERE er.request_id = ?`,
        [r.request_id]
      );
      const ck = DB.queryOne(`SELECT checked_in_at FROM fssc_checkin WHERE request_id = ?`, [r.request_id]);

      return `
        <div class="meta-list">
          <div class="meta-row"><strong>Chỉ tiêu sự kiện:</strong> ${er.confirmed_count} / ${er.capacity}</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${
            er.eligibility_checked_at
              ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.eventActions.eligibilityDone)}</span>`
              : `<button type="button" class="btn btn-outline btn-sm" id="btn-ev-elig">${UI.escapeHtml(
                  I18N.staff.eventActions.checkEligibility
                )}</button>`
          }
          ${
            ck
              ? `<span class="badge badge-confirmed">${UI.escapeHtml(I18N.staff.eventActions.checkedInDone)} (${UI.escapeHtml(
                  I18N.formatDateTime(ck.checked_in_at)
                )})</span>`
              : `<button type="button" class="btn btn-outline btn-sm" id="btn-ev-checkin">${UI.escapeHtml(
                  I18N.staff.eventActions.checkInBtn
                )}</button>`
          }
        </div>
      `;
    }

    return "";
  }

  function bindProcessActionHandlers(r, bodyEl, showError, refreshModal) {
    if (r.type === "course_reg") {
      const payBtn = bodyEl.querySelector("#btn-course-pay");
      if (payBtn) {
        payBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_course_registration SET payment_confirmed_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                r.request_id
              ]);
            });
            UI.toast("Đã xác nhận đóng học phí.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
      const clsBtn = bodyEl.querySelector("#btn-course-class");
      if (clsBtn) {
        clsBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_course_registration SET class_assigned_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                r.request_id
              ]);
            });
            UI.toast("Đã xếp lớp cho học viên.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
      bodyEl.querySelectorAll("[data-attend-session]").forEach((btn) => {
        btn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`INSERT INTO fssc_attendance (request_id, session_id) VALUES (?, ?)`, [
                r.request_id,
                Number(btn.dataset.attendSession)
              ]);
            });
            UI.toast("Đã ghi nhận điểm danh.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      });
    } else if (r.type === "job_apply") {
      const ctBtn = bodyEl.querySelector("#btn-job-contact");
      if (ctBtn) {
        ctBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`INSERT INTO fssc_contact (request_id) VALUES (?)`, [r.request_id]);
            });
            UI.toast("Đã ghi nhận doanh nghiệp liên hệ ứng viên.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
    } else if (r.type === "counsel") {
      const saveApptBtn = bodyEl.querySelector("#btn-save-appt");
      if (saveApptBtn) {
        saveApptBtn.addEventListener("click", () => {
          const advisorId = Number(bodyEl.querySelector("#appt-advisor").value);
          const dateVal = bodyEl.querySelector("#appt-date").value;
          const startVal = bodyEl.querySelector("#appt-start").value;
          const endVal = bodyEl.querySelector("#appt-end").value;
          if (!dateVal || !startVal || !endVal) {
            showError("Vui lòng chọn đầy đủ ngày, giờ bắt đầu và giờ kết thúc.");
            return;
          }
          const startAt = `${dateVal} ${startVal}:00`;
          const endAt = `${dateVal} ${endVal}:00`;
          try {
            DB.runTransaction(({ queryOne, execute }) => {
              const existing = queryOne(`SELECT appointment_id FROM fssc_appointment WHERE request_id = ?`, [r.request_id]);
              if (existing) {
                execute(`UPDATE fssc_appointment SET advisor_id = ?, start_at = ?, end_at = ? WHERE appointment_id = ?`, [
                  advisorId,
                  startAt,
                  endAt,
                  existing.appointment_id
                ]);
              } else {
                execute(`INSERT INTO fssc_appointment (request_id, advisor_id, start_at, end_at) VALUES (?, ?, ?, ?)`, [
                  r.request_id,
                  advisorId,
                  startAt,
                  endAt
                ]);
              }
            });
            UI.toast("Đã lưu lịch hẹn tư vấn.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
      const attendBtn = bodyEl.querySelector("#btn-appt-attend");
      if (attendBtn) {
        attendBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_appointment SET attended_at = datetime('now','+7 hours') WHERE appointment_id = ?`, [
                Number(attendBtn.dataset.apptId)
              ]);
            });
            UI.toast("Đã ghi nhận sinh viên tham dự.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
    } else if (r.type === "support") {
      const saveValidBtn = bodyEl.querySelector("#btn-sup-save-valid");
      if (saveValidBtn) {
        saveValidBtn.addEventListener("click", () => {
          const isValid = Number(bodyEl.querySelector("#sup-valid").value);
          const unitVal = bodyEl.querySelector("#sup-unit").value;
          const unitId = unitVal ? Number(unitVal) : null;
          const reason = bodyEl.querySelector("#sup-invalid-reason").value.trim() || null;
          try {
            DB.runTransaction(({ execute }) => {
              execute(
                `UPDATE fssc_support_application SET is_valid = ?, invalid_reason = ?, review_unit_id = ? WHERE request_id = ?`,
                [isValid, isValid === 1 ? null : reason, isValid === 1 ? unitId : null, r.request_id]
              );
            });
            UI.toast("Đã lưu kết quả kiểm tra hồ sơ.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }

      const appBtn = bodyEl.querySelector("#btn-sup-approve");
      if (appBtn) {
        appBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_support_application SET decision = 'approved', decided_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                r.request_id
              ]);
            });
            UI.toast("Đã ghi nhận quyết định: Duyệt.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }

      const rejBtn = bodyEl.querySelector("#btn-sup-reject");
      if (rejBtn) {
        rejBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_support_application SET decision = 'rejected', decided_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                r.request_id
              ]);
            });
            UI.toast("Đã ghi nhận quyết định: Từ chối.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }

      const disbBtn = bodyEl.querySelector("#btn-sup-disburse");
      if (disbBtn) {
        disbBtn.addEventListener("click", () => {
          const amount = Number(bodyEl.querySelector("#sup-disb-amount").value);
          try {
            DB.runTransaction(({ execute }) => {
              execute(`INSERT INTO fssc_disbursement (request_id, amount, paid_at) VALUES (?, ?, datetime('now','+7 hours'))`, [
                r.request_id,
                amount
              ]);
            });
            UI.toast("Đã ghi nhận chi trả thành công.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
    } else if (r.type === "event_reg") {
      const eligBtn = bodyEl.querySelector("#btn-ev-elig");
      if (eligBtn) {
        eligBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`UPDATE fssc_event_registration SET eligibility_checked_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                r.request_id
              ]);
            });
            UI.toast("Đã xác nhận đủ điều kiện tham gia.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
      const ckBtn = bodyEl.querySelector("#btn-ev-checkin");
      if (ckBtn) {
        ckBtn.addEventListener("click", () => {
          try {
            DB.runTransaction(({ execute }) => {
              execute(`INSERT INTO fssc_checkin (request_id) VALUES (?)`, [r.request_id]);
            });
            UI.toast("Đã check-in thành công.", "success");
            refreshModal();
          } catch (err) {
            showError(err.message);
          }
        });
      }
    }
  }

  // -------------------------------------------------------------------
  // BÁO CÁO TỔNG HỢP (SR-G08 - Truy vấn GROUP BY)
  // -------------------------------------------------------------------
  function renderReports(container) {
    // Truy vấn 6 từ fssc_queries.sql
    const kpis = DB.queryAll(`
      WITH stats AS (
        SELECT type,
               COUNT(*) AS tong_don,
               SUM(CASE WHEN status IN ('confirmed','suitable','approved','completed') THEN 1 ELSE 0 END) AS don_thanh_cong,
               SUM(CASE WHEN status IN ('rejected','cancelled') THEN 1 ELSE 0 END) AS don_huy_tu_choi,
               SUM(CASE WHEN status IN ('pending','received','reviewing','waitlisted') THEN 1 ELSE 0 END) AS don_dang_xu_ly
        FROM   fact_request
        WHERE  type IN ('course_reg','job_apply','counsel','support','event_reg')
        GROUP BY type
      )
      SELECT type, tong_don, don_thanh_cong, don_dang_xu_ly, don_huy_tu_choi,
             ROUND(100.0 * don_thanh_cong / tong_don, 1) AS ti_le
      FROM   stats
      ORDER BY type
    `);

    const totals = kpis.reduce(
      (acc, r) => {
        acc.total += r.tong_don;
        acc.success += r.don_thanh_cong;
        acc.pending += r.don_dang_xu_ly;
        acc.rejected += r.don_huy_tu_choi;
        return acc;
      },
      { total: 0, success: 0, pending: 0, rejected: 0 }
    );

    // Truy vấn 7 từ fssc_queries.sql
    const capacities = DB.queryAll(`
      SELECT 'Khóa học' AS nhom,
             c.course_code AS ma,
             c.content AS ten_chuong_trinh,
             c.capacity AS chi_tieu,
             COUNT(CASE WHEN r.status IN ('confirmed','completed') THEN 1 END) AS da_xac_nhan,
             ROUND(100.0 * COUNT(CASE WHEN r.status IN ('confirmed','completed') THEN 1 END) / c.capacity, 1) AS ti_le_lap_day
      FROM   fssc_course c
      LEFT JOIN fssc_course_registration cr ON cr.course_id = c.course_id
      LEFT JOIN fact_request r              ON r.request_id = cr.request_id
      GROUP BY c.course_id
      UNION ALL
      SELECT 'Sự kiện' AS nhom,
             e.event_code AS ma,
             e.content AS ten_chuong_trinh,
             e.capacity AS chi_tieu,
             COUNT(CASE WHEN r.status IN ('confirmed','completed') THEN 1 END) AS da_xac_nhan,
             ROUND(100.0 * COUNT(CASE WHEN r.status IN ('confirmed','completed') THEN 1 END) / e.capacity, 1) AS ti_le_lap_day
      FROM   fssc_event e
      LEFT JOIN fssc_event_registration er ON er.event_id  = e.event_id
      LEFT JOIN fact_request r             ON r.request_id = er.request_id
      GROUP BY e.event_id
    `);

    // Truy vấn 4 từ fssc_queries.sql
    const supportStats = DB.queryAll(`
      SELECT sp.program_code AS ma_chuong_trinh,
             r.status AS trang_thai,
             COUNT(*) AS so_luong_don,
             COALESCE(SUM(db.amount), 0) AS tong_tien_giai_ngan
      FROM   fact_request r
      JOIN   fssc_support_application sa ON sa.request_id = r.request_id
      JOIN   fssc_support_program sp     ON sp.program_id = sa.program_id
      LEFT JOIN fssc_disbursement db     ON db.request_id = r.request_id
      WHERE  r.type = 'support'
      GROUP BY sp.program_code, r.status
    `);

    const kpiRows = kpis
      .map(
        (r) => `
      <tr>
        <td><strong>${UI.escapeHtml(I18N.processNames[r.type] || r.type)}</strong></td>
        <td>${r.tong_don}</td>
        <td>${r.don_thanh_cong}</td>
        <td>${r.don_dang_xu_ly}</td>
        <td>${r.don_huy_tu_choi}</td>
        <td><strong>${r.ti_le}%</strong></td>
      </tr>
    `
      )
      .join("");

    const capRows = capacities
      .map(
        (c) => `
      <tr>
        <td>${UI.escapeHtml(c.nhom)}</td>
        <td><strong>${UI.escapeHtml(c.ma)}</strong></td>
        <td>${UI.escapeHtml(c.ten_chuong_trinh)}</td>
        <td>${c.chi_tieu}</td>
        <td>${c.da_xac_nhan}</td>
        <td><strong>${c.ti_le_lap_day}%</strong></td>
      </tr>
    `
      )
      .join("");

    const supRows = supportStats
      .map(
        (s) => `
      <tr>
        <td><strong>${UI.escapeHtml(s.ma_chuong_trinh)}</strong></td>
        <td>${UI.statusBadge(s.trang_thai)}</td>
        <td>${s.so_luong_don}</td>
        <td><strong>${UI.escapeHtml(I18N.formatCurrency(s.tong_tien_giai_ngan, "VND", false))}</strong></td>
      </tr>
    `
      )
      .join("");

    container.innerHTML = `
      <div class="page-header">
        <h1>${UI.escapeHtml(I18N.staff.reportsTitle)}</h1>
        <p class="page-subtitle">${UI.escapeHtml(I18N.staff.reportsSubtitle)}</p>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Tổng số đơn</div>
          <div class="kpi-value">${totals.total}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Đơn thành công</div>
          <div class="kpi-value">${totals.success}</div>
        </div>
        <div class="kpi-card accent">
          <div class="kpi-label">Đang xử lý</div>
          <div class="kpi-value">${totals.pending}</div>
        </div>
        <div class="kpi-card accent">
          <div class="kpi-label">Từ chối / Đã hủy</div>
          <div class="kpi-value">${totals.rejected}</div>
        </div>
      </div>

      <h2 style="margin-bottom:10px;">${UI.escapeHtml(I18N.staff.reports.kpiTitle)}</h2>
      <div class="table-wrap" style="margin-bottom:24px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>${UI.escapeHtml(I18N.staff.reports.colProcess)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colTotal)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colSuccess)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colPending)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colRejected)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colRate)}</th>
            </tr>
          </thead>
          <tbody>${kpiRows}</tbody>
        </table>
      </div>

      <h2 style="margin-bottom:10px;">${UI.escapeHtml(I18N.staff.reports.capacityTitle)}</h2>
      <div class="table-wrap" style="margin-bottom:24px;">
        <table class="data-table">
          <thead>
            <tr>
              <th>${UI.escapeHtml(I18N.staff.reports.colGroup)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colCode)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colName)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colCapacity)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colConfirmed)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colFillRate)}</th>
            </tr>
          </thead>
          <tbody>${capRows}</tbody>
        </table>
      </div>

      <h2 style="margin-bottom:10px;">${UI.escapeHtml(I18N.staff.reports.supportTitle)}</h2>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${UI.escapeHtml(I18N.staff.reports.colProgram)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colStatus)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colCount)}</th>
              <th>${UI.escapeHtml(I18N.staff.reports.colDisbursed)}</th>
            </tr>
          </thead>
          <tbody>${supRows}</tbody>
        </table>
      </div>
    `;
  }

  return {
    resetState,
    renderQueue,
    renderReports
  };
})();
