import { useState } from "react";

const GENDERS = ["Male", "Female", "Other"];
const LIFESTYLES = ["Sedentary", "Moderate", "Active"];
const SMOKING = ["No", "Yes"];
const SEVERITIES = ["Mild", "Medium", "High"];

const pick = (value, options, fallback) => (options.includes(value) ? value : fallback);

// "a, b, c" -> ["a","b","c"]; empty or "none" -> []
const toList = (text) => {
  const t = text.trim();
  if (!t || t.toLowerCase() === "none") return [];
  return t.split(",").map((s) => s.trim()).filter(Boolean);
};

export default function ProfileForm({
  initial,
  phoneNumber,
  submitLabel = "💾 Save Profile Changes",
  onSubmit,
  submitting,
  error,
}) {
  const [form, setForm] = useState(() => ({
    name: initial?.name ?? "",
    age: initial?.age ?? 30,
    gender: pick(initial?.gender, GENDERS, "Male"),
    location: initial?.location ?? "",
    lifestyle_type: pick(initial?.lifestyle_type, LIFESTYLES, "Sedentary"),
    bmi: initial?.bmi ?? 22.5,
    smoking_status: pick(initial?.smoking_status, SMOKING, "No"),
    conditions: (initial?.conditions ?? []).join(", "),
    medications: (initial?.medications ?? []).join(", "),
    allergies: (initial?.allergies ?? []).join(", "),
    // Backend GET doesn't return severity today; prefill it if it ever does
    severity: pick(initial?.severity, SEVERITIES, "Mild"),
  }));

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const hasConditions = toList(form.conditions).length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({
      phone_number: phoneNumber ?? "",
      name: form.name.trim(),
      age: Number(form.age),
      gender: form.gender,
      lifestyle_type: form.lifestyle_type,
      bmi: Number(form.bmi),
      smoking_status: form.smoking_status,
      location: form.location.trim(),
      conditions: toList(form.conditions),
      medications: toList(form.medications),
      allergies: toList(form.allergies),
      severity: hasConditions ? form.severity : "None",
    });
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <div className="grid-2">
        <label className="field">
          <span>Full Legal Name</span>
          <input value={form.name} onChange={set("name")} required />
        </label>
        <label className="field">
          <span>Lifestyle</span>
          <select value={form.lifestyle_type} onChange={set("lifestyle_type")}>
            {LIFESTYLES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Age</span>
          <input type="number" min="1" max="120" value={form.age} onChange={set("age")} required />
        </label>
        <label className="field">
          <span>BMI</span>
          <input
            type="number"
            min="10"
            max="50"
            step="0.1"
            value={form.bmi}
            onChange={set("bmi")}
            required
          />
        </label>

        <label className="field">
          <span>Biological Sex</span>
          <select value={form.gender} onChange={set("gender")}>
            {GENDERS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Tobacco Consumer?</span>
          <select value={form.smoking_status} onChange={set("smoking_status")}>
            {SMOKING.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>

        <label className="field span-2">
          <span>Location (City)</span>
          <input value={form.location} onChange={set("location")} required />
        </label>
      </div>

      <h4 className="section-title">🏥 Clinical History & Safety Profile</h4>

      <label className="field">
        <span>Diagnosed Chronic Conditions (comma separated)</span>
        <input value={form.conditions} onChange={set("conditions")} placeholder="e.g., Diabetes, Hypertension" />
      </label>
      <label className="field">
        <span>Active Maintenance Medications (comma separated)</span>
        <input value={form.medications} onChange={set("medications")} placeholder="e.g., Metformin" />
      </label>
      <label className="field">
        <span>Known Drug or Environmental Allergies (comma separated)</span>
        <input value={form.allergies} onChange={set("allergies")} placeholder="e.g., Penicillin, Dust" />
      </label>

      {hasConditions && (
        <label className="field">
          <span>General Conditions Severity</span>
          <select value={form.severity} onChange={set("severity")}>
            {SEVERITIES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      )}

      {error && <div className="alert error">❌ {error}</div>}

      <button className="btn primary" type="submit" disabled={submitting}>
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
