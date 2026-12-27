import { Suspense } from "react";

import LoadingSpinner from "@/components/LoadingSpinner";
import MyGroups from "@/components/MyGroups/MyGroups";
import { MyTaggedPhotos } from "@/components/photo-tags/MyTaggedPhotos";
import { Separator } from "@/components/ui/separator";
import { getTranslations } from "@/lib/i18n/server";

import CarryOverGroups from "./CarryOverGroups";
import { CreateGroupForm } from "./CreateGroupForm";
import { JoinGroupForm } from "./JoinGroupForm";
import PendingInvitations from "./PendingInvitations";

export default async function GroupsPage({ params }: { params: Promise<{ lang: string }> }) {
  const t = getTranslations((await params).lang);

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t("groups.pageTitle")}</h1>
      </div>

      <Suspense fallback={<LoadingSpinner />}>
        <div className="flex flex-col gap-6">
          <PendingInvitations />
          <CarryOverGroups />
          <MyTaggedPhotos />
          <section className="card">
            <MyGroups showGroupsLink={false} />
          </section>
          <section className="card">
            <JoinGroupForm />
            <Separator />
            <CreateGroupForm />
          </section>
        </div>
      </Suspense>
    </div>
  );
}
