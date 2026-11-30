import { useState } from "react";
import { checkPhone, onboardUser } from "../api";
import ProfileForm from "./ProfileForm.jsx";

export default function Onboarding({ phone, onDone, onBack }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(payload) {
    setSaving(true);
    setError("");
    try {
      await onboardUser(payload);
      const res = await checkPhone(phone);
      if (res.exists) {
        onDone({ userId: res.user_id, name: res.name });
      } else {
        setError("Registration succeeded but we could not sign you in. Please log in again.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card wide">
      <h2>📝 Create Your Patient Profile</h2>
      <p className="muted">
        No account found for <strong>{phone}</strong>. Fill in your details to get started.
      </p>
      <ProfileForm
        phoneNumber={phone}
        submitLabel="Create Profile & Enter"
        onSubmit={handleSubmit}
        submitting={saving}
        error={error}
      />
      <button className="btn link" type="button" onClick={onBack} disabled={saving}>
        ← Use a different number
      </button>
    </div>
  );
}
