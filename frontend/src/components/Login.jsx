import { useState } from "react";
import { checkPhone } from "../api";

export default function Login({ onLogin, onNeedsOnboarding }) {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const value = phone.trim();
    if (!value) return;
    setLoading(true);
    setError("");
    try {
      const data = await checkPhone(value);
      if (data.exists) {
        onLogin({ userId: data.user_id, name: data.name });
      } else {
        onNeedsOnboarding(value);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>🔐 Patient Portal Login</h2>
      <label className="field">
        <span>Mobile Phone Number</span>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="e.g., +917123456789"
          autoFocus
        />
      </label>
      {error && <div className="alert error">❌ {error}</div>}
      <button className="btn primary" type="submit" disabled={loading || !phone.trim()}>
        {loading ? "Checking…" : "Verify Identity & Enter"}
      </button>
    </form>
  );
}
