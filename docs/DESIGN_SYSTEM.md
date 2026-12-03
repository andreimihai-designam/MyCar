# Obsidian design system
Background #0B0D10; surface #15191F; border #252B33; silver #C0C7D1; text #F4F5F7; secondary #8993A2; success #34C759; warning #FFB020; critical #FF453A.
8px spacing; 12–16px cards; minimum 44px controls; mobile bottom navigation and desktop sidebar; safe area insets and visible focus. Reduced-motion overrides.
Inter and JetBrains Mono are desired, with system fallbacks until locally bundled fonts are introduced; no runtime font CDN. Never encode state through color alone.
Empty, loading, error, offline and success states must reflect actual behavior. No artificial vehicle metrics.
