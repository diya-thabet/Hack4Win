"use client";

import { useState } from "react";
import type { ProfileInput } from "@/lib/profile";
import { Card } from "./Card";
import { ProfileForm } from "./ProfileForm";

export function ProfileCard({ profile, onSave }: { profile: ProfileInput; onSave: (p: ProfileInput) => void }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <Card>
        <ProfileForm
          initial={profile}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            onSave(next);
            setEditing(false);
          }}
        />
      </Card>
    );
  }
  return (
    <Card>
      <h1 className="text-xl font-bold">{profile.name}</h1>
      <p className="text-sm text-stone-600 dark:text-stone-400">
        {profile.age} ans, {profile.city}
      </p>
      <p className="mt-2 text-sm">{profile.context}</p>
      <p className="text-sm text-stone-600 dark:text-stone-400">{profile.history}</p>
      <button onClick={() => setEditing(true)} className="mt-3 text-sm font-semibold text-orange-700 underline dark:text-orange-400">
        Modifier le profil
      </button>
      <p className="mt-2 text-xs text-stone-500">Patient fictif, données simulées</p>
    </Card>
  );
}
