# OmniCraft AR — Spatial Hands-Free Workshop Copilot
> **Built for Snap Spectacles | Learn AR with SPECS Hackathon (Devpost)**

[![Snap Spectacles](https://img.shields.io/badge/Platform-Snap%20Spectacles-yellow.svg)](https://developers.specs.com/)
[![Lens Studio](https://img.shields.io/badge/Lens%20Studio-5.25.1-blue.svg)](https://lensstudio.snapchat.com/)
[![LEAF Tests](https://img.shields.io/badge/LEAF%20Verification-5%2F5%20Passed-brightgreen.svg)](Assets/Scripts/LEAF_Scenarios.ts)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🛠️ Overview & The One Spatial Moment

When assembling precision mechanical hardware or repairing equipment on a workbench, your hands are holding tools (drivers, wrenches) or covered in grease. Reaching for a phone or turning away to check a 2D laptop PDF forces constant context-switching.

**OmniCraft AR** anchors a **1:1 metric scale holographic 3D planetary gear assembly** 105 cm in front of your Snap Spectacles view—slightly below eye level—alongside a floating Step Guidance Card:
- **Interactive Exploded View:** Smoothly expands the chassis, stepped drive shaft, 16-tooth helical planetary gear, and 4 M4 hex cap screws along a luminous **Ghost Alignment Axis Beam**.
- **Large Hands-Free Pinch Targets:** `NEXT STEP >`, `< PREV`, `EXPLODE VIEW`, and `ALIGNED: ON` buttons wired with `InteractionComponent` provide hover/pinch feedback with zero tiny phone menus.
- **6DoF Drag-to-Inspect:** Grab & rotate the floating mechanical assembly to examine internal bearing collars and gear tooth backlash.
- **Off-Angle Peripheral Gaze Guidance:** Turning >35° away from the workbench displays a spatial directional chevron (`RETURN TO WORKBENCH`) guiding focus back to the task.

---

## 👓 Snap Spectacles Design Principles Applied

1. **Shares Your View & Leaves Your Body Free:** Controls sit directly next to the workpiece (~105 cm distance, ~15° downward gaze) within Spectacles' `37° × 32°` optical FOV so both hands stay on tools.
2. **Draws in the World at Real Scale:** Virtual workbench (`76 × 48 cm`) includes a `1:1 METRIC GAUGE` bar (`M4 HEX (14mm) | PLANETARY OD 208mm`) grounded directly on the work surface.
3. **Additive Waveguide Optics:** Pure black renders transparent on Spectacles, so materials and UI rely on bright additive electric cyan (`#00F2FE`), brushed steel, high-vis safety amber (`#FFAB1A`), and crisp outlined white typography.
4. **Show When Needed, Get Out of the Way:** The peripheral return arrow (`SpatialHUDGuide`) and alignment beam hide automatically when unfocused/inactive.

---

## ✅ Automated LEAF Verification (Lens Studio 5.25.1)

Executed automatically inside Lens Studio `Preview 1` via [`LEAF_Scenarios.ts`](Assets/Scripts/LEAF_Scenarios.ts):
- **PASS [1/5]:** Workbench & assembly mounted at Step 1 (`Mount Base Chassis`).
- **PASS [2/5]:** Explode View toggle transitions cleanly along axis offsets.
- **PASS [3/5]:** 4-stage sequential step progression & tool/torque spec updates verified (`4.8 Nm`).
- **PASS [4/5]:** Part Detected stand-in toggle & alignment beam verified.
- **PASS [5/5]:** StepGuidanceUI & InteractionComponents initialized cleanly.

---

## 📁 Project Structure

```text
LearnAR/
├── devpost/
│   └── design-brief.md                   # Approved Devpost Learn Design Brief & Evaluation Notes
├── Assets/
│   ├── Materials/                        # Simple PBR & Unlit additive Spectacles materials
│   ├── Scripts/
│   │   ├── AssemblyController.ts         # Explode interpolation, 4-step sequence & gear spin
│   │   ├── StepGuidanceUI.ts             # World-space HUD card & InteractionComponent buttons
│   │   ├── SpatialHUDGuide.ts            # Camera-relative 105cm spawn + >35° return arrow
│   │   ├── InteractableAssemblyPart.ts   # 6DoF drag-to-rotate part inspection
│   │   └── LEAF_Scenarios.ts             # Automated Done Criteria verification suite
│   ├── mechanical_assembly.obj           # 16-tooth planetary gear, shaft, chassis, 4 M4 bolts
│   ├── workshop_stage.obj                # Virtual workbench, calibration gauge, HUD card, pads, arrow
│   └── Scene.scene                       # Complete wired Snap Spectacles 3D scene
├── preview/
│   └── index.html                        # Browser WebGL Spectacles FOV mirror simulator
├── Project.esproj                        # Lens Studio 5.25.1 (Spectacles target platform)
├── LICENSE                               # MIT License
└── README.md
```

---

## 🧪 Testing Instructions

### Option A: Lens Studio Interactive Preview (Official)
1. Open **Lens Studio 5.25+** and load [`Project.esproj`](Project.esproj).
2. In the **Preview** panel, switch to **Interactive Environment** (`WASD` to walk around, `Shift + Drag` or right-click drag to look around, `Left-Click` to simulate pinch).
3. Observe `OmniCraft AR` anchored 105 cm ahead of your spawn point:
   - Click **`EXPLODE VIEW`** to expand the mechanical parts along the ghost axis beam.
   - Click **`NEXT STEP >`** / **`< PREV`** to cycle through Steps 1–4 with live tool and torque callouts.
   - Click & drag on the 3D gear assembly to inspect mating surfaces.
   - Turn >35° away from the workbench to verify the peripheral **`RETURN TO WORKBENCH`** arrow.
4. Check the **Logger** panel to confirm `[LEAF Tests] Results: 5/5 Done Criteria Passed`.

### Option B: Instant Browser 3D Simulator
Open [`preview/index.html`](preview/index.html) in any browser to test the exact 1:1 workbench geometry, Spectacles FOV viewport, exploded view, step cards, and off-angle gaze arrow interactively.

---

## 📜 Open-Source License
Released under the **MIT License** — see [`LICENSE`](LICENSE).
