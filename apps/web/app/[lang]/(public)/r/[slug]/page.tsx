import { redirect } from "next/navigation";

// Predefined redirect mappings
const REDIRECTS = {
  bugs: "/home?feedback=bug",
  feedback: "/home?feedback=idea",
  donate: "https://www.paypal.me/ignacioguri",
  github: "https://github.com/ignaguri",
} as const;

type RedirectSlug = keyof typeof REDIRECTS;

interface RedirectPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function RedirectPage({ params }: RedirectPageProps) {
  const { slug } = await params;

  // Check if the slug is a valid redirect
  if (slug in REDIRECTS) {
    redirect(REDIRECTS[slug as RedirectSlug]);
  }

  // Fallback for invalid redirect slugs
  redirect("/");
}
