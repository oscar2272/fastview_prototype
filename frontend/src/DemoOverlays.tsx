export function DemoWatermark({ highlighted = false }: { highlighted?: boolean }) {
  return <span className="demo-watermark" data-highlighted={highlighted} aria-label="쇼더스 워터마크">ShortUs</span>;
}

export function DemoCaption({ timeMs, highlighted = false }: { timeMs: number; highlighted?: boolean }) {
  const text = timeMs < 23550 ? "좋은 디자인은 어디에서 시작할까요?"
    : timeMs < 48200 ? "현실적인 데이터 한 건으로 시작해 보세요."
    : "선택을 되돌릴 수 있는지 확인하세요.";
  return <span className="demo-caption" data-highlighted={highlighted}>{text}</span>;
}
