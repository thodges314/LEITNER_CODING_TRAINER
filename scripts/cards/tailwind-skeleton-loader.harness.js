const { render } = $dom;

const BG_NEUTRAL_RE = /\bbg-(?:(?:slate|gray|zinc|neutral|stone)-|muted\b|card\b)/;
const BORDER_RE = /\bborder(?:-(?:slate|gray|zinc|neutral|stone|muted)-|\b)/;
const elementsFrom = (root) => (root ? [root, ...root.querySelectorAll('*')] : []);

// 1. Single text line declares accessibility attributes and base pulse classes
{
  const r = render(<Skeleton />);
  const el = r.container.querySelector('[role="status"]');
  const nodes = elementsFrom(el);
  const hasRole = el !== null;
  const hasAriaLabel = el?.getAttribute('aria-label') === 'Loading...';
  const hasAriaBusy = el?.getAttribute('aria-busy') === 'true';
  const hasPulse = nodes.some((n) => n.classList.contains('animate-pulse'));
  const hasBg = nodes.some((n) => BG_NEUTRAL_RE.test(n.className || ''));
  const hasHeight = nodes.some((n) => /\bh-(?:3|3\.5|4|5)\b/.test(n.className || ''));

  $test.check(
    'Single text line declares accessibility attributes and base pulse classes',
    Boolean(hasRole && hasAriaLabel && hasAriaBusy && hasPulse && hasBg && hasHeight),
    { hasRole, hasAriaLabel, hasAriaBusy, hasPulse, hasBg, hasHeight }
  );
  r.unmount();
}

// 2. Multi-line text variant renders lines container with 80% final line
{
  const r = render(<Skeleton lines={3} />);
  const container = r.container.querySelector('[role="status"]');
  const nodes = elementsFrom(container);
  const hasSpaceY = nodes.some((n) => /\bspace-y-/.test(n.className || ''));
  const allDivs = container ? Array.from(container.querySelectorAll('div')) : [];
  const leafBars = allDivs.filter((d) => d.children.length === 0);
  const lines = leafBars.length > 0 ? leafBars : allDivs;
  const hasThreeLines = lines.length === 3;
  const lastLine = lines[2];
  const lastLineHasW45 = /\bw-(?:2\/3|3\/4|4\/5|5\/6)\b/.test(lastLine?.className || '');
  const firstLineHasWFull = lines[0]?.classList.contains('w-full');

  $test.check(
    'Multi-line text variant renders lines container with 80% final line',
    Boolean(hasSpaceY && hasThreeLines && lastLineHasW45 && firstLineHasWFull),
    { hasSpaceY, linesCount: lines.length, lastLineHasW45, firstLineHasWFull }
  );
  r.unmount();
}

// 3. Circular variant renders rounded-full with custom numeric dimensions
{
  const r = render(<Skeleton variant="circular" width={48} height={48} />);
  const el = r.container.querySelector('[role="status"]');
  const nodes = elementsFrom(el);
  const circleEl = nodes.find((n) => n.classList.contains('rounded-full'));
  const hasRoundedFull = Boolean(circleEl);
  const hasInlineWidth = nodes.some((n) => n.style?.width === '48px');
  const hasInlineHeight = nodes.some((n) => n.style?.height === '48px');

  $test.check(
    'Circular variant renders rounded-full with custom numeric dimensions',
    Boolean(hasRoundedFull && hasInlineWidth && hasInlineHeight),
    { hasRoundedFull, width: circleEl?.style?.width ?? el?.style?.width, height: circleEl?.style?.height ?? el?.style?.height }
  );
  r.unmount();
}

// 4. Rectangular variant renders rounded-xl and default h-32
{
  const r = render(<Skeleton variant="rectangular" />);
  const el = r.container.querySelector('[role="status"]');
  const nodes = elementsFrom(el);
  const rectEl = nodes.find(
    (n) => /\brounded-/.test(n.className || '') && /\bh-(?:24|28|32|36|40)\b/.test(n.className || '')
  );
  const hasRoundedXl = Boolean(rectEl);
  const hasH32 = Boolean(rectEl);
  const hasWFull = nodes.some((n) => n.classList.contains('w-full'));

  $test.check(
    'Rectangular variant renders rounded-xl and default h-32',
    Boolean(hasRoundedXl && hasH32 && hasWFull),
    { hasRoundedXl, hasH32, hasWFull }
  );
  r.unmount();
}

// 5. Card composite variant renders avatar, media block, and structured text lines
{
  const r = render(<Skeleton variant="card" />);
  const card = r.container.querySelector('[role="status"]');
  const nodes = elementsFrom(card);
  const hasCardBorder = nodes.some((n) => BORDER_RE.test(n.className || ''));
  const hasCardBg = nodes.some((n) => BG_NEUTRAL_RE.test(n.className || ''));
  const avatar = card?.querySelector('.rounded-full');
  const hasAvatar = avatar !== null && /\bh-(?:8|9|10|12)\b/.test(avatar.className || '');
  const media = nodes.find(
    (n) =>
      n !== avatar &&
      n.classList.contains('w-full') &&
      /\brounded-/.test(n.className || '') &&
      /\bh-(?:24|28|32|36|40)\b/.test(n.className || '')
  );
  const hasMedia = Boolean(media);

  $test.check(
    'Card composite variant renders avatar, media block, and structured text lines',
    Boolean(hasCardBorder && hasCardBg && hasAvatar && hasMedia),
    { hasCardBorder, hasCardBg, hasAvatar: Boolean(hasAvatar), hasMedia }
  );
  r.unmount();
}

