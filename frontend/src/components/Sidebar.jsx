export default function Sidebar({ user, view, onNavigate, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <h3>👤 {user.name}</h3>
        <span className="muted small">ID: {user.userId}</span>
      </div>
      <nav className="sidebar-nav">
        <button
          className={`nav-btn ${view === "chat" ? "active" : ""}`}
          onClick={() => onNavigate("chat")}
        >
          💬 Chat Interface
        </button>
        <button
          className={`nav-btn ${view === "profile" ? "active" : ""}`}
          onClick={() => onNavigate("profile")}
        >
          📋 Edit Patient Profile
        </button>
      </nav>
      <button className="nav-btn logout" onClick={onLogout}>
        🚪 Logout
      </button>
    </aside>
  );
}
