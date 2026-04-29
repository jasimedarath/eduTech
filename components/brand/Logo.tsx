import Image from "next/image";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-[88px] w-[88px] place-items-center overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-lg shadow-slate-300/30">
        <Image
          src="/brand/logo-uploaded.png"
          alt="EquipAI brand logo"
          width={72}
          height={72}
          className="h-[72px] w-[72px] object-contain"
          priority={compact}
        />
      </div>
      {!compact ? (
        <div>
          <p className="text-lg font-semibold leading-none tracking-[0.08em] text-[var(--primary-ink)]">
            EquipAI
          </p>
          <p className="text-sm text-stone-500">Equipping every student with the power of AI</p>
        </div>
      ) : null}
    </div>
  );
}
