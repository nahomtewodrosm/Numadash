const phrases = [
  "Manufactured in Addis",
  "Built to last",
  "Shipped nationwide",
  "Iron never lies",
  "Confirmed on Telegram",
];

function Group() {
  return (
    <div className="flex shrink-0 items-center">
      {phrases.map((phrase) => (
        <span
          key={phrase}
          className="flex items-center gap-5 pr-5 font-mono text-[10px] font-semibold tracking-[0.18em] whitespace-nowrap text-acid-ink uppercase sm:pr-8"
        >
          {phrase}
          <span className="text-[13px] leading-none">✳</span>
        </span>
      ))}
    </div>
  );
}

export function Marquee() {
  return (
    <div className="overflow-hidden border-y border-acid bg-acid py-3">
      <div className="animate-marquee flex w-max">
        <Group />
        <Group />
      </div>
    </div>
  );
}
