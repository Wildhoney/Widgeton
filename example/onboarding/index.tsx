import { useState, type PropsWithChildren } from "react";
import type { Profile, ProfileErrors } from "../types";
import { emptyProfile, OnboardingContext } from "./utils";
export function OnboardingStore({ children }: PropsWithChildren) {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [interests, setInterests] = useState<string[]>([]);
  const [reminders, setReminders] = useState(true);
  const [newsletter, setNewsletter] = useState(false);
  const [completed, setCompleted] = useState(false);
  return (
    <OnboardingContext.Provider
      value={{
        profile,
        errors,
        interests,
        reminders,
        newsletter,
        completed,
        setField(field, value) {
          setProfile((current) => ({ ...current, [field]: value }));
          setErrors((current) => ({ ...current, [field]: undefined }));
          setCompleted(false);
        },
        setErrors,
        toggleInterest(interest) {
          setInterests((current) =>
            current.includes(interest)
              ? current.filter((value) => value !== interest)
              : [...current, interest],
          );
        },
        setReminders,
        setNewsletter,
        finish: () => setCompleted(true),
        reset() {
          setProfile(emptyProfile);
          setErrors({});
          setInterests([]);
          setReminders(true);
          setNewsletter(false);
          setCompleted(false);
        },
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}
