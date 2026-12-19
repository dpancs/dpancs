Create a Remotion composition named `InstagramClip` at 1080x1920, 30fps, 300 frames (10 seconds).

Brand & Style:
- Background: #0F172A with subtle animated radial gradient pulse
- Accent color: #38BDF8, Text: #FFFFFF
- Font: Inter or system sans-serif, bold weights for hooks
- Safe zone padding: paddingTop 180, paddingBottom 280, paddingLeft 80, paddingRight 140

Scene Breakdown (use <Series> or <Sequence>):
1. Hook (Frames 0–75 / 0–2.5s): Big kinetic headline slams/springs in from scale 0.85 -> 1.0: "[INSERT 5-WORD HOOK]".
2. Value / Visual (Frames 75–225 / 2.5–7.5s): Smooth transition to 3 bullet cards or an animated metric counter showing "[INSERT KEY POINT / STAT]". Stagger each item by 12 frames using spring().
3. CTA (Frames 225–300 / 7.5–10s): Clean outro card with "[INSERT CTA, e.g., Save this for later]" and a subtle pulsing arrow pointing toward the bottom-right Save icon.

Rules:
- Drive all animations strictly with useCurrentFrame(), spring(), and interpolate(). No CSS transitions or Math.random().
- Export as MP4 (H.264).
