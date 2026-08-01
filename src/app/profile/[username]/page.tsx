import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileExperience } from "@/components/profile/profile-experience";
import { getProfileData } from "@/lib/supabase/queries";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `@${username}`,
    description: `Pulse Arena stats and rankings for @${username}.`,
  };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const data = await getProfileData(username);
  if (!data.profile && !data.error) notFound();
  if (!data.profile) {
    return (
      <div className="page-shell grid min-h-[70vh] place-items-center py-16 text-center text-zinc-500">
        {data.error}
      </div>
    );
  }

  const { profile, bests, attempts, totalGames, ranks } = data;

  return (
    <ProfileExperience
      profile={profile}
      bests={bests}
      attempts={attempts}
      totalGames={totalGames}
      ranks={ranks}
    />
  );
}
