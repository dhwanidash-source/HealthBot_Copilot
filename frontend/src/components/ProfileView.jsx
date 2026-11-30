import { useEffect, useState } from "react";
import { getProfile, updateProfile } from "../api";
import ProfileForm from "./ProfileForm.jsx";

export default function ProfileView({ user, onSaved }) {
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getProfile(user.userId)
      .then((p) => !cancelled && setProfile(p))
      .catch((err) => !cancelled && setLoadError(err.message));
    return () => {
      cancelled = true;
    };
  }, [user.userId]);

  async function handleSubmit(payload) {
    setSaving(true);
    setSaveError("");
    try {
      await updateProfile(user.userId, payload);
      onSaved(payload.name);
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="card wide">
      <h2>📋 Edit Patient Profile</h2>
      <p className="muted">
        Update your clinical metrics so the AI can provide accurate personalized advice.
      </p>
      {loadError && <div className="alert error">⚠️ Could not load profile data: {loadError}</div>}
      {!profile && !loadError && <p className="muted">Loading profile…</p>}
      {profile && (
        <ProfileForm
          initial={profile}
          phoneNumber={profile.phone_number}
          onSubmit={handleSubmit}
          submitting={saving}
          error={saveError}
        />
      )}
    </div>
  );
}
