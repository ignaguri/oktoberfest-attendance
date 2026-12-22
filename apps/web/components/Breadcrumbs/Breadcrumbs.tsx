"use client";

import { useTranslation } from "@prostcounter/shared/i18n";
import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import React, { useMemo } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useGroupName } from "@/hooks/useGroups";
import { publicPathname } from "@/lib/utils/marketingUrl";

function isUUID(str: string) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

function formatSegmentName(segment: string): string {
  return segment
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

interface BreadcrumbSegment {
  href: string;
  title: string;
  isLast: boolean;
  isUUID: boolean;
  groupId?: string;
}

export default function Breadcrumbs() {
  const { t } = useTranslation();
  // Strips the internal [lang] segment: while this renders on the server the
  // path is the rewritten one, and comparing different shapes on each side of
  // hydration both mismatches and shows the locale as a crumb.
  const pathname = publicPathname(usePathname());

  const breadcrumbs = useMemo(() => {
    // Don't show breadcrumbs on home page
    if (pathname === "/" || pathname === "/home") {
      return [];
    }

    // A user profile is reached from a modal anywhere in the app, so there is no
    // chain to show: `/user` is not a route, and the UUID would otherwise be run
    // through the group-name lookup below and render as "Unknown Group".
    if (pathname.startsWith("/user/")) {
      return [];
    }

    // Same for the admin user timeline: `/admin/users` is not a route (users are
    // a tab of /admin), and the page has its own link back to the dashboard.
    if (pathname.startsWith("/admin/users/")) {
      return [];
    }

    const segments = pathname.split("/").filter((segment) => segment !== "");
    const newBreadcrumbs: BreadcrumbSegment[] = [];

    // Translation key mapping for common segments
    const getTranslatedTitle = (segment: string): string => {
      const segmentLower = segment.toLowerCase();
      const keyMap: Record<string, string> = {
        groups: "navigation.breadcrumbs.groups",
        profile: "navigation.breadcrumbs.profile",
        attendance: "navigation.breadcrumbs.attendance",
        achievements: "navigation.breadcrumbs.achievements",
        settings: "navigation.breadcrumbs.settings",
        calendar: "navigation.breadcrumbs.calendar",
        leaderboard: "navigation.breadcrumbs.leaderboard",
        play: "navigation.breadcrumbs.play",
      };

      if (keyMap[segmentLower]) {
        return t(keyMap[segmentLower]);
      }

      // Fallback to formatted segment name for unknown segments
      return formatSegmentName(segment);
    };

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];
      const href = `/${segments.slice(0, i + 1).join("/")}`;
      const title = getTranslatedTitle(segment);
      const isLast = i === segments.length - 1;
      const isUUIDSegment = isUUID(segment);

      newBreadcrumbs.push({
        href,
        title,
        isLast,
        isUUID: isUUIDSegment,
        groupId: isUUIDSegment ? segment : undefined,
      });
    }

    // Apply the existing filtering logic
    if (newBreadcrumbs.length > 0) {
      if (
        newBreadcrumbs[0].title.toLowerCase() === t("navigation.breadcrumbs.home").toLowerCase()
      ) {
        newBreadcrumbs.shift();
      } else if (newBreadcrumbs[0].title.toLowerCase() === "group settings") {
        const last = newBreadcrumbs.pop();
        const secondLast = newBreadcrumbs.pop();
        if (last && secondLast) {
          last.isLast = false;
          last.href = last.href.replace("group-settings", "groups");
          newBreadcrumbs.push(last);
          secondLast.isLast = true;
          secondLast.title = t("navigation.breadcrumbs.settings");
          newBreadcrumbs.push(secondLast);
        }
      }
    }

    return newBreadcrumbs;
  }, [pathname, t]);

  if (breadcrumbs.length === 0) return null;

  return (
    <Breadcrumb className="mb-2">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/">{t("navigation.breadcrumbs.home")}</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        {breadcrumbs.map(({ href, title, isLast, isUUID, groupId }, index) => (
          <BreadcrumbSegment
            key={href}
            href={href}
            title={title}
            isLast={isLast}
            isUUID={isUUID}
            groupId={groupId}
            showSeparator={index < breadcrumbs.length - 1}
          />
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function BreadcrumbSegment({
  href,
  title,
  isLast,
  isUUID,
  groupId,
  showSeparator,
}: BreadcrumbSegment & { showSeparator: boolean }) {
  const { t } = useTranslation();
  const { data: groupName, loading, error } = useGroupName(groupId || "");

  const displayTitle = isUUID
    ? loading
      ? t("common.status.loading")
      : error
        ? t("common.status.unknownGroup")
        : groupName || t("common.status.unknownGroup")
    : title;

  return (
    <React.Fragment>
      <BreadcrumbItem>
        {isLast ? (
          <BreadcrumbPage>{displayTitle}</BreadcrumbPage>
        ) : (
          <BreadcrumbLink asChild>
            <Link href={href}>{displayTitle}</Link>
          </BreadcrumbLink>
        )}
      </BreadcrumbItem>
      {showSeparator && <BreadcrumbSeparator />}
    </React.Fragment>
  );
}
