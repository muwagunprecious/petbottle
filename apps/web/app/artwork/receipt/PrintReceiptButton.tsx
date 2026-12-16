'use client';

export function PrintReceiptButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-11 items-center justify-center rounded-xl bg-[#111216] px-6 text-sm font-bold text-white transition-colors hover:bg-amber-500 hover:text-[#111216] print:hidden"
    >
      Print / Save Receipt (PDF)
    </button>
  );
}
