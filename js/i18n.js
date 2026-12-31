// =====================================================================
// js/i18n.js - Toàn bộ ngôn ngữ giao diện tiếng Việt, định dạng ngày/tiền
// và ánh xạ lỗi cơ sở dữ liệu sang thông báo dễ hiểu cho người dùng.
// =====================================================================
window.FSSC_I18N = {
  brand: {
    shortName: "FSSC",
    fullName: "Trung tâm Hỗ trợ sinh viên",
    university: "Trường Đại học Ngoại thương",
    subtitle: "Hệ thống tiếp nhận và xử lý hồ sơ trực tuyến (Bản thử nghiệm)"
  },

  common: {
    appTitle: "FSSC FTU – Cổng Hỗ trợ Sinh viên",
    loadingDb: "Đang khởi tạo dữ liệu mẫu...",
    resetDemo: "Đặt lại dữ liệu mẫu",
    resetConfirm: "Bạn có chắc muốn đưa toàn bộ dữ liệu về trạng thái ban đầu không?",
    resetSuccess: "Đã đặt lại dữ liệu mẫu ban đầu.",
    logout: "Đăng xuất",
    close: "Đóng",
    cancel: "Hủy",
    confirm: "Xác nhận",
    save: "Lưu",
    submit: "Gửi đơn",
    searchPlaceholder: "Tìm kiếm theo tên, mã hoặc nội dung...",
    noData: "Chưa có dữ liệu phù hợp.",
    free: "Miễn phí",
    all: "Tất cả",
    viewFile: "Xem tệp PDF",
    uploadPdfHint: "Chọn tệp PDF từ máy hoặc dùng tệp PDF mẫu để thử nghiệm.",
    useSamplePdf: "Dùng tệp PDF mẫu",
    fileSelected: "Đã chọn tệp",
    unknownError: "Không thực hiện được. Vui lòng thử lại.",
    demoBanner: "Phiên bản thử nghiệm chạy trực tiếp trên trình duyệt — tải lại trang sẽ đưa dữ liệu về mặc định."
  },

  roles: {
    student: "Sinh viên",
    staff: "Chuyên viên FSSC"
  },

  login: {
    heading: "Đăng nhập hệ thống",
    lead: "Chọn vai trò để trải nghiệm đầy đủ 5 quy trình hỗ trợ sinh viên tại FSSC.",
    studentTab: "Sinh viên FTU",
    staffTab: "Chuyên viên FSSC",
    selectStudentLabel: "Chọn tài khoản sinh viên",
    studentDesc: "Xem các chương trình đang mở, gửi đơn trực tuyến, thanh toán học phí qua QR và theo dõi trạng thái hồ sơ của bạn.",
    staffDesc: "Tiếp nhận, kiểm tra điều kiện, xếp lớp, xếp lịch tư vấn, xét duyệt học bổng, điểm danh và xem báo cáo tổng hợp.",
    enterAsStudent: "Vào cổng Sinh viên",
    enterAsStaff: "Vào cổng Chuyên viên FSSC"
  },

  nav: {
    studentExplore: "Khám phá & Gửi đơn",
    studentMyRequests: "Đơn & Thông báo của tôi",
    staffQueue: "Xử lý đơn",
    staffReports: "Báo cáo tổng hợp"
  },

  // Bảng ánh xạ loại quy trình (theo quy tắc giao diện)
  processNames: {
    course_reg: "Đăng ký khóa học",
    job_apply: "Ứng tuyển",
    counsel: "Tư vấn nghề nghiệp",
    support: "Hỗ trợ sinh viên, học bổng",
    event_reg: "Đăng ký sự kiện"
  },

  // Bảng ánh xạ trạng thái (theo quy tắc giao diện)
  statusNames: {
    pending: "Chờ tiếp nhận",
    received: "Đã tiếp nhận",
    reviewing: "Đang xét duyệt",
    suitable: "Hồ sơ phù hợp",
    confirmed: "Đã xác nhận",
    waitlisted: "Danh sách chờ",
    approved: "Được duyệt",
    rejected: "Không được chấp nhận",
    completed: "Hoàn thành",
    cancelled: "Đã hủy"
  },

  // Nhãn dịch vụ tư vấn
  counselServiceNames: {
    career: "Tư vấn hướng nghiệp",
    cv: "Sửa CV",
    cover_letter: "Sửa thư ứng tuyển (Cover Letter)",
    mock_interview: "Phỏng vấn thử"
  },

  // Nhãn loại sự kiện
  eventTypeNames: {
    job_fair: "Ngày hội việc làm",
    company_visit: "Tham quan doanh nghiệp"
  },

  // Nhãn loại giấy tờ
  docTypeNames: {
    cv: "CV (Sơ yếu lý lịch)",
    cover_letter: "Thư ứng tuyển",
    minh_chung: "Minh chứng hoàn cảnh",
    bang_diem: "Bảng điểm học tập",
    don_xin: "Đơn đề nghị hỗ trợ"
  },

  // Nhãn trạng thái khóa học / tin tuyển dụng / chương trình
  programStatusNames: {
    open: "Đang mở",
    full: "Đã đủ chỗ",
    closed: "Đã đóng",
    expired: "Hết hạn",
    published: "Đang mở",
    draft: "Bản nháp"
  },

  student: {
    exploreTitle: "Dịch vụ & Chương trình tại FSSC",
    exploreSubtitle: "Chọn một nhóm dịch vụ bên dưới để xem thông tin chi tiết và gửi đơn trực tuyến.",
    myRequestsTitle: "Đơn và thông báo của tôi",
    myRequestsSubtitle: "Theo dõi tiến độ xử lý hồ sơ và các thông báo mới nhất dành cho bạn.",
    notificationsTitle: "Thông báo mới nhất",
    noNotifications: "Bạn chưa có thông báo nào.",
    requestsTitle: "Danh sách đơn đã gửi",
    noRequests: "Bạn chưa gửi đơn nào. Hãy chọn dịch vụ ở mục Khám phá để bắt đầu.",
    filterSavedOnly: "Chỉ xem việc đã lưu",
    saveJob: "Lưu tin",
    savedJob: "Đã lưu",
    applyNow: "Ứng tuyển ngay",
    registerCourse: "Đăng ký khóa học",
    registerCounsel: "Đăng ký tư vấn",
    applySupport: "Nộp hồ sơ hỗ trợ",
    registerEvent: "Đăng ký tham gia",
    payQrBtn: "Thanh toán QR",
    paidBadge: "Đã đóng phí",
    unpaidBadge: "Chưa đóng phí",
    classAssignedBadge: "Đã xếp lớp",
    qrModalTitle: "Thanh toán học phí qua mã QR",
    qrInstruction: "Quét mã QR bên dưới bằng ứng dụng ngân hàng của bạn, sau đó bấm nút xác nhận để hoàn tất mô phỏng.",
    qrSimulateBtn: "Giả lập đã quét",
    qrSuccess: "Đã ghi nhận thanh toán học phí thành công.",
    feedbackBtn: "Gửi góp ý buổi tư vấn",
    feedbackPlaceholder: "Chia sẻ cảm nhận của bạn về buổi tư vấn...",
    feedbackSuccess: "Cảm ơn bạn đã gửi góp ý!",
    submitSuccess: "Đã gửi đơn thành công! Bạn có thể theo dõi trạng thái ở mục Đơn & Thông báo.",
    selectSessionLabel: "Chọn buổi học tham gia",
    selectProgramLabel: "Chọn chương trình tư vấn",
    selectServiceLabel: "Chọn dịch vụ cần tư vấn",
    selectPositionLabel: "Chọn vị trí phỏng vấn thử",
    selectFieldsLabel: "Chọn lĩnh vực quan tâm (ít nhất 3 lĩnh vực cho Tư vấn hướng nghiệp)",
    studyYearLabel: "Năm học hiện tại",
    questionLabel: "Câu hỏi gửi chuyên gia (không bắt buộc)",
    commitmentLabel: "Tôi cam kết các thông tin và minh chứng cung cấp là hoàn toàn trung thực.",
    uploadCvLabel: "Tệp CV (định dạng PDF)",
    uploadProofLabel: "Tệp minh chứng (định dạng PDF)",
    capacityLabel: "Chỉ tiêu",
    deadlineLabel: "Hạn nộp",
    feeLabel: "Học phí",
    locationLabel: "Địa điểm / Hình thức",
    salaryLabel: "Mức lương",
    eligibilityLabel: "Điều kiện tham gia",
    targetGroupLabel: "Đối tượng",
    scheduleLabel: "Lịch hẹn của bạn",
    submittedAtLabel: "Ngày gửi",
    closedAtLabel: "Ngày kết thúc"
  },

  staff: {
    queueTitle: "Tiếp nhận & Xử lý đơn",
    queueSubtitle: "Quản lý tập trung toàn bộ hồ sơ của sinh viên theo đúng quy trình.",
    reportsTitle: "Báo cáo tình hình tổng thể",
    reportsSubtitle: "Số liệu thống kê trực tiếp theo quy trình, trạng thái và mức độ lấp đầy chỉ tiêu.",
    filterByProcess: "Lọc theo quy trình",
    filterByStatus: "Lọc theo trạng thái",
    processActionTitle: "Chi tiết & Thao tác xử lý",
    statusTransitionsTitle: "Chuyển trạng thái đơn",
    statusUpdateSuccess: "Đã cập nhật trạng thái đơn.",
    // Hành động chuyên biệt từng quy trình
    courseActions: {
      confirmPayment: "Xác nhận đã đóng phí",
      assignClass: "Xếp lớp cho học viên",
      markAttendance: "Điểm danh buổi học",
      paymentDone: "Đã xác nhận đóng phí",
      classDone: "Đã xếp lớp",
      attendedSession: "Đã điểm danh"
    },
    jobActions: {
      recordContact: "Ghi nhận doanh nghiệp liên hệ",
      contactedAt: "Đã liên hệ lúc"
    },
    counselActions: {
      assignAdvisor: "Chọn chuyên gia tư vấn",
      dateLabel: "Ngày hẹn",
      startTimeLabel: "Giờ bắt đầu",
      endTimeLabel: "Giờ kết thúc",
      careerDurationHint: "Lưu ý: Ca tư vấn hướng nghiệp phải kéo dài đúng 30 phút.",
      saveAppointment: "Lưu lịch hẹn",
      markAttended: "Ghi nhận đã tham dự",
      attendedDone: "Đã ghi nhận tham dự"
    },
    supportActions: {
      validityLabel: "Kiểm tra tính hợp lệ hồ sơ",
      validOption: "Hồ sơ hợp lệ",
      invalidOption: "Hồ sơ không hợp lệ",
      invalidReasonPlaceholder: "Nhập lý do hồ sơ không hợp lệ...",
      reviewUnitLabel: "Đơn vị xét duyệt",
      saveValidity: "Lưu kết quả kiểm tra",
      decisionLabel: "Quyết định xét duyệt",
      approveBtn: "Ghi quyết định: Duyệt",
      rejectBtn: "Ghi quyết định: Từ chối",
      disburseAmountLabel: "Số tiền chi trả (VNĐ)",
      disburseBtn: "Xác nhận chi trả",
      disbursedBadge: "Đã chi trả"
    },
    eventActions: {
      checkEligibility: "Xác nhận đủ điều kiện tham gia",
      eligibilityDone: "Đã kiểm tra điều kiện",
      checkInBtn: "Check-in tham dự",
      checkedInDone: "Đã check-in"
    },
    reports: {
      kpiTitle: "Tổng hợp theo 5 quy trình",
      colProcess: "Quy trình",
      colTotal: "Tổng đơn",
      colSuccess: "Thành công",
      colPending: "Đang xử lý",
      colRejected: "Từ chối / Hủy",
      colRate: "Tỉ lệ thành công",
      capacityTitle: "Tỉ lệ lấp đầy chỉ tiêu Khóa học & Sự kiện",
      colGroup: "Nhóm",
      colCode: "Mã",
      colName: "Tên chương trình",
      colCapacity: "Chỉ tiêu",
      colConfirmed: "Đã xác nhận",
      colFillRate: "Tỉ lệ lấp đầy",
      supportTitle: "Thống kê chi trả Hỗ trợ sinh viên & Học bổng",
      colProgram: "Mã chương trình",
      colStatus: "Trạng thái",
      colCount: "Số hồ sơ",
      colDisbursed: "Tổng tiền đã chi trả"
    }
  },

  // Chuyển đổi thông báo lỗi từ SQLite / Trigger sang tiếng Việt thân thiện, nêu rõ lý do và cách xử lý
  translateError(rawMsg) {
    if (!rawMsg) return this.common.unknownError;
    const msg = String(rawMsg);

    const mappings = [
      {
        match: "Khóa học đã đóng, không nhận đăng ký",
        text: "Khóa học này đã đóng đăng ký. Bạn vui lòng chọn khóa học khác đang mở."
      },
      {
        match: "Người này đã đăng ký khóa học này rồi",
        text: "Bạn đã đăng ký khóa học này trước đó rồi. Hãy kiểm tra lại danh sách đơn của bạn."
      },
      {
        match: "Buổi học trùng giờ với buổi học khác",
        text: "Buổi học bạn chọn bị trùng giờ với một khóa học khác bạn đã đăng ký. Vui lòng chọn khung giờ khác."
      },
      {
        match: "Khóa có học phí: phải xác nhận đóng phí trước khi xếp lớp",
        text: "Chưa thể xếp lớp vì học viên chưa hoàn tất thanh toán học phí. Hãy xác nhận đóng phí trước."
      },
      {
        match: "Khóa học đã đủ chỉ tiêu",
        text: "Khóa học đã đủ chỉ tiêu học viên. Không thể xác nhận thêm — bạn có thể đưa đơn vào Danh sách chờ."
      },
      {
        match: "Chỉ đăng ký đã xác nhận (confirmed) mới được điểm danh",
        text: "Chỉ có thể điểm danh khi đơn đăng ký đã ở trạng thái Đã xác nhận."
      },
      {
        match: "Tin tuyển dụng không còn mở nhận hồ sơ",
        text: "Tin tuyển dụng này đã đóng, không thể nộp hồ sơ."
      },
      {
        match: "Tin tuyển dụng đã quá hạn nộp hồ sơ",
        text: "Tin tuyển dụng này đã quá hạn nộp hồ sơ. Bạn vui lòng chọn tin khác còn hạn."
      },
      {
        match: "Người này đã ứng tuyển tin này rồi",
        text: "Bạn đã nộp hồ sơ cho vị trí này rồi. Không thể nộp trùng."
      },
      {
        match: "Ứng viên phải có email hoặc số điện thoại",
        text: "Hồ sơ cá nhân cần có ít nhất email hoặc số điện thoại để nhà tuyển dụng liên hệ."
      },
      {
        match: "Hồ sơ ứng tuyển phải có CV",
        text: "Không thể tiếp nhận vì hồ sơ chưa có tệp CV. Sinh viên cần bổ sung CV trước."
      },
      {
        match: "Hồ sơ chưa nộp đủ giấy tờ theo yêu cầu",
        text: "Không thể tiếp nhận vì hồ sơ chưa đính kèm đủ các giấy tờ theo yêu cầu của tin tuyển dụng."
      },
      {
        match: "Chỉ được liên hệ khi hồ sơ có status = suitable",
        text: "Chỉ có thể ghi nhận liên hệ sau khi hồ sơ được đánh giá là Hồ sơ phù hợp."
      },
      {
        match: "Chương trình tư vấn chưa đăng hoặc đã đóng",
        text: "Chương trình tư vấn hiện chưa mở hoặc đã đóng. Vui lòng chọn chương trình khác."
      },
      {
        match: "Tư vấn hướng nghiệp phải chọn ít nhất 3 lĩnh vực",
        text: "Đơn tư vấn hướng nghiệp cần chọn ít nhất 3 lĩnh vực quan tâm mới có thể tiếp nhận."
      },
      {
        match: "Phỏng vấn thử phải nộp CV định dạng PDF",
        text: "Đăng ký phỏng vấn thử bắt buộc phải đính kèm CV định dạng PDF mới được tiếp nhận."
      },
      {
        match: "Đơn xác nhận phải có lịch hẹn",
        text: "Chưa thể xác nhận đơn vì chưa phân công chuyên gia và xếp lịch hẹn. Vui lòng lưu lịch hẹn trước."
      },
      {
        match: "Chưa có buổi tư vấn nào được ghi nhận tham gia",
        text: "Chỉ có thể chuyển sang Hoàn thành sau khi đã ghi nhận sinh viên tham dự buổi tư vấn."
      },
      {
        match: "Ca tư vấn hướng nghiệp (career) phải dài đúng 30 phút",
        text: "Thời lượng ca tư vấn hướng nghiệp phải đúng 30 phút. Vui lòng điều chỉnh lại giờ kết thúc."
      },
      {
        match: "Chuyên viên đã có ca tư vấn trùng giờ",
        text: "Chuyên gia này đã có lịch tư vấn khác vào khung giờ bạn chọn. Vui lòng chọn giờ hoặc chuyên gia khác."
      },
      {
        match: "Sinh viên đã có ca tư vấn trùng giờ",
        text: "Sinh viên đã có lịch tư vấn khác vào khung giờ này. Vui lòng chọn khung giờ khác."
      },
      {
        match: "Chỉ ghi attended_at khi đơn đã xác nhận",
        text: "Chỉ có thể ghi nhận tham dự khi đơn tư vấn đã ở trạng thái Đã xác nhận."
      },
      {
        match: "Chỉ ghi góp ý khi đơn đã hoàn thành",
        text: "Bạn chỉ có thể gửi góp ý sau khi buổi tư vấn đã Hoàn thành."
      },
      {
        match: "Hồ sơ nằm ngoài thời gian nhận",
        text: "Hiện đang nằm ngoài thời gian tiếp nhận hồ sơ của chương trình này."
      },
      {
        match: "Người này đã nộp hồ sơ cho chương trình này rồi",
        text: "Bạn đã nộp hồ sơ cho chương trình hỗ trợ này rồi. Không thể nộp trùng."
      },
      {
        match: "Chương trình yêu cầu phải đồng ý cam kết",
        text: "Bạn cần tích chọn đồng ý cam kết trung thực trước khi gửi hồ sơ."
      },
      {
        match: "Chưa đủ giấy tờ bắt buộc",
        text: "Hồ sơ chưa đính kèm đủ giấy tờ bắt buộc nên chưa thể đánh dấu hợp lệ."
      },
      {
        match: "Chỉ chuyển xét duyệt hồ sơ hợp lệ",
        text: "Chưa thể chuyển sang Đang xét duyệt. Hãy kiểm tra và xác nhận hồ sơ hợp lệ trước."
      },
      {
        match: "Phải ghi rõ đơn vị xét duyệt",
        text: "Vui lòng chọn đơn vị xét duyệt trước khi chuyển hồ sơ sang Đang xét duyệt."
      },
      {
        match: "Muốn chuyển approved phải ghi decision = approved",
        text: "Chưa thể chuyển sang Được duyệt vì chưa ghi nhận quyết định duyệt hồ sơ."
      },
      {
        match: "Muốn chuyển rejected phải ghi decision = rejected",
        text: "Chưa thể từ chối vì chưa ghi nhận lý do không hợp lệ hoặc quyết định từ chối."
      },
      {
        match: "Chỉ hồ sơ được duyệt (decision = approved) mới được giải ngân",
        text: "Không thể chi trả cho hồ sơ chưa được duyệt. Hãy hoàn tất quyết định duyệt trước."
      },
      {
        match: "Người này đã đăng ký chương trình này rồi",
        text: "Bạn đã đăng ký sự kiện này trước đó rồi."
      },
      {
        match: "Phải kiểm tra điều kiện tham gia",
        text: "Chưa thể xác nhận vì chưa ghi nhận kiểm tra điều kiện tham gia. Hãy bấm kiểm tra điều kiện trước."
      },
      {
        match: "Chương trình đã đủ chỉ tiêu, không thể xác nhận thêm",
        text: "Sự kiện đã đủ số lượng người tham gia tối đa. Bạn có thể chuyển đơn sang Danh sách chờ."
      },
      {
        match: "Chỉ đăng ký đã xác nhận (confirmed) mới được check-in",
        text: "Chỉ có thể check-in cho sinh viên có đơn ở trạng thái Đã xác nhận."
      },
      {
        match: "Không được chuyển trạng thái này",
        text: "Không thể chuyển sang trạng thái này vì không đúng trình tự quy trình xử lý."
      },
      {
        match: "CHECK constraint failed",
        text: "Thông tin nhập vào chưa đúng định dạng hoặc thiếu trường bắt buộc. Vui lòng kiểm tra lại."
      },
      {
        match: "UNIQUE constraint failed",
        text: "Dữ liệu bị trùng lặp, không thể thực hiện thao tác này."
      }
    ];

    for (const item of mappings) {
      if (msg.includes(item.match)) {
        return item.text;
      }
    }
    return this.common.unknownError;
  },

  // Định dạng ngày dd/mm/yyyy
  formatDate(isoStr) {
    if (!isoStr) return "—";
    const m = String(isoStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return String(isoStr);
    return `${m[3]}/${m[2]}/${m[1]}`;
  },

  // Định dạng ngày giờ dd/mm/yyyy HH:mm
  formatDateTime(isoStr) {
    if (!isoStr) return "—";
    const m = String(isoStr).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
    if (!m) return this.formatDate(isoStr);
    return `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}`;
  },

  // Định dạng tiền tệ: 500.000 ₫ (hoặc ngoại tệ nếu JPY/USD)
  formatCurrency(amount, currency = "VND", zeroAsFree = true) {
    if (amount === null || amount === undefined) return "—";
    const num = Number(amount);
    if (num === 0 && zeroAsFree) return this.common.free;
    const formatted = num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (currency === "VND") return `${formatted} ₫`;
    return `${formatted} ${currency}`;
  }
};
