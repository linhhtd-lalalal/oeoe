// =====================================================================
// js/db.js - Khởi tạo SQLite trong trình duyệt (sql.js) & Transaction API
// =====================================================================
window.FSSC_DB = (() => {
  let SQL = null;
  let db = null;

  async function ensureSqlJs() {
    if (SQL) return SQL;
    if (typeof initSqlJs !== "function") {
      throw new Error("Không thể tải thư viện SQLite (sql.js). Vui lòng kiểm tra kết nối mạng.");
    }
    SQL = await initSqlJs({
      locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
    });
    return SQL;
  }

  async function init() {
    await ensureSqlJs();
    return reset();
  }

  function reset() {
    if (!SQL) {
      throw new Error("SQLite chưa được khởi tạo.");
    }
    if (db) {
      db.close();
    }
    db = new SQL.Database();
    db.run("PRAGMA foreign_keys = ON;");

    const scripts = window.FSSC_SQL_SCRIPTS || [];
    for (const script of scripts) {
      try {
        db.run(script.sql);
      } catch (err) {
        console.error(`Lỗi khi chạy ${script.name}:`, err);
        throw err;
      }
    }
    return db;
  }

  function queryAll(sql, params = []) {
    if (!db) throw new Error("Cơ sở dữ liệu chưa sẵn sàng.");
    const stmt = db.prepare(sql);
    try {
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  function queryOne(sql, params = []) {
    const rows = queryAll(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  function execute(sql, params = []) {
    if (!db) throw new Error("Cơ sở dữ liệu chưa sẵn sàng.");
    const stmt = db.prepare(sql);
    try {
      stmt.bind(params);
      stmt.step();
    } finally {
      stmt.free();
    }
    const row = queryOne("SELECT last_insert_rowid() AS id, changes() AS changes");
    return {
      lastInsertRowId: row ? row.id : null,
      changes: row ? row.changes : 0
    };
  }

  // Bảo đảm toàn vẹn dữ liệu đa bảng (SR-G10): thành công toàn bộ hoặc hủy toàn bộ
  function runTransaction(fn) {
    if (!db) throw new Error("Cơ sở dữ liệu chưa sẵn sàng.");
    db.run("BEGIN TRANSACTION;");
    try {
      const result = fn({ queryAll, queryOne, execute });
      db.run("COMMIT;");
      return result;
    } catch (err) {
      try {
        db.run("ROLLBACK;");
      } catch (rollbackErr) {
        console.error("Rollback error:", rollbackErr);
      }
      const friendly = window.FSSC_I18N.translateError(err && err.message ? err.message : "");
      const wrapped = new Error(friendly);
      wrapped.rawMessage = err && err.message ? err.message : "";
      throw wrapped;
    }
  }

  return {
    init,
    reset,
    queryAll,
    queryOne,
    execute,
    runTransaction
  };
})();
