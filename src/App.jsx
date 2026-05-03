import { useState, useEffect, useRef } from "react";

const API_URL = "http://localhost:8080/api/users";

const AVATAR_COLORS = [
  { bg: "#5340ff22", fg: "#7c63ff" },
  { bg: "#00d4a422", fg: "#00d4a4" },
  { bg: "#ff4d6d22", fg: "#ff8fa3" },
  { bg: "#f59e0b22", fg: "#fbbf24" },
  { bg: "#8b5cf622", fg: "#a78bfa" },
  { bg: "#06b6d422", fg: "#22d3ee" },
];

function getInitials(name) {
  return (
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase() || "?"
  );
}

function getColor(id) {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

function Toast({ message, type, visible }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 28,
        left: "50%",
        transform: `translateX(-50%) translateY(${visible ? 0 : 60}px)`,
        opacity: visible ? 1 : 0,
        transition: "transform 0.3s ease, opacity 0.3s ease",
        background: "#1e1e2e",
        border: `1px solid ${type === "error" ? "#ff4d6d40" : "#00d4a440"}`,
        borderRadius: 12,
        padding: "10px 20px",
        fontSize: 13,
        color: type === "error" ? "#ff8fa3" : "#00d4a4",
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        fontWeight: 500,
        pointerEvents: "none",
        zIndex: 9999,
        whiteSpace: "nowrap",
      }}
    >
      {message}
    </div>
  );
}

function IconButton({ onClick, variant, title, children }) {
  const [hovered, setHovered] = useState(false);
  const hoverBg = variant === "edit" ? "#5340ff22" : "#ff4d6d22";
  const hoverBorder = variant === "edit" ? "#5340ff55" : "#ff4d6d55";
  return (
    <div
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: 32,
        height: 32,
        borderRadius: 9,
        border: `1px solid ${hovered ? hoverBorder : "#2a2a3d"}`,
        background: hovered ? hoverBg : "#13131f",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        transform: hovered ? "scale(1.1)" : "scale(1)",
        transition: "all 0.15s ease",
      }}
    >
      {children}
    </div>
  );
}

function UserItem({ user, onEdit, onDelete }) {
  const [removing, setRemoving] = useState(false);
  const [hovered, setHovered] = useState(false);
  const color = getColor(user.id);

  function handleDelete() {
    setRemoving(true);
    setTimeout(() => onDelete(user.id), 220);
  }

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "#0e0e1a",
        border: `1px solid ${hovered ? "#3a3a55" : "#2a2a3d"}`,
        borderRadius: 14,
        padding: "13px 16px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        animation: removing
          ? "slideOut 0.22s ease forwards"
          : "slideIn 0.3s ease",
        transform: hovered ? "translateX(2px)" : "translateX(0)",
        transition: "border-color 0.2s, transform 0.15s",
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: color.bg,
          color: color.fg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {getInitials(user.nama)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: "#e0e0f0" }}>
          {user.nama}
        </div>
        <div style={{ fontSize: 11, color: "#3d3d56", marginTop: 2 }}>
          #{String(user.id).padStart(4, "0")}
        </div>
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <IconButton onClick={() => onEdit(user)} variant="edit" title="Edit">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M9.5 2L12 4.5 5 11.5H2.5V9L9.5 2Z"
              stroke="#7c63ff"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>
        <IconButton onClick={handleDelete} variant="delete" title="Hapus">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M2 3.5h10M5.5 3.5V2.5h3v1M6 6v4M8 6v4M3 3.5l.7 8h6.6l.7-8"
              stroke="#ff8fa3"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>
      </div>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [nama, setNama] = useState("");
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [lastAction, setLastAction] = useState("—");
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "success",
  });
  const inputRef = useRef(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    const res = await fetch(API_URL);
    setUsers(await res.json());
  }

  function showToast(message, type = "success") {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2200);
  }

  async function handleSave() {
    if (!nama.trim()) {
      inputRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      if (editingUser) {
        await fetch(`${API_URL}/${editingUser.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nama }),
        });
        showToast("Data berhasil diupdate");
        setLastAction("Edit");
      } else {
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nama }),
        });
        showToast("Pengguna baru ditambahkan");
        setLastAction("Tambah");
      }
      setNama("");
      setEditingUser(null);
      fetchUsers();
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(user) {
    setEditingUser(user);
    setNama(user.nama);
    inputRef.current?.focus();
  }

  function handleCancel() {
    setEditingUser(null);
    setNama("");
  }

  async function handleDelete(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    setUsers((prev) => prev.filter((u) => u.id !== id));
    if (editingUser?.id === id) handleCancel();
    showToast("Data dihapus", "error");
    setLastAction("Hapus");
  }

  const isEditing = editingUser !== null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #0a0a0f; }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-12px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideOut {
          from { opacity: 1; transform: translateX(0) scale(1); }
          to   { opacity: 0; transform: translateX(20px) scale(.95); }
        }
        @keyframes orbFloat {
          0%,100% { transform: translateY(0) scale(1); }
          50%      { transform: translateY(-20px) scale(1.05); }
        }
        @keyframes pulse {
          0%,100% { opacity:1; transform:scale(1); }
          50%     { opacity:.4; transform:scale(1.4); }
        }
        @keyframes fadeDown {
          from { opacity:0; transform:translateY(-10px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>

      <div
        style={{
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          background: "#0a0a0f",
          minHeight: "100vh",
          padding: "40px 20px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Orbs */}
        <div
          style={{
            position: "absolute",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "#5340ff18",
            top: -90,
            right: -70,
            animation: "orbFloat 8s ease-in-out infinite",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: "#00d4a418",
            bottom: 60,
            left: -50,
            animation: "orbFloat 10s ease-in-out infinite reverse",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            maxWidth: 520,
            margin: "0 auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          {/* Header */}
          <div
            style={{
              textAlign: "center",
              marginBottom: 28,
              animation: "fadeDown .5s ease",
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "#1e1e2e",
                border: "1px solid #2d2d42",
                borderRadius: 99,
                padding: "4px 14px",
                fontSize: 11,
                color: "#7c7caa",
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#00d4a4",
                  display: "inline-block",
                  animation: "pulse 2s ease infinite",
                }}
              />
              Spring Boot REST API
            </div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 700,
                color: "#fff",
                letterSpacing: "-0.5px",
                margin: "0 0 4px",
              }}
            >
              User Manager
            </h1>
            <p style={{ fontSize: 13, color: "#8b8ba0", margin: 0 }}>
              Kelola data pengguna dengan mudah
            </p>
          </div>

          {/* Stats */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                background: "#13131f",
                border: "1px solid #2a2a3d",
                borderRadius: 14,
                padding: "14px 16px",
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#fff",
                  lineHeight: 1,
                }}
              >
                {users.length}
              </div>
              <div style={{ fontSize: 11, color: "#5a5a7a", marginTop: 3 }}>
                Total pengguna
              </div>
            </div>
            <div
              style={{
                background: "#13131f",
                border: "1px solid #2a2a3d",
                borderRadius: 14,
                padding: "14px 16px",
              }}
            >
              <div
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#fff",
                  lineHeight: 1,
                }}
              >
                {lastAction}
              </div>
              <div style={{ fontSize: 11, color: "#5a5a7a", marginTop: 3 }}>
                Aksi terakhir
              </div>
            </div>
          </div>

          {/* Form */}
          <div
            style={{
              background: "#13131f",
              border: "1px solid #2a2a3d",
              borderRadius: 20,
              padding: 24,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#5a5a7a",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              Tambah / Edit Pengguna
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {isEditing && (
                <div
                  style={{
                    background: "#00d4a41a",
                    border: "1px solid #00d4a430",
                    borderRadius: 10,
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontSize: 12,
                    color: "#00d4a4",
                    animation: "fadeDown .3s ease",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M9.5 2L12 4.5 5 11.5H2.5V9L9.5 2Z"
                      stroke="#00d4a4"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Mode edit aktif — ubah nama lalu klik Perbarui
                </div>
              )}
              <input
                ref={inputRef}
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
                placeholder="Masukkan nama pengguna..."
                style={{
                  width: "100%",
                  background: "#0e0e1a",
                  border: `1px solid ${isEditing ? "#00d4a4" : "#2a2a3d"}`,
                  boxShadow: isEditing ? "0 0 0 3px #00d4a422" : "none",
                  borderRadius: 12,
                  padding: "13px 16px",
                  fontSize: 14,
                  color: "#fff",
                  fontFamily: "inherit",
                  outline: "none",
                  transition: "border-color .2s, box-shadow .2s",
                }}
              />
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  style={{
                    flex: 1,
                    border: "none",
                    borderRadius: 12,
                    padding: "12px 18px",
                    fontSize: 13,
                    fontWeight: 600,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    background: isEditing
                      ? "linear-gradient(135deg, #00d4a4, #00b890)"
                      : "linear-gradient(135deg, #5340ff, #7c63ff)",
                    color: isEditing ? "#0a0a14" : "#fff",
                    opacity: loading ? 0.7 : 1,
                    transition: "opacity .15s, transform .15s",
                  }}
                >
                  {loading ? "Menyimpan..." : isEditing ? "Perbarui" : "Simpan"}
                </button>
                {isEditing && (
                  <button
                    onClick={handleCancel}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 12,
                      border: "1px solid #2a2a3d",
                      background: "#1e1e2e",
                      color: "#8b8ba0",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: 13,
                    }}
                  >
                    Batal
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* List */}
          <div
            style={{
              background: "#13131f",
              border: "1px solid #2a2a3d",
              borderRadius: 20,
              padding: 24,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#5a5a7a",
                letterSpacing: 1,
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              Daftar Pengguna
            </div>
            {users.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "32px 16px",
                  color: "#3d3d56",
                  fontSize: 14,
                }}
              >
                <div style={{ fontSize: 36, marginBottom: 8 }}>👤</div>
                Belum ada data pengguna
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {users.map((u) => (
                  <UserItem
                    key={u.id}
                    user={u}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Toast {...toast} />
    </>
  );
}
