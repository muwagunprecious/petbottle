export function OnboardingSteps({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, title: 'Your details', sub: '30 sec', icon: '👤' },
    { num: 2, title: 'Donate ₦1,000', sub: '1 min', icon: '💛' },
    { num: 3, title: 'Invite 3', sub: 'WhatsApp', icon: '🤝' },
  ];

  return (
    <div className="mb-8 rounded-[8px] border border-[#e5e7eb] bg-[#FAFAFA] p-4">
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((s) => {
          const done = s.num < currentStep;
          const active = s.num === currentStep;
          return (
            <div
              key={s.num}
              className={`flex items-center gap-2.5 rounded-[6px] border p-2.5 sm:p-3 ${
                active
                  ? 'border-[#F5A000] bg-white'
                  : done
                  ? 'border-[#111111] bg-[#111111] text-white'
                  : 'border-transparent bg-white/60 text-[#525252]'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  active
                    ? 'bg-[#F5A000] text-[#111111]'
                    : done
                    ? 'bg-[#F5A000] text-[#111111]'
                    : 'bg-[#e5e7eb] text-[#525252]'
                }`}
              >
                {done ? '✓' : s.num}
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs sm:text-sm font-medium">{s.title}</p>
                <p
                  className={`text-[11px] ${
                    done ? 'text-[#F5A000]' : 'text-[#525252]'
                  }`}
                >
                  {s.sub}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
