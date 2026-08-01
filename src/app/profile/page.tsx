import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileEditor } from "@/components/profile-editor";
import { ProfileExperience } from "@/components/profile/profile-experience";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProfileData } from "@/lib/supabase/queries";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Pulse Arena performance profile.",
};

export default async function ProfilePage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="page-shell grid min-h-[70vh] place-items-center py-16 text-center">
        <div className="max-w-lg">
          <h1 className="heading-section text-4xl">Connect your player profile.</h1>
          <p className="lede mt-4">
            Add the Supabase values from <code>.env.example</code> to <code>.env.local</code>, then restart the development server.
          </p>
        </div>
      </div>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");
  const data = await getProfileData();
  if (!data.profile) redirect("/signup");

  const { profile, bests, attempts, totalGames, ranks } = data;

  return (
    <ProfileExperience
      profile={profile}
      bests={bests}
      attempts={attempts}
      totalGames={totalGames}
      ranks={ranks}
      isOwner
      settings={<ProfileEditor displayName={profile.displayName} avatarKey={profile.avatarKey} />}
    />
  );
}
