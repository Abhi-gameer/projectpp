import React from "react";
import { useAuth } from "../context/AuthContext";

// ── Backend base URL ───────────────────────────────────────────────────────────
const API = "http://localhost:3001";

const styles: Record<string, React.CSSProperties> = {
  root: { minHeight: "100vh", background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 40%, #fed7aa 70%, #fddcb0 100%)", fontFamily: "'Segoe UI', sans-serif" },
  header: {
    background: "linear-gradient(135deg, #f97316 0%, #fb923c 60%, #fbbf24 100%)",
    borderRadius: "18px", padding: "1.5rem", marginBottom: "1rem", position: "relative",
    boxShadow: "0 4px 24px rgba(249,115,22,0.25)",
    border: "1px solid rgba(255,255,255,0.6)",
  },
  headerInner: { display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" },
  avatar: {
    width: "64px", height: "64px", borderRadius: "50%",
    background: "linear-gradient(135deg,rgba(255,255,255,0.35),rgba(255,255,255,0.15))",
    border: "2px solid rgba(255,255,255,0.6)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "24px", fontWeight: "800", color: "#fff", flexShrink: 0,
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  headerMeta: { flex: 1, minWidth: 0 },
  headerName: { fontSize: "26px", fontWeight: "800", color: "#fff", marginBottom: "4px" },
  headerBadge: {
    background: "rgba(255,255,255,0.25)", color: "#fff", fontSize: "13px",
    fontWeight: "600", padding: "3px 10px", borderRadius: "12px",
    border: "0.5px solid rgba(255,255,255,0.5)", marginRight: "8px",
  },
  headerSub: { color: "rgba(255,255,255,0.88)", fontSize: "14px" },
  editBtn: {
    background: "rgba(255,255,255,0.22)", border: "1px solid rgba(255,255,255,0.55)",
    color: "#fff", fontSize: "14px", fontWeight: "600", padding: "7px 18px",
    borderRadius: "10px", cursor: "pointer", fontFamily: "inherit",
    backdropFilter: "blur(8px)",
  },
  metaRow: { display: "flex", gap: "20px", marginTop: "14px", flexWrap: "wrap" },
  metaItem: { color: "rgba(255,255,255,0.88)", fontSize: "13px", display: "flex", alignItems: "center", gap: "5px" },
  grid4: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", marginBottom: "12px" },
  grid2: { display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px" },
  card: {
    background: "rgba(255,255,255,0.68)", border: "1px solid rgba(255,255,255,0.85)",
    borderRadius: "18px", padding: "1rem 1.25rem",
    backdropFilter: "blur(20px) saturate(160%)",
    boxShadow: "0 4px 24px rgba(160,80,40,.08)",
  },
  cardTitle: { fontSize: "14px", fontWeight: "700", color: "#9a7060", marginBottom: "12px", display: "flex", alignItems: "center", gap: "8px", textTransform: "uppercase", letterSpacing: "0.06em" },
  cardTitleBar: { display: "inline-block", width: "3px", height: "14px", borderRadius: "2px", background: "#f97316", flexShrink: 0 },
  tag: {
    display: "inline-block", padding: "4px 12px", borderRadius: "20px", fontSize: "13px",
    fontWeight: "600", background: "rgba(249,115,22,0.10)", color: "#c2410c",
    border: "1px solid rgba(249,115,22,0.25)", margin: "3px 3px 3px 0",
  },
  tagRemove: {
    display: "inline-block", padding: "4px 12px", borderRadius: "20px", fontSize: "13px",
    fontWeight: "600", background: "rgba(249,115,22,0.10)", color: "#c2410c",
    border: "1px solid rgba(249,115,22,0.25)", margin: "3px 3px 3px 0", cursor: "pointer",
  },
  rowItem: { display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "10px", fontSize: "14px" },
  rowIcon: { width: "30px", height: "30px", borderRadius: "8px", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  rowLabel: { fontSize: "11px", color: "#b08878", textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: "700" },
  rowVal: { fontSize: "14px", color: "#2d1a10", fontWeight: "500" },
  pdfBadge: { background: "rgba(239,68,68,0.10)", color: "#b91c1c", fontSize: "11px", fontWeight: "600", padding: "3px 7px", borderRadius: "6px", border: "1px solid rgba(239,68,68,0.25)" },
  docItem: { display: "flex", alignItems: "center", gap: "10px", padding: "8px 10px", border: "1px solid rgba(249,115,22,0.18)", borderRadius: "10px", marginBottom: "8px", background: "rgba(249,115,22,0.04)" },
  statBox: { flex: 1, minWidth: 0, textAlign: "center", padding: "10px 6px", borderRadius: "10px", background: "rgba(249,115,22,0.07)", border: "1px solid rgba(249,115,22,0.18)" },
  statNum: { fontSize: "24px", fontWeight: "800", color: "#f97316" },
  statLabel: { fontSize: "12px", color: "#b08878", marginTop: "2px", fontWeight: "500" },
  empRow: { display: "flex", alignItems: "flex-start", gap: "10px", padding: "7px 0", borderBottom: "1px solid rgba(249,115,22,0.12)", fontSize: "14px" },
  empIcon: { width: "28px", height: "28px", borderRadius: "6px", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },
  progressBg: { height: "8px", borderRadius: "4px", background: "rgba(249,115,22,0.12)", overflow: "hidden", margin: "10px 0" },
  progressFill: { height: "100%", borderRadius: "4px", background: "linear-gradient(90deg, #f97316, #fb923c)", width: "65%" },
  statusBadge: { display: "inline-block", background: "rgba(34,197,94,0.12)", color: "#15803d", fontSize: "12px", fontWeight: "600", padding: "2px 10px", borderRadius: "12px", border: "1px solid rgba(34,197,94,0.3)", marginTop: "2px" },
  uploadBtn: { marginLeft: "auto", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.22)", color: "#c2410c", fontSize: "12px", fontWeight: "600", padding: "4px 10px", borderRadius: "8px", cursor: "pointer", fontFamily: "inherit" },
  infoBox: { marginTop: "1.25rem", padding: "12px", background: "rgba(249,115,22,0.07)", borderRadius: "10px", border: "1px solid rgba(249,115,22,0.18)", display: "flex", alignItems: "flex-start", gap: "10px" },
  infoText: { fontSize: "13px", color: "#9a7060", lineHeight: "1.5" },
  overlay: { position: "fixed", inset: 0, background: "rgba(45,26,16,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem", backdropFilter: "blur(4px)" },
  modal: { background: "rgba(255,255,255,0.97)", borderRadius: "20px", padding: "1.75rem", width: "100%", maxWidth: "520px", boxShadow: "0 25px 60px rgba(249,115,22,0.18)", maxHeight: "90vh", overflowY: "auto", border: "1px solid rgba(255,255,255,0.85)" },
  modalTitle: { fontSize: "18px", fontWeight: "800", color: "#2d1a10", marginBottom: "1.25rem", display: "flex", alignItems: "center", gap: "8px" },
  fieldLabel: { fontSize: "11px", color: "#b08878", textTransform: "uppercase", letterSpacing: "0.07em", fontWeight: "700", marginBottom: "4px" },
  fieldInput: { width: "100%", fontSize: "14px", padding: "8px 12px", border: "1px solid rgba(180,120,80,0.28)", borderRadius: "10px", fontFamily: "inherit", background: "rgba(255,255,255,0.75)", outline: "none", color: "#2d1a10", boxSizing: "border-box" },
  fieldGroup: { marginBottom: "14px" },
  modalActions: { display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "1.5rem" },
  cancelBtn: { padding: "8px 20px", border: "1px solid rgba(180,120,80,0.28)", borderRadius: "10px", background: "transparent", color: "#9a7060", fontSize: "14px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit" },
  saveBtn: { padding: "8px 20px", border: "none", borderRadius: "10px", background: "linear-gradient(135deg,#f97316,#ea580c)", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 14px rgba(249,115,22,0.4)" },
};

// ── SVG Icons ─────────────────────────────────────────────────────────────────
const LocationIcon  = ({ stroke = "#e2885a",              size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>);
const GlobeIcon     = ({ stroke = "#e2885a",              size = 14 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>);
const GitHubIcon    = ({ stroke = "#e2885a",              size = 14 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></svg>);
const MailIcon      = ({ stroke = "rgba(255,255,255,0.8)", size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>);
const PhoneIcon     = ({ stroke = "rgba(255,255,255,0.8)", size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.63 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.72 16z" /></svg>);
const CalendarIcon  = ({ stroke = "rgba(255,255,255,0.8)", size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>);
const BriefcaseIcon = ({ stroke = "#e2885a",              size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>);
const HomeIcon      = ({ stroke = "#e2885a",              size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>);
const UserIcon      = ({ stroke = "#e2885a",              size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>);
const ClockIcon     = ({ stroke = "#e2885a",              size = 13 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>);
const DownloadIcon  = ({ stroke = "#888",                 size = 14 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>);
const InfoIcon      = ({ stroke = "#e2885a",              size = 16 }: any) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>);

// ── Sub-components ────────────────────────────────────────────────────────────
const CardTitle = ({ children, action }: any) => (
  <div style={styles.cardTitle}><span style={styles.cardTitleBar} />{children}{action}</div>
);
const RowItem = ({ icon, label, value, valueStyle }: any) => (
  <div style={styles.rowItem}>
    <div style={styles.rowIcon}>{icon}</div>
    <div><div style={styles.rowLabel}>{label}</div><div style={{ ...styles.rowVal, ...valueStyle }}>{value}</div></div>
  </div>
);
const EmpRow = ({ icon, label, value, valueEl }: any) => (
  <div style={styles.empRow}>
    <div style={styles.empIcon}>{icon}</div>
    <div><div style={styles.rowLabel}>{label}</div>{valueEl || <div style={styles.rowVal}>{value}</div>}</div>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const EmployeeProfile = () => {
  const { token } = useAuth();

  const [skills,          setSkills]          = React.useState<string[]>([]);
  const [loading,         setLoading]         = React.useState(true);
  const [saving,          setSaving]          = React.useState(false);
  const [saveMsg,         setSaveMsg]         = React.useState("");
  const [saveErr,         setSaveErr]         = React.useState("");

  // ✅ Draft skills live inside modal — Cancel discards them safely
  const [draftSkills,     setDraftSkills]     = React.useState<string[]>([]);
  const [draftSkillInput, setDraftSkillInput] = React.useState("");

  const authHeaders = () => ({
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const [profile, setProfile] = React.useState({
    firstName: "", lastName: "", email: "", phone: "",
    department: "", position: "", manager: "",
    linkedin: "", github: "", address: "",
    employee_id: "", join_date: "", status: "active",
  });

  // ── Fetch profile on mount ─────────────────────────────────────────────────
  React.useEffect(() => {
    if (!token) return;
    fetch(`${API}/api/profile`, { headers: authHeaders() })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        setProfile({
          firstName:   data.first_name      || "",
          lastName:    data.last_name       || "",
          email:       data.email           || "",
          phone:       data.phone           || "",
          department:  data.department_name || "",
          position:    data.position        || "",
          manager:     data.manager_name    || "",
          linkedin:    data.linkedin        || "",
          github:      data.github          || "",
          address:     data.address         || "",
          employee_id: data.employee_id     || "",
          join_date:   data.join_date       || "",
          status:      data.status          || "active",
        });
        // ✅ Load saved skills from DB
        if (data.skills)
          setSkills(data.skills.split(",").map((s: string) => s.trim()).filter(Boolean));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  // ── Edit modal ─────────────────────────────────────────────────────────────
  const [editOpen, setEditOpen] = React.useState(false);
  const [draft,    setDraft]    = React.useState({ ...profile });

  // ✅ Open modal: snapshot current profile AND skills into draft
  const openEdit = () => {
    setDraft({ ...profile });
    setDraftSkills([...skills]);
    setDraftSkillInput("");
    setSaveErr("");
    setEditOpen(true);
  };

  const handleAddDraftSkill = () => {
    const t = draftSkillInput.trim();
    if (!t || draftSkills.map(s => s.toLowerCase()).includes(t.toLowerCase())) return;
    setDraftSkills(prev => [...prev, t]);
    setDraftSkillInput("");
  };

  const handleRemoveDraftSkill = (idx: number) =>
    setDraftSkills(prev => prev.filter((_, i) => i !== idx));

  // ✅ Save: sends profile fields + draftSkills together in ONE API call
  const saveEdit = async () => {
    setSaving(true);
    setSaveErr("");
    try {
      const res = await fetch(`${API}/api/profile`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({
          first_name: draft.firstName,
          last_name:  draft.lastName,
          email:      draft.email,
          phone:      draft.phone,
          address:    draft.address,
          linkedin:   draft.linkedin,
          github:     draft.github,
          skills:     draftSkills.join(", "),
          about_me:   "",
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setSaveErr(data?.message || `Save failed (${res.status}). Please try again.`);
        setSaving(false);
        return;
      }

      // ✅ Commit draft skills to displayed skills on success
      setSkills(draftSkills);
      setProfile(prev => ({
        ...prev,
        ...draft,
        firstName:  data.first_name      || draft.firstName,
        lastName:   data.last_name       || draft.lastName,
        department: data.department_name || draft.department,
        manager:    data.manager_name    || draft.manager,
      }));
      setSaveMsg("Profile saved successfully!");
      setTimeout(() => setSaveMsg(""), 3000);
      setEditOpen(false);
    } catch {
      setSaveErr("Network error — could not reach the server.");
    } finally {
      setSaving(false);
    }
  };

  // ✅ Cancel: original skills unchanged
  const cancelEdit = () => {
    setEditOpen(false);
    setSaveErr("");
    setDraftSkills([]);
    setDraftSkillInput("");
  };

  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}` || "EP";

  if (loading) return (
    <div style={{ textAlign: "center", padding: "3rem", color: "#e2885a" }}>Loading profile…</div>
  );

  return (
    <div style={styles.root}>
      <div style={{ padding: "1.25rem" }}>

        {/* ── Header ── */}
        <div style={styles.header}>
          <div style={styles.headerInner}>
            <div style={styles.avatar}>{initials}</div>
            <div style={styles.headerMeta}>
              <div style={styles.headerName}>{profile.firstName} {profile.lastName}</div>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "4px" }}>
                <span style={styles.headerBadge}>Employee</span>
                <span style={styles.headerSub}>{profile.department} · {profile.employee_id}</span>
              </div>
            </div>
            <button style={styles.editBtn} onClick={openEdit}>✎ Edit Profile</button>
          </div>
          <div style={styles.metaRow}>
            <span style={styles.metaItem}><UserIcon stroke="rgba(255,255,255,0.8)" size={13} /> Manager: {profile.manager}</span>
            <span style={styles.metaItem}><CalendarIcon /> Jan 2024 – Present</span>
            <span style={styles.metaItem}><MailIcon /> {profile.email}</span>
            <span style={styles.metaItem}><PhoneIcon /> {profile.phone}</span>
          </div>
        </div>

        {saveMsg && (
          <div style={{ marginBottom: "12px", padding: "10px 16px", background: "#eaf5ec", border: "0.5px solid #b5dfbf", borderRadius: "8px", color: "#2e7d4f", fontSize: "14px", fontWeight: "500" }}>
            ✓ {saveMsg}
          </div>
        )}

        {/* ── Top 4 cards ── */}
        <div style={styles.grid4}>

          {/* About Me */}
          <div style={styles.card}>
            <CardTitle>About Me</CardTitle>
            <p style={{ fontSize: "14px", color: "#666", lineHeight: "1.6" }}>
              Passionate frontend developer eager to build clean, user-friendly interfaces and deliver impactful solutions.
            </p>
          </div>

          {/* Skills — read-only display; edit via modal */}
          <div style={styles.card}>
            <CardTitle>
              Skills
              <span
                style={{ marginLeft: "auto", fontSize: "11px", color: "#e2885a", fontWeight: 500, cursor: "pointer" }}
                onClick={openEdit}
              >
                ✎ Edit
              </span>
            </CardTitle>
            <div style={{ marginTop: "4px" }}>
              {skills.length > 0
                ? skills.map((skill, i) => <span key={i} style={styles.tag}>{skill}</span>)
                : <span style={{ fontSize: "13px", color: "#bbb" }}>No skills added — click Edit to add</span>
              }
            </div>
          </div>

          {/* Contact */}
          <div style={styles.card}>
            <CardTitle>Contact</CardTitle>
            <RowItem icon={<LocationIcon />} label="Address"  value={profile.address} />
            <RowItem icon={<GlobeIcon />}    label="LinkedIn" value={profile.linkedin} valueStyle={{ color: "#e2885a" }} />
            <div style={{ ...styles.rowItem, marginBottom: 0 }}>
              <div style={styles.rowIcon}><GitHubIcon /></div>
              <div>
                <div style={styles.rowLabel}>GitHub</div>
                <div style={{ ...styles.rowVal, color: "#e2885a" }}>{profile.github}</div>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div style={styles.card}>
            <CardTitle action={<button style={styles.uploadBtn}>↑ Upload</button>}>Documents</CardTitle>
            <div style={styles.docItem}>
              <span style={styles.pdfBadge}>PDF</span>
              <span style={{ flex: 1, fontSize: "14px", color: "#1a1a1a" }}>Resume.pdf</span>
              <DownloadIcon />
            </div>
            <div style={{ ...styles.docItem, marginBottom: 0 }}>
              <span style={styles.pdfBadge}>PDF</span>
              <span style={{ flex: 1, fontSize: "14px", color: "#1a1a1a" }}>Offer Letter.pdf</span>
              <DownloadIcon />
            </div>
          </div>
        </div>

        {/* ── Bottom 2 cards ── */}
        <div style={styles.grid2}>
          <div style={styles.card}>
            <CardTitle>Employment Details</CardTitle>
            <EmpRow icon={<BriefcaseIcon />}              label="Employee ID"     value={profile.employee_id} />
            <EmpRow icon={<HomeIcon />}                   label="Department"      value={profile.department} />
            <EmpRow icon={<UserIcon />}                   label="Manager"         value={profile.manager} />
            <EmpRow icon={<CalendarIcon stroke="#e2885a" />} label="Date of Joining" value={profile.join_date ? new Date(profile.join_date).toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }) : "—"} />
            <EmpRow icon={<BriefcaseIcon />}              label="Employment Type" value="Full-Time" />
            <EmpRow icon={<ClockIcon />}                  label="Status" valueEl={
              <span style={{ ...styles.statusBadge, background: profile.status === "active" ? "#eaf5ec" : "#fdf3cd", color: profile.status === "active" ? "#2e7d4f" : "#856404" }}>
                {profile.status === "active" ? "Active Employee" : profile.status}
              </span>
            } />
          </div>
          <div style={styles.card}>
            <CardTitle>Work Progress</CardTitle>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
              <span style={{ fontSize: "14px", color: "#888" }}>Overall Progress</span>
              <span style={{ fontSize: "15px", fontWeight: "600", color: "#e2885a" }}>65%</span>
            </div>
            <div style={styles.progressBg}><div style={styles.progressFill} /></div>
            <div style={{ display: "flex", gap: "10px", marginTop: "1rem", flexWrap: "wrap" }}>
              {[{ num: "17", label: "Days Present" }, { num: "3/5", label: "Tasks Done" }, { num: "3d", label: "Leave Taken" }, { num: "81", label: "Days Left" }].map(({ num, label }) => (
                <div key={label} style={styles.statBox}>
                  <div style={styles.statNum}>{num}</div>
                  <div style={styles.statLabel}>{label}</div>
                </div>
              ))}
            </div>
            <div style={styles.infoBox}>
              <InfoIcon size={16} />
              <p style={styles.infoText}>You are on track with your goals. Keep up the great work!</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════ EDIT PROFILE MODAL ══════════════════════════════════ */}
      {editOpen && (
        <div style={styles.overlay} onClick={cancelEdit}>
          <div style={styles.modal} onClick={e => e.stopPropagation()}>
            <div style={styles.modalTitle}>
              <span style={{ ...styles.cardTitleBar, height: "18px" }} />
              Edit Profile
            </div>

            {saveErr && (
              <div style={{ marginBottom: "14px", padding: "10px 14px", background: "#fde9e9", border: "0.5px solid #f5c6c6", borderRadius: "8px", color: "#c0392b", fontSize: "13px" }}>
                ⚠ {saveErr}
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
              {[
                { key: "firstName",  label: "First Name" },
                { key: "lastName",   label: "Last Name"  },
                { key: "email",      label: "Email"      },
                { key: "phone",      label: "Phone"      },
                { key: "department", label: "Department" },
                { key: "manager",    label: "Manager"    },
              ].map(({ key, label }) => (
                <div key={key} style={styles.fieldGroup}>
                  <div style={styles.fieldLabel}>{label}</div>
                  <input
                    style={styles.fieldInput}
                    value={(draft as any)[key]}
                    onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>

            {[
              { key: "address",  label: "Address"  },
              { key: "linkedin", label: "LinkedIn" },
              { key: "github",   label: "GitHub"   },
            ].map(({ key, label }) => (
              <div key={key} style={styles.fieldGroup}>
                <div style={styles.fieldLabel}>{label}</div>
                <input
                  style={styles.fieldInput}
                  value={(draft as any)[key]}
                  onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
                />
              </div>
            ))}

            {/* ✅ Skills editor is NOW inside the modal */}
            <div style={styles.fieldGroup}>
              <div style={styles.fieldLabel}>Skills</div>
              <div style={{ marginBottom: "8px", minHeight: "28px" }}>
                {draftSkills.length > 0
                  ? draftSkills.map((skill, i) => (
                      <span key={i} style={styles.tagRemove} onClick={() => handleRemoveDraftSkill(i)} title="Click to remove">
                        {skill} ×
                      </span>
                    ))
                  : <span style={{ fontSize: "13px", color: "#bbb" }}>No skills yet — add below</span>
                }
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  style={{ ...styles.fieldInput, flex: 1 }}
                  value={draftSkillInput}
                  placeholder="Type a skill and press Enter or click Add…"
                  onChange={e => setDraftSkillInput(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAddDraftSkill(); } }}
                />
                <button
                  type="button"
                  onClick={handleAddDraftSkill}
                  style={{ padding: "8px 16px", background: "#e2885a", color: "#fff", border: "none", borderRadius: "8px", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }}
                >
                  + Add
                </button>
              </div>
            </div>

            <div style={styles.modalActions}>
              <button style={styles.cancelBtn} onClick={cancelEdit} disabled={saving}>Cancel</button>
              <button style={{ ...styles.saveBtn, opacity: saving ? 0.7 : 1 }} onClick={saveEdit} disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeProfile;