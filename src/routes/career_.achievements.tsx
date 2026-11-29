import { createFileRoute } from "@tanstack/react-router";
import { MonoLabel } from "@/components/pf/Bits";
import { BadgeShelf } from "@/components/pf/BadgeShelf";
import { CareerScreen } from "@/components/pf/CareerBits";
import { useCareer } from "@/hooks/use-career";
import { pageHead } from "@/lib/meta";

export const Route = createFileRoute("/career_/achievements")({
  head: () => pageHead("Achievements", "Badges you earn as you learn, build and apply."),
  component: AchievementsPage,
});

function AchievementsPage() {
  const { badges, earned } = useCareer();
  return (
    <CareerScreen label="— Achievements" title={["Small wins,", "kept forever."]}>
      <MonoLabel className="mb-4 block">— {earned.length} / {badges.length} earned</MonoLabel>
      <BadgeShelf badges={badges} />
    </CareerScreen>
  );
}
