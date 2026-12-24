import { PROD_URL } from "@prostcounter/shared/constants";
import type { Metadata } from "next";

import { Gardens } from "@/components/Game/landing/Gardens";
import { HelpAndPrivacy } from "@/components/Game/landing/HelpAndPrivacy";
import { Hero } from "@/components/Game/landing/Hero";
import { HowItPlays } from "@/components/Game/landing/HowItPlays";
import { Modes } from "@/components/Game/landing/Modes";

const TITLE = "Biergarten Rush: pour, carry, serve the Maß";
const DESCRIPTION =
  "You're the server in a Munich beer garden, and everyone is thirsty. A free arcade game. Play it in your browser.";
const PAGE_URL = `${PROD_URL}/biergarten-rush`;
const SHARE_IMAGE = {
  url: "/images/biergarten-rush/share.jpg",
  width: 1200,
  height: 630,
  alt: "The festival tent in Biergarten Rush, with the brass band, guests and the Dackel",
};

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: "ProstCounter",
    images: [SHARE_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [SHARE_IMAGE],
  },
};

/** The game's page. Its Settings and its store listings link here for help and privacy, so those stay on it. */
export default function BiergartenRushPage() {
  return (
    <>
      <Hero />
      <HowItPlays />
      <Gardens />
      <Modes />
      <HelpAndPrivacy />
    </>
  );
}
