// =====================================================================
// js/student.js - Giao diện và nghiệp vụ dành cho Sinh viên (5 quy trình)
// =====================================================================
window.FSSC_STUDENT = (() => {
  const I18N = window.FSSC_I18N;
  const DB = window.FSSC_DB;
  const UI = window.FSSC_UI;

  const state = {
    activeTab: "course_reg",
    search: "",
    jobIndustry: "",
    savedOnly: false
  };

  function resetState() {
    state.activeTab = "course_reg";
    state.search = "";
    state.jobIndustry = "";
    state.savedOnly = false;
  }

  function getUnreadNotificationCount(personId) {
    const row = DB.queryOne(
      `SELECT COUNT(*) AS cnt
       FROM fssc_notification n
       JOIN fact_request r ON r.request_id = n.request_id
       WHERE r.person_id = ?
         AND r.type IN ('course_reg','job_apply','counsel','support','event_reg')`,
      [personId]
    );
    return row ? row.cnt : 0;
  }

  function renderExplore(container, currentUser, onAfterAction) {
    const tabs = ["course_reg", "job_apply", "counsel", "support", "event_reg"];
    const tabButtons = tabs
      .map(
        (t) =>
          `<button type="button" class="tab-btn ${state.activeTab === t ? "active" : ""}" data-tab="${t}">${UI.escapeHtml(
            I18N.processNames[t]
          )}</button>`
      )
      .join("");

    container.innerHTML = `
      <div class="page-header">
        <h1>${UI.escapeHtml(I18N.student.exploreTitle)}</h1>
        <p class="page-subtitle">${UI.escapeHtml(I18N.student.exploreSubtitle)}</p>
      </div>
      <div class="process-tabs" role="tablist">${tabButtons}</div>
      <div id="student-explore-content"></div>
    `;

    container.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.dataset.tab;
        state.search = "";
        renderExplore(container, currentUser, onAfterAction);
      });
    });

    const contentEl = document.getElementById("student-explore-content");
    switch (state.activeTab) {
      case "course_reg":
        renderCourseList(contentEl, currentUser, onAfterAction);
        break;
      case "job_apply":
        renderJobList(contentEl, currentUser, onAfterAction);
        break;
      case "counsel":
        renderCounselPrograms(contentEl, currentUser, onAfterAction);
        break;
      case "support":
        renderSupportPrograms(contentEl, currentUser, onAfterAction);
        break;
      case "event_reg":
        renderEventList(contentEl, currentUser, onAfterAction);
        break;
    }
  }

  // -------------------------------------------------------------------
  // A. KHÓA HỌC (course_reg)
  // -------------------------------------------------------------------
  function renderCourseList(el, currentUser, onAfterAction) {
    const courses = DB.queryAll(`
      SELECT c.*, u.unit_name,
             (SELECT COUNT(*)
              FROM fssc_course_registration cr
              JOIN fact_request r ON r.request_id = cr.request_id
              WHERE cr.course_id = c.course_id AND r.status IN ('confirmed','completed')) AS confirmed_count
      FROM fssc_course c
      JOIN core_unit u ON u.unit_id = c.organizer_unit_id
      ORDER BY c.course_id
    `);

    const cards = courses
      .map((c) => {
        const sessions = DB.queryAll(
          `SELECT * FROM fssc_course_session WHERE course_id = ? ORDER BY start_at`,
          [c.course_id]
        );
        const sessionHtml = sessions
          .map((s) => {
            const place = s.location ? s.location : "Học trực tuyến";
            return `<div>• ${UI.escapeHtml(I18N.formatDateTime(s.start_at))} – ${UI.escapeHtml(
              s.end_at.slice(11, 16)
            )} (${UI.escapeHtml(place)})</div>`;
          })
          .join("");

        return `
          <article class="card program-card">
            <div class="card-header-row">
              <div>
                <div class="card-code">${UI.escapeHtml(c.course_code)}</div>
                <h3>${UI.escapeHtml(c.content)}</h3>
              </div>
              ${UI.programBadge(c.status)}
            </div>
            <div class="meta-list">
              <div class="meta-row"><strong>Đối tượng:</strong> ${UI.escapeHtml(c.audience)}</div>
              <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.feeLabel)}:</strong> ${UI.escapeHtml(
                I18N.formatCurrency(c.fee)
              )}</div>
              <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.capacityLabel)}:</strong> ${c.confirmed_count} / ${c.capacity} học viên</div>
              <div class="meta-row"><strong>Lịch học:</strong>${sessionHtml || " Đang cập nhật"}</div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-register-course="${c.course_id}">
                ${UI.escapeHtml(I18N.student.registerCourse)}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    el.innerHTML = `<div class="grid-cards">${cards}</div>`;

    el.querySelectorAll("[data-register-course]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const courseId = Number(btn.dataset.registerCourse);
        openCourseRegisterModal(courseId, currentUser, onAfterAction);
      });
    });
  }

  function openCourseRegisterModal(courseId, currentUser, onAfterAction) {
    const course = DB.queryOne(`SELECT * FROM fssc_course WHERE course_id = ?`, [courseId]);
    const sessions = DB.queryAll(`SELECT * FROM fssc_course_session WHERE course_id = ? ORDER BY start_at`, [courseId]);

    const sessionOptions = sessions
      .map((s) => {
        const place = s.location || s.online_link || "Trực tuyến";
        return `
          <label class="checkbox-item">
            <input type="checkbox" name="session_id" value="${s.session_id}" checked />
            <span>${UI.escapeHtml(I18N.formatDateTime(s.start_at))} – ${UI.escapeHtml(s.end_at.slice(11, 16))}<br/><small>${UI.escapeHtml(place)}</small></span>
          </label>
        `;
      })
      .join("");

    UI.openModal({
      title: `Đăng ký khóa học: ${course.content}`,
      bodyHtml: `
        <div id="modal-error-box" class="alert alert-error hidden"></div>
        <p><strong>Mã khóa:</strong> ${UI.escapeHtml(course.course_code)} &bull; <strong>Học phí:</strong> ${UI.escapeHtml(
          I18N.formatCurrency(course.fee)
        )}</p>
        <div class="form-group">
          <label class="form-label">${UI.escapeHtml(I18N.student.selectSessionLabel)}</label>
          <div class="checkbox-list">${sessionOptions || "<p>Chưa có buổi học.</p>"}</div>
        </div>
        ${
          course.fee > 0
            ? `<div class="alert alert-info">Khóa học có thu phí. Sau khi gửi đơn, bạn có thể quét mã QR thanh toán trong mục Đơn & Thông báo của tôi.</div>`
            : ""
        }
      `,
      footerButtons: [
        { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.common.submit,
          className: "btn-accent",
          onClick: ({ close, bodyEl }) => {
            const errBox = bodyEl.querySelector("#modal-error-box");
            const selectedSessions = Array.from(bodyEl.querySelectorAll('input[name="session_id"]:checked')).map((el) =>
              Number(el.value)
            );
            if (sessions.length > 0 && selectedSessions.length === 0) {
              errBox.textContent = "Vui lòng chọn ít nhất một buổi học để tham gia.";
              errBox.classList.remove("hidden");
              return;
            }
            try {
              DB.runTransaction(({ execute }) => {
                const res = execute(
                  `INSERT INTO fact_request (person_id, unit_id, term, type, status) VALUES (?, 1, '2026-1', 'course_reg', 'pending')`,
                  [currentUser.person_id]
                );
                const reqId = res.lastInsertRowId;
                execute(`INSERT INTO fssc_course_registration (request_id, course_id) VALUES (?, ?)`, [reqId, courseId]);
                for (const sid of selectedSessions) {
                  execute(`INSERT INTO fssc_registration_session (request_id, session_id) VALUES (?, ?)`, [reqId, sid]);
                }
              });
              close();
              UI.toast(I18N.student.submitSuccess, "success");
              if (onAfterAction) onAfterAction();
            } catch (err) {
              errBox.textContent = err.message;
              errBox.classList.remove("hidden");
            }
          }
        }
      ]
    });
  }

  // -------------------------------------------------------------------
  // B. ỨNG TUYỂN QUA CAREERHUB (job_apply)
  // -------------------------------------------------------------------
  function renderJobList(el, currentUser, onAfterAction) {
    const industries = DB.queryAll(`SELECT DISTINCT industry FROM fssc_job ORDER BY industry`).map((r) => r.industry);
    const jobs = DB.queryAll(
      `SELECT v.*, j.requirements, j.description, j.location, j.employment_type,
              EXISTS(SELECT 1 FROM fssc_saved_job s WHERE s.person_id = ? AND s.job_id = v.job_id) AS is_saved
       FROM v_job_listing v
       JOIN fssc_job j ON j.job_id = v.job_id
       ORDER BY CASE v.display_status WHEN 'open' THEN 0 ELSE 1 END, v.deadline`,
      [currentUser.person_id]
    );

    const filtered = jobs.filter((j) => {
      if (state.jobIndustry && j.industry !== state.jobIndustry) return false;
      if (state.savedOnly && !j.is_saved) return false;
      if (state.search) {
        const q = state.search.toLowerCase();
        const hay = `${j.position} ${j.company_name} ${j.industry} ${j.requirements}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const industryOpts = industries
      .map((ind) => `<option value="${UI.escapeHtml(ind)}" ${state.jobIndustry === ind ? "selected" : ""}>${UI.escapeHtml(ind)}</option>`)
      .join("");

    const cards = filtered.length
      ? filtered
          .map((j) => {
            const salary =
              j.salary_min || j.salary_max
                ? `${I18N.formatCurrency(j.salary_min, j.salary_currency)} – ${I18N.formatCurrency(j.salary_max, j.salary_currency)}`
                : "Thỏa thuận";
            return `
              <article class="card program-card">
                <div class="card-header-row">
                  <div>
                    <div class="card-code">${UI.escapeHtml(j.company_name)}</div>
                    <h3>${UI.escapeHtml(j.position)}</h3>
                  </div>
                  ${UI.programBadge(j.display_status)}
                </div>
                <div class="meta-list">
                  <div class="meta-row"><strong>Ngành nghề:</strong> ${UI.escapeHtml(j.industry)}</div>
                  <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.salaryLabel)}:</strong> ${UI.escapeHtml(salary)}</div>
                  <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.deadlineLabel)}:</strong> ${UI.escapeHtml(
                    I18N.formatDate(j.deadline)
                  )}</div>
                  <div class="meta-row"><strong>Yêu cầu:</strong> ${UI.escapeHtml(j.requirements)}</div>
                  <div class="meta-row"><strong>Mô tả:</strong> ${UI.escapeHtml(j.description)}</div>
                </div>
                <div class="card-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-apply-job="${j.job_id}">
                    ${UI.escapeHtml(I18N.student.applyNow)}
                  </button>
                  <button type="button" class="btn ${j.is_saved ? "btn-outline-red" : "btn-outline"} btn-sm" data-toggle-save="${j.job_id}" data-saved="${j.is_saved}">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="${j.is_saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    ${j.is_saved ? UI.escapeHtml(I18N.student.savedJob) : UI.escapeHtml(I18N.student.saveJob)}
                  </button>
                </div>
              </article>
            `;
          })
          .join("")
      : `<div class="card"><p>${UI.escapeHtml(I18N.common.noData)}</p></div>`;

    el.innerHTML = `
      <div class="filter-bar">
        <input id="job-search" type="search" class="form-control" placeholder="${UI.escapeHtml(I18N.common.searchPlaceholder)}" value="${UI.escapeHtml(
          state.search
        )}" />
        <select id="job-industry" class="form-control" aria-label="Lọc theo ngành nghề">
          <option value="">Tất cả ngành nghề</option>
          ${industryOpts}
        </select>
        <label class="checkbox-item filter-checkbox">
          <input id="job-saved-only" type="checkbox" ${state.savedOnly ? "checked" : ""} />
          <span>${UI.escapeHtml(I18N.student.filterSavedOnly)}</span>
        </label>
      </div>
      <div class="grid-cards">${cards}</div>
    `;

    el.querySelector("#job-search").addEventListener("input", (e) => {
      state.search = e.target.value;
      renderJobList(el, currentUser, onAfterAction);
    });
    el.querySelector("#job-industry").addEventListener("change", (e) => {
      state.jobIndustry = e.target.value;
      renderJobList(el, currentUser, onAfterAction);
    });
    el.querySelector("#job-saved-only").addEventListener("change", (e) => {
      state.savedOnly = e.target.checked;
      renderJobList(el, currentUser, onAfterAction);
    });

    el.querySelectorAll("[data-toggle-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const jobId = Number(btn.dataset.toggleSave);
        const isSaved = btn.dataset.saved === "1";
        try {
          if (isSaved) {
            DB.execute(`DELETE FROM fssc_saved_job WHERE person_id = ? AND job_id = ?`, [currentUser.person_id, jobId]);
            UI.toast("Đã bỏ lưu tin tuyển dụng.", "info");
          } else {
            DB.execute(`INSERT INTO fssc_saved_job (person_id, job_id) VALUES (?, ?)`, [currentUser.person_id, jobId]);
            UI.toast("Đã lưu tin tuyển dụng vào danh sách quan tâm.", "success");
          }
          renderJobList(el, currentUser, onAfterAction);
        } catch (err) {
          UI.toast(I18N.translateError(err.message), "error");
        }
      });
    });

    el.querySelectorAll("[data-apply-job]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openJobApplyModal(Number(btn.dataset.applyJob), currentUser, onAfterAction);
      });
    });
  }

  function openJobApplyModal(jobId, currentUser, onAfterAction) {
    const job = DB.queryOne(
      `SELECT v.*, j.requirements FROM v_job_listing v JOIN fssc_job j ON j.job_id = v.job_id WHERE v.job_id = ?`,
      [jobId]
    );
    const reqDocs = DB.queryAll(`SELECT doc_type FROM fssc_job_required_doc WHERE job_id = ?`, [jobId]);
    const extraDocs = reqDocs.filter((d) => d.doc_type !== "cv");

    let uploadedCvUrl = "";
    let uploadedCvName = "";

    const extraDocFields = extraDocs
      .map(
        (d) => `
      <div class="form-group">
        <label class="form-label">${UI.escapeHtml(I18N.docTypeNames[d.doc_type] || d.doc_type)} (PDF)</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <input type="file" accept=".pdf" class="form-control" data-extra-doc="${UI.escapeHtml(d.doc_type)}" style="flex:1;" />
          <button type="button" class="btn btn-outline btn-sm" data-sample-extra="${UI.escapeHtml(d.doc_type)}">${UI.escapeHtml(
          I18N.common.useSamplePdf
        )}</button>
        </div>
        <small class="text-muted" id="extra-status-${UI.escapeHtml(d.doc_type)}"></small>
      </div>
    `
      )
      .join("");

    const extraDocUrls = {};

    UI.openModal({
      title: `Ứng tuyển: ${job.position}`,
      bodyHtml: `
        <div id="modal-error-box" class="alert alert-error hidden"></div>
        <p><strong>Doanh nghiệp:</strong> ${UI.escapeHtml(job.company_name)} &bull; <strong>Hạn nộp:</strong> ${UI.escapeHtml(
          I18N.formatDate(job.deadline)
        )}</p>
        <div class="form-group">
          <label class="form-label">${UI.escapeHtml(I18N.student.uploadCvLabel)}</label>
          <p class="text-muted text-sm" style="margin-bottom:6px;">${UI.escapeHtml(I18N.common.uploadPdfHint)}</p>
          <div class="form-inline-row">
            <input id="cv-file-input" type="file" accept=".pdf" class="form-control" style="flex:1;" />
            <button id="btn-sample-cv" type="button" class="btn btn-outline btn-sm">${UI.escapeHtml(I18N.common.useSamplePdf)}</button>
          </div>
          <div id="cv-file-status" class="text-success text-sm" style="margin-top:6px;"></div>
        </div>
        ${extraDocFields}
      `,
      onMount: ({ bodyEl }) => {
        const cvInput = bodyEl.querySelector("#cv-file-input");
        const cvStatus = bodyEl.querySelector("#cv-file-status");
        const sampleBtn = bodyEl.querySelector("#btn-sample-cv");

        cvInput.addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          uploadedCvUrl = await UI.readFileAsDataUrl(file);
          uploadedCvName = file.name;
          cvStatus.textContent = `${I18N.common.fileSelected}: ${uploadedCvName}`;
        });

        sampleBtn.addEventListener("click", () => {
          uploadedCvUrl = UI.createSamplePdfDataUrl(`CV - ${job.position}`, currentUser.full_name);
          uploadedCvName = `CV_Mau_${currentUser.person_id}.pdf`;
          cvStatus.textContent = `${I18N.common.fileSelected}: ${uploadedCvName}`;
        });

        bodyEl.querySelectorAll("[data-extra-doc]").forEach((inp) => {
          inp.addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const dt = inp.dataset.extraDoc;
            extraDocUrls[dt] = await UI.readFileAsDataUrl(file);
            bodyEl.querySelector(`#extra-status-${dt}`).textContent = `${I18N.common.fileSelected}: ${file.name}`;
          });
        });

        bodyEl.querySelectorAll("[data-sample-extra]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const dt = btn.dataset.sampleExtra;
            extraDocUrls[dt] = UI.createSamplePdfDataUrl(dt, currentUser.full_name);
            bodyEl.querySelector(`#extra-status-${dt}`).textContent = `${I18N.common.fileSelected}: ${dt}_mau.pdf`;
          });
        });
      },
      footerButtons: [
        { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.common.submit,
          className: "btn-accent",
          onClick: ({ close, bodyEl }) => {
            const errBox = bodyEl.querySelector("#modal-error-box");
            try {
              DB.runTransaction(({ execute }) => {
                const res = execute(
                  `INSERT INTO fact_request (person_id, unit_id, term, type, status) VALUES (?, 1, '2026-1', 'job_apply', 'pending')`,
                  [currentUser.person_id]
                );
                const reqId = res.lastInsertRowId;
                execute(`INSERT INTO fssc_job_application (request_id, job_id) VALUES (?, ?)`, [reqId, jobId]);
                if (uploadedCvUrl) {
                  execute(`INSERT INTO fssc_document (request_id, doc_type, file_url, file_format) VALUES (?, 'cv', ?, 'pdf')`, [
                    reqId,
                    uploadedCvUrl
                  ]);
                }
                for (const [dt, url] of Object.entries(extraDocUrls)) {
                  if (url) {
                    execute(`INSERT INTO fssc_document (request_id, doc_type, file_url, file_format) VALUES (?, ?, ?, 'pdf')`, [
                      reqId,
                      dt,
                      url
                    ]);
                  }
                }
              });
              close();
              UI.toast(I18N.student.submitSuccess, "success");
              if (onAfterAction) onAfterAction();
            } catch (err) {
              errBox.textContent = err.message;
              errBox.classList.remove("hidden");
            }
          }
        }
      ]
    });
  }

  // -------------------------------------------------------------------
  // C. TƯ VẤN NGHỀ NGHIỆP (counsel)
  // -------------------------------------------------------------------
  function renderCounselPrograms(el, currentUser, onAfterAction) {
    const programs = DB.queryAll(`SELECT * FROM fssc_counsel_program ORDER BY program_id`);
    const cards = programs
      .map(
        (p) => `
      <article class="card program-card">
        <div class="card-header-row">
          <div>
            <div class="card-code">${UI.escapeHtml(p.program_code)}</div>
            <h3>${UI.escapeHtml(p.title)}</h3>
          </div>
          ${UI.programBadge(p.publish_status)}
        </div>
        <div class="meta-list">
          <div class="meta-row"><strong>Dịch vụ hỗ trợ:</strong> Tư vấn hướng nghiệp (30 phút), Sửa CV, Sửa Cover Letter, Phỏng vấn thử.</div>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-register-counsel="${p.program_id}">
            ${UI.escapeHtml(I18N.student.registerCounsel)}
          </button>
        </div>
      </article>
    `
      )
      .join("");

    el.innerHTML = `<div class="grid-cards">${cards}</div>`;

    el.querySelectorAll("[data-register-counsel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openCounselModal(Number(btn.dataset.registerCounsel), currentUser, onAfterAction);
      });
    });
  }

  function openCounselModal(programId, currentUser, onAfterAction) {
    const program = DB.queryOne(`SELECT * FROM fssc_counsel_program WHERE program_id = ?`, [programId]);
    const positions = DB.queryAll(`SELECT * FROM fssc_interview_position ORDER BY position_id`);
    const fields = DB.queryAll(`SELECT * FROM fssc_career_field ORDER BY field_id`);

    const posOptions = positions
      .map((p) => `<option value="${p.position_id}">${UI.escapeHtml(p.position_name)}</option>`)
      .join("");

    const fieldCheckboxes = fields
      .map(
        (f) => `
      <label class="checkbox-item">
        <input type="checkbox" name="field_id" value="${f.field_id}" />
        <span>${UI.escapeHtml(f.field_name)}</span>
      </label>
    `
      )
      .join("");

    let uploadedCvUrl = "";

    UI.openModal({
      title: `Đăng ký tư vấn: ${program.title}`,
      bodyHtml: `
        <div id="modal-error-box" class="alert alert-error hidden"></div>
        <div class="form-group">
          <label class="form-label" for="counsel-service">${UI.escapeHtml(I18N.student.selectServiceLabel)}</label>
          <select id="counsel-service" class="form-control">
            <option value="career">${UI.escapeHtml(I18N.counselServiceNames.career)}</option>
            <option value="cv">${UI.escapeHtml(I18N.counselServiceNames.cv)}</option>
            <option value="cover_letter">${UI.escapeHtml(I18N.counselServiceNames.cover_letter)}</option>
            <option value="mock_interview">${UI.escapeHtml(I18N.counselServiceNames.mock_interview)}</option>
          </select>
        </div>

        <div id="counsel-fields-group" class="form-group">
          <label class="form-label">${UI.escapeHtml(I18N.student.selectFieldsLabel)}</label>
          <div class="checkbox-list">${fieldCheckboxes}</div>
        </div>

        <div id="counsel-position-group" class="form-group hidden">
          <label class="form-label" for="counsel-position">${UI.escapeHtml(I18N.student.selectPositionLabel)}</label>
          <select id="counsel-position" class="form-control">${posOptions}</select>
        </div>

        <div id="counsel-cv-group" class="form-group">
          <label class="form-label">${UI.escapeHtml(I18N.student.uploadCvLabel)}</label>
          <div class="form-inline-row">
            <input id="counsel-cv-file" type="file" accept=".pdf" class="form-control" style="flex:1;" />
            <button id="btn-sample-counsel-cv" type="button" class="btn btn-outline btn-sm">${UI.escapeHtml(I18N.common.useSamplePdf)}</button>
          </div>
          <div id="counsel-cv-status" class="text-success text-sm" style="margin-top:6px;"></div>
        </div>

        <div class="form-group">
          <label class="form-label" for="counsel-year">${UI.escapeHtml(I18N.student.studyYearLabel)}</label>
          <select id="counsel-year" class="form-control">
            <option value="1">Năm 1</option>
            <option value="2">Năm 2</option>
            <option value="3" selected>Năm 3</option>
            <option value="4">Năm 4</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="counsel-question">${UI.escapeHtml(I18N.student.questionLabel)}</label>
          <textarea id="counsel-question" class="form-control" rows="2" placeholder="Nhập nội dung bạn muốn trao đổi..."></textarea>
        </div>
      `,
      onMount: ({ bodyEl }) => {
        const serviceSel = bodyEl.querySelector("#counsel-service");
        const fieldsGrp = bodyEl.querySelector("#counsel-fields-group");
        const posGrp = bodyEl.querySelector("#counsel-position-group");

        function syncVisibility() {
          const val = serviceSel.value;
          fieldsGrp.classList.toggle("hidden", val !== "career");
          posGrp.classList.toggle("hidden", val !== "mock_interview");
        }
        serviceSel.addEventListener("change", syncVisibility);
        syncVisibility();

        const cvInput = bodyEl.querySelector("#counsel-cv-file");
        const cvStatus = bodyEl.querySelector("#counsel-cv-status");
        cvInput.addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          uploadedCvUrl = await UI.readFileAsDataUrl(file);
          cvStatus.textContent = `${I18N.common.fileSelected}: ${file.name}`;
        });
        bodyEl.querySelector("#btn-sample-counsel-cv").addEventListener("click", () => {
          uploadedCvUrl = UI.createSamplePdfDataUrl("CV Tu Van", currentUser.full_name);
          cvStatus.textContent = `${I18N.common.fileSelected}: CV_TuVan_Mau.pdf`;
        });
      },
      footerButtons: [
        { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.common.submit,
          className: "btn-accent",
          onClick: ({ close, bodyEl }) => {
            const errBox = bodyEl.querySelector("#modal-error-box");
            const serviceType = bodyEl.querySelector("#counsel-service").value;
            const positionId = serviceType === "mock_interview" ? Number(bodyEl.querySelector("#counsel-position").value) : null;
            const studyYear = Number(bodyEl.querySelector("#counsel-year").value);
            const question = bodyEl.querySelector("#counsel-question").value.trim() || null;
            const fieldIds = Array.from(bodyEl.querySelectorAll('input[name="field_id"]:checked')).map((i) => Number(i.value));

            try {
              DB.runTransaction(({ execute }) => {
                const res = execute(
                  `INSERT INTO fact_request (person_id, unit_id, term, type, status) VALUES (?, 1, '2026-1', 'counsel', 'pending')`,
                  [currentUser.person_id]
                );
                const reqId = res.lastInsertRowId;
                execute(
                  `INSERT INTO fssc_counsel_request (request_id, program_id, service_type, position_id, expert_question, study_year)
                   VALUES (?, ?, ?, ?, ?, ?)`,
                  [reqId, programId, serviceType, positionId, question, studyYear]
                );
                if (serviceType === "career") {
                  for (const fid of fieldIds) {
                    execute(`INSERT INTO fssc_counsel_field (request_id, field_id) VALUES (?, ?)`, [reqId, fid]);
                  }
                }
                if (uploadedCvUrl) {
                  execute(`INSERT INTO fssc_document (request_id, doc_type, file_url, file_format) VALUES (?, 'cv', ?, 'pdf')`, [
                    reqId,
                    uploadedCvUrl
                  ]);
                }
              });
              close();
              UI.toast(I18N.student.submitSuccess, "success");
              if (onAfterAction) onAfterAction();
            } catch (err) {
              errBox.textContent = err.message;
              errBox.classList.remove("hidden");
            }
          }
        }
      ]
    });
  }

  // -------------------------------------------------------------------
  // D. HỖ TRỢ SINH VIÊN, HỌC BỔNG (support)
  // -------------------------------------------------------------------
  function renderSupportPrograms(el, currentUser, onAfterAction) {
    const programs = DB.queryAll(`SELECT * FROM fssc_support_program ORDER BY program_id`);
    const cards = programs
      .map(
        (p) => `
      <article class="card program-card">
        <div class="card-header-row">
          <div>
            <div class="card-code">${UI.escapeHtml(p.program_code)}</div>
            <h3>Chương trình Hỗ trợ & Học bổng ${UI.escapeHtml(p.program_code)}</h3>
          </div>
          <span class="badge badge-open">Đang mở</span>
        </div>
        <div class="meta-list">
          <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.targetGroupLabel)}:</strong> ${UI.escapeHtml(p.target_group)}</div>
          <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.eligibilityLabel)}:</strong> ${UI.escapeHtml(p.eligibility)}</div>
          <div class="meta-row"><strong>Thời gian nhận:</strong> ${UI.escapeHtml(I18N.formatDate(p.open_at))} – ${UI.escapeHtml(
            I18N.formatDate(p.deadline)
          )}</div>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-apply-support="${p.program_id}">
            ${UI.escapeHtml(I18N.student.applySupport)}
          </button>
        </div>
      </article>
    `
      )
      .join("");

    el.innerHTML = `<div class="grid-cards">${cards}</div>`;

    el.querySelectorAll("[data-apply-support]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openSupportModal(Number(btn.dataset.applySupport), currentUser, onAfterAction);
      });
    });
  }

  function openSupportModal(programId, currentUser, onAfterAction) {
    const program = DB.queryOne(`SELECT * FROM fssc_support_program WHERE program_id = ?`, [programId]);
    let uploadedProofUrl = "";

    UI.openModal({
      title: `Nộp hồ sơ: ${program.program_code}`,
      bodyHtml: `
        <div id="modal-error-box" class="alert alert-error hidden"></div>
        <p><strong>Đối tượng:</strong> ${UI.escapeHtml(program.target_group)}<br/><strong>Điều kiện:</strong> ${UI.escapeHtml(
          program.eligibility
        )}</p>
        <div class="form-group">
          <label class="form-label">${UI.escapeHtml(I18N.student.uploadProofLabel)}</label>
          <div class="form-inline-row">
            <input id="support-proof-file" type="file" accept=".pdf" class="form-control" style="flex:1;" />
            <button id="btn-sample-proof" type="button" class="btn btn-outline btn-sm">${UI.escapeHtml(I18N.common.useSamplePdf)}</button>
          </div>
          <div id="support-proof-status" class="text-success text-sm" style="margin-top:6px;"></div>
        </div>
        <div class="form-group">
          <label class="checkbox-item">
            <input id="support-commitment" type="checkbox" />
            <span>${UI.escapeHtml(I18N.student.commitmentLabel)}</span>
          </label>
        </div>
      `,
      onMount: ({ bodyEl }) => {
        const inp = bodyEl.querySelector("#support-proof-file");
        const st = bodyEl.querySelector("#support-proof-status");
        inp.addEventListener("change", async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          uploadedProofUrl = await UI.readFileAsDataUrl(file);
          st.textContent = `${I18N.common.fileSelected}: ${file.name}`;
        });
        bodyEl.querySelector("#btn-sample-proof").addEventListener("click", () => {
          uploadedProofUrl = UI.createSamplePdfDataUrl(`Minh chung ${program.program_code}`, currentUser.full_name);
          st.textContent = `${I18N.common.fileSelected}: MinhChung_Mau.pdf`;
        });
      },
      footerButtons: [
        { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.common.submit,
          className: "btn-accent",
          onClick: ({ close, bodyEl }) => {
            const errBox = bodyEl.querySelector("#modal-error-box");
            const agreed = bodyEl.querySelector("#support-commitment").checked ? 1 : 0;
            try {
              DB.runTransaction(({ execute }) => {
                const res = execute(
                  `INSERT INTO fact_request (person_id, unit_id, term, type, status) VALUES (?, 1, '2026-1', 'support', 'pending')`,
                  [currentUser.person_id]
                );
                const reqId = res.lastInsertRowId;
                execute(`INSERT INTO fssc_support_application (request_id, program_id, commitment_agreed) VALUES (?, ?, ?)`, [
                  reqId,
                  programId,
                  agreed
                ]);
                if (uploadedProofUrl) {
                  execute(`INSERT INTO fssc_document (request_id, doc_type, file_url, file_format) VALUES (?, 'minh_chung', ?, 'pdf')`, [
                    reqId,
                    uploadedProofUrl
                  ]);
                }
              });
              close();
              UI.toast(I18N.student.submitSuccess, "success");
              if (onAfterAction) onAfterAction();
            } catch (err) {
              errBox.textContent = err.message;
              errBox.classList.remove("hidden");
            }
          }
        }
      ]
    });
  }

  // -------------------------------------------------------------------
  // E. NGÀY HỘI VIỆC LÀM / THAM QUAN DOANH NGHIỆP (event_reg)
  // -------------------------------------------------------------------
  function renderEventList(el, currentUser, onAfterAction) {
    const events = DB.queryAll(`
      SELECT e.*,
             (SELECT COUNT(*)
              FROM fssc_event_registration er
              JOIN fact_request r ON r.request_id = er.request_id
              WHERE er.event_id = e.event_id AND r.status IN ('confirmed','completed')) AS confirmed_count
      FROM fssc_event e
      ORDER BY e.start_at
    `);

    const cards = events
      .map(
        (ev) => `
      <article class="card program-card">
        <div class="card-header-row">
          <div>
            <div class="card-code">${UI.escapeHtml(ev.event_code)} &bull; ${UI.escapeHtml(
              I18N.eventTypeNames[ev.event_type] || ev.event_type
            )}</div>
            <h3>${UI.escapeHtml(ev.content)}</h3>
          </div>
          <span class="badge badge-open">Đang mở</span>
        </div>
        <div class="meta-list">
          <div class="meta-row"><strong>Thời gian:</strong> ${UI.escapeHtml(I18N.formatDateTime(ev.start_at))} – ${UI.escapeHtml(
            ev.end_at.slice(11, 16)
          )}</div>
          <div class="meta-row"><strong>Địa điểm:</strong> ${UI.escapeHtml(ev.location)}</div>
          <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.eligibilityLabel)}:</strong> ${UI.escapeHtml(ev.conditions)}</div>
          <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.capacityLabel)}:</strong> ${ev.confirmed_count} / ${ev.capacity} người</div>
        </div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary btn-sm" data-register-event="${ev.event_id}">
            ${UI.escapeHtml(I18N.student.registerEvent)}
          </button>
        </div>
      </article>
    `
      )
      .join("");

    el.innerHTML = `<div class="grid-cards">${cards}</div>`;

    el.querySelectorAll("[data-register-event]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const eventId = Number(btn.dataset.registerEvent);
        try {
          DB.runTransaction(({ execute }) => {
            const res = execute(
              `INSERT INTO fact_request (person_id, unit_id, term, type, status) VALUES (?, 1, '2026-1', 'event_reg', 'pending')`,
              [currentUser.person_id]
            );
            execute(`INSERT INTO fssc_event_registration (request_id, event_id) VALUES (?, ?)`, [res.lastInsertRowId, eventId]);
          });
          UI.toast(I18N.student.submitSuccess, "success");
          if (onAfterAction) onAfterAction();
        } catch (err) {
          UI.toast(err.message, "error");
        }
      });
    });
  }

  // -------------------------------------------------------------------
  // ĐƠN VÀ THÔNG BÁO CỦA TÔI (Lọc chặt theo person_id)
  // -------------------------------------------------------------------
  function renderMyRequests(container, currentUser, onAfterAction) {
    const requests = DB.queryAll(
      `SELECT r.*
       FROM fact_request r
       WHERE r.person_id = ?
         AND r.type IN ('course_reg','job_apply','counsel','support','event_reg')
       ORDER BY r.opened_at DESC, r.request_id DESC`,
      [currentUser.person_id]
    );

    const notifications = DB.queryAll(
      `SELECT n.content, n.sent_at, r.type
       FROM fssc_notification n
       JOIN fact_request r ON r.request_id = n.request_id
       WHERE r.person_id = ?
         AND r.type IN ('course_reg','job_apply','counsel','support','event_reg')
       ORDER BY n.sent_at DESC, n.notification_id DESC`,
      [currentUser.person_id]
    );

    const requestCards = requests.length
      ? requests.map((r) => renderStudentRequestCard(r)).join("")
      : `<div class="card"><p>${UI.escapeHtml(I18N.student.noRequests)}</p></div>`;

    const notificationCards = notifications.length
      ? notifications
          .map(
            (n) => `
          <div class="notification-item">
            <div class="notification-type">${UI.escapeHtml(I18N.processNames[n.type] || n.type)}</div>
            <div>${UI.escapeHtml(n.content)}</div>
            <div class="notification-time">${UI.escapeHtml(I18N.formatDateTime(n.sent_at))}</div>
          </div>
        `
          )
          .join("")
      : `<p class="text-muted">${UI.escapeHtml(I18N.student.noNotifications)}</p>`;

    container.innerHTML = `
      <div class="page-header">
        <h1>${UI.escapeHtml(I18N.student.myRequestsTitle)}</h1>
        <p class="page-subtitle">${UI.escapeHtml(I18N.student.myRequestsSubtitle)}</p>
      </div>
      <div class="split-layout">
        <section aria-label="${UI.escapeHtml(I18N.student.requestsTitle)}">
          <h2 style="margin-bottom:12px;">${UI.escapeHtml(I18N.student.requestsTitle)} (${requests.length})</h2>
          ${requestCards}
        </section>
        <aside class="card" aria-label="${UI.escapeHtml(I18N.student.notificationsTitle)}">
          <h2 style="margin-bottom:12px;">${UI.escapeHtml(I18N.student.notificationsTitle)} (${notifications.length})</h2>
          ${notificationCards}
        </aside>
      </div>
    `;

    // Attach handlers for QR Payment, PDF Preview, Feedback
    container.querySelectorAll("[data-pay-qr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openQrPaymentModal(Number(btn.dataset.payQr), () => {
          renderMyRequests(container, currentUser, onAfterAction);
          if (onAfterAction) onAfterAction();
        });
      });
    });

    container.querySelectorAll("[data-preview-url]").forEach((btn) => {
      btn.addEventListener("click", () => {
        UI.openPdfPreviewModal(btn.dataset.previewUrl, btn.dataset.previewTitle || "Tài liệu");
      });
    });

    container.querySelectorAll("[data-feedback-appt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openFeedbackModal(Number(btn.dataset.feedbackAppt), () => {
          renderMyRequests(container, currentUser, onAfterAction);
        });
      });
    });
  }

  function renderStudentRequestCard(r) {
    let title = I18N.processNames[r.type] || r.type;
    let detailsHtml = "";
    let actionsHtml = "";

    if (r.type === "course_reg") {
      const d = DB.queryOne(
        `SELECT cr.*, c.course_code, c.content, c.fee
         FROM fssc_course_registration cr
         JOIN fssc_course c ON c.course_id = cr.course_id
         WHERE cr.request_id = ?`,
        [r.request_id]
      );
      if (d) {
        title = `${d.course_code} – ${d.content}`;
        const payStatus =
          d.fee === 0
            ? I18N.common.free
            : d.payment_confirmed_at
            ? `${I18N.student.paidBadge} (${I18N.formatDateTime(d.payment_confirmed_at)})`
            : I18N.student.unpaidBadge;

        const sessions = DB.queryAll(
          `SELECT s.* FROM fssc_registration_session rs JOIN fssc_course_session s ON s.session_id = rs.session_id WHERE rs.request_id = ?`,
          [r.request_id]
        );
        const sessionTxt = sessions.map((s) => `${I18N.formatDateTime(s.start_at)} (${s.location || "Trực tuyến"})`).join("; ");

        detailsHtml = `
          <div><strong>${UI.escapeHtml(I18N.student.feeLabel)}:</strong> ${UI.escapeHtml(I18N.formatCurrency(d.fee))} &bull; <strong>Trạng thái phí:</strong> ${UI.escapeHtml(
            payStatus
          )}</div>
          ${d.class_assigned_at ? `<div><strong>Xếp lớp:</strong> ${UI.escapeHtml(I18N.student.classAssignedBadge)}</div>` : ""}
          ${sessionTxt ? `<div><strong>Buổi học:</strong> ${UI.escapeHtml(sessionTxt)}</div>` : ""}
        `;

        if (d.fee > 0 && !d.payment_confirmed_at && r.status !== "cancelled" && r.status !== "rejected") {
          actionsHtml += `<button type="button" class="btn btn-accent btn-sm" data-pay-qr="${r.request_id}">${UI.escapeHtml(
            I18N.student.payQrBtn
          )}</button>`;
        }
      }
    } else if (r.type === "job_apply") {
      const d = DB.queryOne(
        `SELECT ja.*, j.position, co.company_name,
                (SELECT contacted_at FROM fssc_contact ct WHERE ct.request_id = ja.request_id LIMIT 1) AS contacted_at
         FROM fssc_job_application ja
         JOIN fssc_job j ON j.job_id = ja.job_id
         JOIN fssc_company co ON co.company_id = j.company_id
         WHERE ja.request_id = ?`,
        [r.request_id]
      );
      if (d) {
        title = `${d.position} – ${d.company_name}`;
        detailsHtml = d.contacted_at
          ? `<div><strong>Nhà tuyển dụng đã liên hệ:</strong> ${UI.escapeHtml(I18N.formatDateTime(d.contacted_at))}</div>`
          : "";
      }
    } else if (r.type === "counsel") {
      const d = DB.queryOne(
        `SELECT cq.*, cp.title AS program_title, ip.position_name
         FROM fssc_counsel_request cq
         JOIN fssc_counsel_program cp ON cp.program_id = cq.program_id
         LEFT JOIN fssc_interview_position ip ON ip.position_id = cq.position_id
         WHERE cq.request_id = ?`,
        [r.request_id]
      );
      const appt = DB.queryOne(
        `SELECT a.*, p.full_name AS advisor_name
         FROM fssc_appointment a
         JOIN fssc_advisor ad ON ad.advisor_id = a.advisor_id
         JOIN core_person p ON p.person_id = ad.person_id
         WHERE a.request_id = ?`,
        [r.request_id]
      );
      if (d) {
        title = `${I18N.counselServiceNames[d.service_type] || d.service_type} – ${d.program_title}`;
        detailsHtml = `
          ${d.position_name ? `<div><strong>Vị trí phỏng vấn:</strong> ${UI.escapeHtml(d.position_name)}</div>` : ""}
          ${
            appt
              ? `<div><strong>${UI.escapeHtml(I18N.student.scheduleLabel)}:</strong> ${UI.escapeHtml(
                  I18N.formatDateTime(appt.start_at)
                )} – ${UI.escapeHtml(appt.end_at.slice(11, 16))} (Chuyên gia: ${UI.escapeHtml(appt.advisor_name)})</div>`
              : `<div><strong>${UI.escapeHtml(I18N.student.scheduleLabel)}:</strong> Chưa xếp lịch</div>`
          }
        `;
        if (appt && r.status === "completed") {
          const fb = DB.queryOne(`SELECT content FROM fssc_feedback WHERE appointment_id = ?`, [appt.appointment_id]);
          if (fb) {
            detailsHtml += `<div><strong>Góp ý của bạn:</strong> ${UI.escapeHtml(fb.content)}</div>`;
          } else {
            actionsHtml += `<button type="button" class="btn btn-outline btn-sm" data-feedback-appt="${appt.appointment_id}">${UI.escapeHtml(
              I18N.student.feedbackBtn
            )}</button>`;
          }
        }
      }
    } else if (r.type === "support") {
      const d = DB.queryOne(
        `SELECT sa.*, sp.program_code, u.unit_name AS review_unit_name, db.amount, db.paid_at
         FROM fssc_support_application sa
         JOIN fssc_support_program sp ON sp.program_id = sa.program_id
         LEFT JOIN core_unit u ON u.unit_id = sa.review_unit_id
         LEFT JOIN fssc_disbursement db ON db.request_id = sa.request_id
         WHERE sa.request_id = ?`,
        [r.request_id]
      );
      if (d) {
        title = `Hỗ trợ & Học bổng ${d.program_code}`;
        detailsHtml = `
          ${d.invalid_reason ? `<div class="text-danger"><strong>Lý do chưa hợp lệ:</strong> ${UI.escapeHtml(d.invalid_reason)}</div>` : ""}
          ${d.review_unit_name ? `<div><strong>Đơn vị xét duyệt:</strong> ${UI.escapeHtml(d.review_unit_name)}</div>` : ""}
          ${d.amount ? `<div><strong>Số tiền được chi trả:</strong> ${UI.escapeHtml(I18N.formatCurrency(d.amount, "VND", false))}</div>` : ""}
        `;
      }
    } else if (r.type === "event_reg") {
      const d = DB.queryOne(
        `SELECT er.*, e.event_code, e.content, e.start_at, e.location, ck.checked_in_at
         FROM fssc_event_registration er
         JOIN fssc_event e ON e.event_id = er.event_id
         LEFT JOIN fssc_checkin ck ON ck.request_id = er.request_id
         WHERE er.request_id = ?`,
        [r.request_id]
      );
      if (d) {
        title = `${d.event_code} – ${d.content}`;
        detailsHtml = `
          <div><strong>Thời gian:</strong> ${UI.escapeHtml(I18N.formatDateTime(d.start_at))} &bull; <strong>Địa điểm:</strong> ${UI.escapeHtml(
            d.location
          )}</div>
          ${d.checked_in_at ? `<div><strong>Check-in:</strong> ${UI.escapeHtml(I18N.formatDateTime(d.checked_in_at))}</div>` : ""}
        `;
      }
    }

    const docs = DB.queryAll(`SELECT doc_type, file_url FROM fssc_document WHERE request_id = ?`, [r.request_id]);
    const docButtons = docs
      .map(
        (doc) =>
          `<button type="button" class="btn btn-outline btn-sm" data-preview-url="${UI.escapeHtml(doc.file_url)}" data-preview-title="${UI.escapeHtml(
            I18N.docTypeNames[doc.doc_type] || doc.doc_type
          )}">${UI.escapeHtml(I18N.common.viewFile)} (${UI.escapeHtml(I18N.docTypeNames[doc.doc_type] || doc.doc_type)})</button>`
      )
      .join("");

    return `
      <article class="request-item">
        <div class="card-header-row">
          <div>
            <div class="card-code">${UI.escapeHtml(I18N.processNames[r.type] || r.type)}</div>
            <h3>${UI.escapeHtml(title)}</h3>
          </div>
          ${UI.statusBadge(r.status)}
        </div>
        ${UI.renderStepper(r.type, r.status)}
        <div class="meta-list">
          <div class="meta-row"><strong>${UI.escapeHtml(I18N.student.submittedAtLabel)}:</strong> ${UI.escapeHtml(
            I18N.formatDateTime(r.opened_at)
          )}${r.closed_at ? ` &bull; <strong>${UI.escapeHtml(I18N.student.closedAtLabel)}:</strong> ${UI.escapeHtml(I18N.formatDateTime(r.closed_at))}` : ""}</div>
          ${detailsHtml}
        </div>
        ${actionsHtml || docButtons ? `<div class="card-actions">${actionsHtml}${docButtons}</div>` : ""}
      </article>
    `;
  }

  function openQrPaymentModal(requestId, onDone) {
    const info = DB.queryOne(
      `SELECT c.course_code, c.content, c.fee
       FROM fssc_course_registration cr
       JOIN fssc_course c ON c.course_id = cr.course_id
       WHERE cr.request_id = ?`,
      [requestId]
    );

    UI.openModal({
      title: I18N.student.qrModalTitle,
      bodyHtml: `
        <p>${UI.escapeHtml(I18N.student.qrInstruction)}</p>
        <div class="qr-box">
          ${UI.renderSampleQrSvg(`FSSC-${info.course_code}-${requestId}`)}
          <div class="qr-title">${UI.escapeHtml(info.course_code)} – ${UI.escapeHtml(info.content)}</div>
          <div class="qr-amount">${UI.escapeHtml(I18N.formatCurrency(info.fee))}</div>
        </div>
      `,
      footerButtons: [
        { label: I18N.common.close, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.student.qrSimulateBtn,
          className: "btn-accent",
          onClick: ({ close }) => {
            try {
              DB.runTransaction(({ execute }) => {
                execute(`UPDATE fssc_course_registration SET payment_confirmed_at = datetime('now','+7 hours') WHERE request_id = ?`, [
                  requestId
                ]);
              });
              close();
              UI.toast(I18N.student.qrSuccess, "success");
              if (onDone) onDone();
            } catch (err) {
              UI.toast(err.message, "error");
            }
          }
        }
      ]
    });
  }

  function openFeedbackModal(appointmentId, onDone) {
    UI.openModal({
      title: I18N.student.feedbackBtn,
      bodyHtml: `
        <div id="modal-error-box" class="alert alert-error hidden"></div>
        <div class="form-group">
          <label class="form-label" for="feedback-text">Nội dung góp ý</label>
          <textarea id="feedback-text" class="form-control" rows="4" placeholder="${UI.escapeHtml(I18N.student.feedbackPlaceholder)}"></textarea>
        </div>
      `,
      footerButtons: [
        { label: I18N.common.cancel, className: "btn-ghost", onClick: ({ close }) => close() },
        {
          label: I18N.common.submit,
          className: "btn-primary",
          onClick: ({ close, bodyEl }) => {
            const errBox = bodyEl.querySelector("#modal-error-box");
            const content = bodyEl.querySelector("#feedback-text").value.trim();
            if (!content) {
              errBox.textContent = "Vui lòng nhập nội dung góp ý.";
              errBox.classList.remove("hidden");
              return;
            }
            try {
              DB.runTransaction(({ execute }) => {
                execute(`INSERT INTO fssc_feedback (appointment_id, content) VALUES (?, ?)`, [appointmentId, content]);
              });
              close();
              UI.toast(I18N.student.feedbackSuccess, "success");
              if (onDone) onDone();
            } catch (err) {
              errBox.textContent = err.message;
              errBox.classList.remove("hidden");
            }
          }
        }
      ]
    });
  }

  return {
    resetState,
    getUnreadNotificationCount,
    renderExplore,
    renderMyRequests
  };
})();
