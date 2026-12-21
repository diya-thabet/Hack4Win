"use client";

import { useState } from "react";
import type { ProfileInput } from "@/lib/profile";
import { ProfileForm } from "./ProfileForm";

export function ProfileCard({ profile, onSave }: { profile: ProfileInput; onSave: (p: ProfileInput) => void }) {
  const [editing, setEditing] = useState(false);

  return (
    <section>
      <h2 className="text-2xl font-bold">Profil</h2>
      {editing ? (
        <ProfileForm
          initial={profile}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSave(next);
            setEditing(false);
          }}
        />
      ) : (
        <>
          <p className="mt-3 text-lg font-semibold">{profile.name}</p>
          <p>
            {profile.age} ans, {profile.city}
          </p>
          <p className="mt-2">{profile.context}</p>
          <p className="text-ink-soft">{profile.history}</p>
          <button onClick={() => setEditing(true)} className="btn btn-quiet mt-4">
            Modifier le profil
          </button>
        </>
      )}
    </section>
  );
}
