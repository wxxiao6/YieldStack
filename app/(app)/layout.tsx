import type { ReactNode } from "react";
import { BottomTabBar } from "@/components/layout/bottom-tab-bar";
import { requireUser } from "@/server/auth/user";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return (
    <>
      {children}
      <BottomTabBar />
    </>
  );
}
