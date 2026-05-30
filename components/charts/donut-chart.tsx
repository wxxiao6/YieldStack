export function DonutChart({
  fund,
  deposit,
  gold,
}: {
  fund: number;
  deposit: number;
  gold: number;
}) {
  const total = Math.max(fund + deposit + gold, 1);
  const fundPct = (fund / total) * 100;
  const depositPct = (deposit / total) * 100;
  const goldPct = (gold / total) * 100;

  return (
    <div className="flex items-center gap-6">
      <div
        className="h-28 w-28 rounded-full"
        style={{
          background: `conic-gradient(#047c43 0 ${fundPct}%, #2f7af8 ${fundPct}% ${
            fundPct + depositPct
          }%, #e7a414 ${fundPct + depositPct}% ${fundPct + depositPct + goldPct}%)`,
        }}
      >
        <div className="m-auto grid h-full w-full place-items-center">
          <div className="h-14 w-14 rounded-full bg-white" />
        </div>
      </div>
      <div className="space-y-3 text-sm">
        <Legend label="基金" value={fundPct} color="bg-emerald-600" />
        <Legend label="存款" value={depositPct} color="bg-blue-500" />
        <Legend label="黄金" value={goldPct} color="bg-amber-500" />
      </div>
    </div>
  );
}

function Legend({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-slate-500">{label}</span>
      <span className="font-bold text-slate-900">{value.toFixed(1)}%</span>
    </div>
  );
}
