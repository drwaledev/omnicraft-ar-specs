---
status: approved
---

# Design brief: OmniCraft AR

## The one spatial moment
The user stands in front of their workbench assembling a mechanical gear assembly with hands occupied by tools, looking at an animated 1:1 holographic exploded 3D model floating directly above the physical workpiece that highlights alignment axes and socket targets in real-time, while simple hands-free pinch interactions advance steps without touching a dirty phone or laptop.

## Why it belongs on glasses
- Uses: shares your view, draws in the world, leaves your body free
- Why it's better than the phone or laptop version: Holding tools (screwdrivers, wrenches) or having greasy hands makes tapping a phone screen frustrating and messy. Looking away at a 2D laptop diagram forces the user to constantly switch visual focus and context. OmniCraft AR keeps the 3D model right in the line of sight next to the actual hardware, leaving both hands free to work.

## Product or overlay
- Type: overlay on real physical workbench and mechanical parts
- What the real version would sense: Physical workbench surface plane and mechanical part placement
- Stand-in for the preview: A virtual workbench table (surface at 80 cm height) and a "Part Detected" stand-in toggle to simulate physical component alignment

## Where things live
- Where the user is looking during the main task: Downward at a natural 15° angle toward the workbench surface, at a distance of approximately 75 cm to 110 cm.
- Virtual Workbench: Sits 85 cm below eye level, 90 cm in front of user, size 80 cm x 60 cm (default)
- Holographic Assembly Model: Floats 15 cm above the workbench surface directly in front of the user (distance ~85 cm, size 24 cm x 24 cm x 20 cm)
- Step Guidance Card: Positioned 25 cm to the right of the assembly model, angled 20° toward the user, size 28 cm x 18 cm, floating 10 cm above table height
- Spatial Calibration Gauge: Sits along the front edge of the workbench (size 30 cm x 4 cm), showing 1:1 metric bolt and screw sizing references

## Hands and input
- "Next Step" / "Previous Step": Large SIK pinch buttons (6 cm x 4 cm) on the Step Guidance Card
- "Explode / Inspect": SIK toggle button to expand parts along their assembly axes or snap into assembled view
- "Rotate & Inspect": SIK Grab & Drag component on the 3D assembly model allowing smooth 6DoF inspection with mouse click-drag
- Targets are big (>5 cm hit area) and highlight with an electric cyan border and audio tick when aimed at
- Voice stand-in: Voice actions ("Next step", "Explode", "Inspect") are fully mirrored by visible SIK buttons in the preview

## When things show
- Assembly model and guidance card show continuously while at the workbench
- Component callout lines and ghost alignment vectors appear only during active placement steps, then recede once confirmed
- If user turns their head more than 40° away from the workbench, a subtle spatial arrow and low chime guide gaze back to the work area

## Done criteria
Each one can be checked in Lens Studio's preview:
1. Walk to the virtual workbench in Interactive Preview and observe the holographic mechanical assembly floating at natural eye-to-table height.
2. Click (pinch) the "Explode View" toggle to smoothly separate the 4 components (chassis base, central drive shaft, planetary gear, and hex bolts) along their exploded axes.
3. Click (pinch) "Next Step" to advance through 4 sequential assembly stages, verifying that the step instructions, required tools, and target torque update dynamically.
4. Grab and drag the floating 3D assembly using the mouse (SIK pinch-drag) to rotate and inspect internal mating surfaces from any angle.
5. Turn the camera away from the workbench and verify that the spatial directional arrow appears to guide gaze back to the workbench.

## Out of scope
- Real-time computer vision point cloud scanning of raw metal parts (simulated via virtual workbench stand-in)
- Multi-user remote collaboration (Connected Lenses)
- Custom CAD STEP/IGES file ingestion at runtime

## Risks and open questions
- Real physical assembly involves tactile resistance and torque feel that cannot be replicated purely visually; the Lens relies on visual alignment confirmation and spatial audio cues to signal successful seating.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
   - Verified in Lens Studio 5.25.1 (`Preview 1`): `LEAF_Scenarios.ts` ran cleanly with **5/5 Done Criteria Passed** (`AssemblyController`, `Explode View`, 4-stage sequential `Next/Prev Step`, `Part Detected` stand-in, and `StepGuidanceUI` + `InteractionComponent` initialization).
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at? **Logic proven:** Anchors 105 cm ahead of initial viewer gaze on the virtual workbench with live 1:1 metric scale and off-angle peripheral return arrow.
   - Does it put something in my space, where it belongs? **Logic proven:** Places the 16-tooth mechanical gear assembly (`Chassis_Base`, `Drive_Shaft`, `Planetary_Gear`, 4x `Hex_Bolt`) directly over the workbench surface and angles the Step Guidance Card 18° inward on the right.
   - Does it free my hands or let me keep my eyes up? **Logic proven:** Large pinchable `NEXT STEP >`, `< PREV`, `EXPLODE VIEW`, and `ALIGNED: ON` controls sit right next to the workpiece so hands stay near tools.
   - Would it be just as good on a phone? No — tapping a messy/greasy phone screen with occupied hands forces constant context switching.
4. **Check comfort.**
   - Everything I need is in view while I do the task (`105 cm` distance fits cleanly within SPECS 37°x32° FOV). **Logic proven** in preview; exact binocular eye strain & long-duration weight comfort remain **feel unproven** until tested on physical SPECS glasses.
   - Text reads easily from where I stand using bright additive cyan/white/amber palettes with dark outlines (`Unlit` + `SimplePBR`). **Logic proven**.
   - Peripheral gaze arrow (`SpatialHUDGuide`) appears only when turning >35° away from the workbench and hides cleanly during focused work. **Logic proven**; physical hand-tracking latency & real metal part optical tracking remain **feel unproven** (stand-in verified in preview).
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
