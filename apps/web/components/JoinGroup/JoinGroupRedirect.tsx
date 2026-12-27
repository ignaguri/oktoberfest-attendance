"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import LoadingSpinner from "@/components/LoadingSpinner";
import { useTranslation } from "@/lib/i18n/client";

export function JoinGroupRedirect({ token }: { token: string }) {
  const { t } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    // Redirect to the API route which handles all the logic
    router.push(`/api/join-group?token=${encodeURIComponent(token)}`);
  }, [token, router]);

  return (
    <div className="flex min-h-screen items-start justify-center bg-gray-50">
      <div className="text-center">
        <LoadingSpinner />
        <p className="text-gray-600">{t("joinGroup.processing")}</p>
      </div>
    </div>
  );
}
