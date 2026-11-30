import { useState } from "react";
import Login from "./components/Login.jsx";
import Onboarding from "./components/Onboarding.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Chat from "./components/Chat.jsx";
import ProfileView from "./components/ProfileView.jsx";

const SESSION_KEY = "healthbot_session";

function loadSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(loadSession); // { userId, name }
  const [view, setView] = useState("chat"); // "chat" | "profile"
  const [onboardPhone, setOnboardPhone] = useState(null);

  function login(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser(session);
    setOnboardPhone(null);
    setView("chat");
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
    setOnboardPhone(null);
    setView("chat");
  }

  function profileSaved(newName) {
    login({ ...user, name: newName });
  }

  if (!user) {
    return (
      <div className="auth-screen">
        <h1 className="app-title">🩺 Healthcare Intelligence</h1>
        {onboardPhone ? (
          <Onboarding
            phone={onboardPhone}
            onDone={login}
            onBack={() => setOnboardPhone(null)}
          />
        ) : (
          <Login onLogin={login} onNeedsOnboarding={setOnboardPhone} />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Sidebar user={user} view={view} onNavigate={setView} onLogout={logout} />
      <main className="main-pane">
        <h1 className="app-title">🩺 Healthcare Intelligence</h1>
        {/* Chat stays mounted so the conversation survives visiting the profile page */}
        <div className={view === "chat" ? "pane" : "pane hidden"}>
          <Chat user={user} />
        </div>
        {view === "profile" && (
          <div className="pane scroll">
            <ProfileView user={user} onSaved={profileSaved} />
          </div>
        )}
      </main>
    </div>
  );
}
