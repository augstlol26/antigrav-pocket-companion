# Design System: Antigrav Pocket Companion

<!-- impeccable:design-schema 1 -->

## Platform & Form Factor

- Target: Native Android (API 24 to 35) & Progressive Web App (Mobile Chrome)
- Orientation: Portrait, edge-to-edge layout with `safe-area-inset` support
- Touch Target Floor: ≥48×48 dp for every interactive surface with ≥8 dp spacing

## Visual World & Metaphor

- Inspiration: Character Goods Catalog (`pop-culture-shelf-character-goods-catalog`) fused with modern Material Design 3.
- Mascot: "Barnaby", an animated vector bear providing continuous, glanceable feedback on the desktop agent's cognitive load without requiring terminal inspection.
- Color Philosophy: OLED Deep Midnight Ground (`#0B0F17`) for low power consumption when resting on a nightstand or coffee table, elevated surfaces (`#141C2B`, `#1B263B`), warm buttery cream accents (`#FFE5A3`), electric cyan signals (`#38BDF8`), and urgent attention amber (`#F59E0B`).

## Color Roles & Tokens

```css
--color-bg: #0B0F17;              /* Deep OLED ground */
--color-surface: #141C2B;         /* Base cards & top app bar */
--color-surface-elevated: #1B263B;/* Interactive options & input fields */
--color-surface-subtle: #24324C;  /* Chips & dividers */
--color-border: #2D3D5A;          /* Crisp structural separation */

--color-text-primary: #F8FAFC;    /* High contrast (≥12:1) */
--color-text-secondary: #94A3B8;  /* Tinted secondary copy (≥4.5:1) */
--color-text-tertiary: #64748B;   /* Auxiliary metadata */

--color-primary: #38BDF8;         /* Electric cyan action & focus rings */
--color-primary-container: #0369A1;
--color-on-primary: #082F49;

--color-accent-amber: #F59E0B;    /* Decision required state */
--color-accent-emerald: #10B981;  /* All-clear / desk-free status */
--color-error: #EF4444;           /* Emergency halt & kill switch */
```

## Typography

- System Stack: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- Display / Headings: Bold weights (700-800) with compact tracking (`-0.01em`)
- Body Copy: 15px / 1.5 line-height for effortless handheld readability
- Code / Telemetry: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas`

## Motion & Mascot State Choreography

1. **Working / Thinking**:
   - Laptop screen glows with cyan light emission
   - Left & right paws alternate rapid typing rhythm (0.22s alternate)
   - Code spark particles ascend and dissipate
   - Ears subtly twitch every 1.2s
2. **Waiting for Decision**:
   - Barnaby raises a high-contrast signboard ("DECISION: TAP BELOW")
   - Inquisitive tilted brows and curious head sway
   - Pulsing amber attention perimeter
   - Audio: Harmonic two-tone chime (E5 -> A5) + dual haptic buzz
3. **Idle / Sleeping**:
   - Soft plush pillow rests beneath paws
   - Floating "Zzz" bubble cascade (3s linear drift)
   - Rhythmic torso breathing expansion (3.2s ease-in-out)
4. **Completed / Celebrating**:
   - Leaping hop animation
   - Waving celebratory coffee mug (0.8s sway)
   - Multicolored confetti cascade (38BDF8, FBBF24, F472B6, 34D399)
   - Audio: Rising four-note melodic triad (C5 -> E5 -> G5 -> C6)
5. **Emergency Halt**:
   - Red barrier emblem with pause geometry
   - 1.1s hold-to-confirm touch gesture preventing mis-clicks
   - Audio: Low sawtooth damping stop tone

## Computer Required ("Desk Tasks") Protocol

- Provides an explicit, persistent list of actions that genuinely require sitting at the physical keyboard.
- Automatically notifies the phone user with a badge count:
  - When tasks exist: `DESK NEEDED` warning badge.
  - When clear: `ALL CLEAR ☕` badge, giving the user peace of mind to stay relaxed on the couch.

