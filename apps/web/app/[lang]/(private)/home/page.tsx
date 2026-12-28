"use client";

import { useFestival } from "@prostcounter/shared/contexts";
import Image from "next/image";

import { AchievementHighlight } from "@/components/achievements/AchievementHighlight";
import { CrowdStatusCard } from "@/components/crowd/CrowdStatusCard";
import { FriendRequestsBanner } from "@/components/friends/FriendRequestsBanner";
import { GameHomeCard } from "@/components/Game/GameHomeCard";
import MyGroups from "@/components/MyGroups/MyGroups";
import { NewsFeed } from "@/components/NewsFeed";
import ShareAppButton from "@/components/ShareAppButton";
import { TutorialOverlay } from "@/components/Tutorial/TutorialOverlay";
import { TutorialProvider } from "@/components/Tutorial/TutorialProvider";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { useTutorialStatus } from "@/hooks/useProfile";
import { getFestivalStatus } from "@/lib/festivalConstants";
import { useTranslation } from "@/lib/i18n/client";
import LogoImage from "@/public/android-chrome-512x512.png";

import FestivalStatus from "./FestivalStatus";
import Highlights from "./Highlights";
import LeaderboardPreview from "./LeaderboardPreview";
import MapButton from "./MapButton";
import MissingFields from "./MissingFields";
import { QuickAttendanceWrapper } from "./QuickAttendanceWrapper";
import { SignupSourceCard } from "./SignupSourceCard";

export default function Home() {
  const { t } = useTranslation();
  const { currentFestival } = useFestival();
  const { data: tutorialStatus, loading: isTutorialStatusLoading } = useTutorialStatus();

  const isActive = currentFestival && getFestivalStatus(currentFestival) === "active";

  return (
    <TutorialProvider
      tutorialCompleted={tutorialStatus?.tutorial_completed ?? false}
      isLoadingStatus={isTutorialStatusLoading}
    >
      <div className="flex max-w-lg flex-col items-center gap-4">
        <header className="flex flex-row items-center gap-4">
          <Image src={LogoImage} alt={t("app.logo")} className="inline-block size-20 sm:size-24" />
          <h1 className="text-4xl font-extrabold sm:text-5xl" translate="no">
            <span className="text-yellow-600">Prost</span>
            <span className="text-yellow-500">Counter</span>
          </h1>
        </header>

        <div className="flex w-full flex-col gap-4">
          <div data-tutorial="festival-status" className="self-center">
            <FestivalStatus />
          </div>
          <div data-tutorial="quick-attendance" className="w-full">
            <QuickAttendanceWrapper />
          </div>
        </div>

        <SignupSourceCard />

        <FriendRequestsBanner />

        {isActive && (
          <div className="w-full">
            <CrowdStatusCard />
          </div>
        )}

        {currentFestival && !isActive && <GameHomeCard />}

        <div data-tutorial="news-feed" className="w-full">
          <NewsFeed />
        </div>

        <div className="flex flex-col gap-4">
          <MissingFields />

          <div data-tutorial="highlights" className="flex flex-col gap-4">
            <Highlights />
            <LeaderboardPreview />
            <AchievementHighlight />
          </div>

          <Separator decorative />

          <div data-tutorial="groups">
            <MyGroups />
          </div>

          <Separator decorative />

          <div className="flex flex-col items-center gap-2" data-tutorial="map-share">
            <MapButton />
            <ShareAppButton />
          </div>
        </div>

        <Separator decorative />

        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="item-1">
            <AccordionTrigger className="px-2">{t("landing.features.title")}</AccordionTrigger>
            <AccordionContent className="max-w-80">
              <p className="text-center text-balance text-gray-600">{t("landing.description")}</p>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <TutorialOverlay />
      </div>
    </TutorialProvider>
  );
}
