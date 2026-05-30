import { Landmark, PiggyBank, TrendingUp } from "lucide-react";
import type { AssetType } from "@/domain/assets/types";
import { cn } from "@/lib/utils";

const iconByType = {
  fund: TrendingUp,
  deposit: Landmark,
  gold: PiggyBank,
};

const colorByType = {
  fund: "bg-emerald-600 text-white",
  deposit: "bg-blue-500 text-white",
  gold: "bg-amber-500 text-white",
};

export function AssetIcon({ type, className }: { type: AssetType; className?: string }) {
  const Icon = iconByType[type];
  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
        colorByType[type],
        className,
      )}
    >
      <Icon className="h-5 w-5" />
    </span>
  );
}
