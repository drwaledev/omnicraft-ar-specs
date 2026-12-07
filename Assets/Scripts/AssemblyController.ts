export interface AssemblyStep {
  index: number;
  title: string;
  partName: string;
  instruction: string;
  requiredTool: string;
  torqueSpec: string;
  activePart: "chassis" | "shaft" | "gear" | "bolts";
}

@component
export class AssemblyController extends BaseScriptComponent {
  @input
  @label("Chassis Base Object")
  chassisBase: SceneObject;

  @input
  @label("Drive Shaft Object")
  driveShaft: SceneObject;

  @input
  @label("Planetary Gear Object")
  planetaryGear: SceneObject;

  @input
  @label("Hex Bolt 1 Object")
  hexBolt1: SceneObject;

  @input
  @label("Hex Bolt 2 Object")
  hexBolt2: SceneObject;

  @input
  @label("Hex Bolt 3 Object")
  hexBolt3: SceneObject;

  @input
  @label("Hex Bolt 4 Object")
  hexBolt4: SceneObject;

  @input
  @label("Ghost Alignment Beam")
  @allowUndefined
  ghostAxisBeam: SceneObject;

  @input
  @label("Explode Scale Factor")
  explodeDistance: number = 1.0;

  @input
  @label("Animation Speed")
  animSpeed: number = 5.0;

  public readonly steps: AssemblyStep[] = [
    {
      index: 1,
      title: "Mount Base Chassis",
      partName: "Billet Aluminum Chassis",
      instruction: "Seat base chassis onto the magnetic locating fixture. Verify all four corner bosses sit flush.",
      requiredTool: "Magnetic Fixture",
      torqueSpec: "Flush (0.0 Nm)",
      activePart: "chassis"
    },
    {
      index: 2,
      title: "Insert Drive Shaft",
      partName: "Hardened Steel Drive Shaft",
      instruction: "Slide central drive shaft into the lower bearing race. Align 3mm Woodruff keyway with internal slot.",
      requiredTool: "Soft Mallet",
      torqueSpec: "Play < 0.05 mm",
      activePart: "shaft"
    },
    {
      index: 3,
      title: "Mesh Planetary Gear",
      partName: "16-Tooth Helical Ring Gear",
      instruction: "Lower planetary ring gear onto drive collar. Rotate gently to confirm smooth backlash clearance.",
      requiredTool: "Feeler Gauge",
      torqueSpec: "Backlash 0.15 mm",
      activePart: "gear"
    },
    {
      index: 4,
      title: "Torque Hex Bolts (x4)",
      partName: "M4 High-Tensile Cap Screws",
      instruction: "Insert 4 M4 hex screws in a diagonal cross-pattern. Tighten evenly to final calibrated torque.",
      requiredTool: "4mm Hex Driver",
      torqueSpec: "Target: 4.8 Nm",
      activePart: "bolts"
    }
  ];

  public currentStepIndex: number = 0;
  public isExploded: boolean = false;
  public partDetected: boolean = true;
  private explodeProgress: number = 0.0;
  private elapsed: number = 0.0;

  private baseRestPos: vec3 = vec3.zero();
  private shaftRestPos: vec3 = vec3.zero();
  private gearRestPos: vec3 = vec3.zero();
  private boltRestPositions: vec3[] = [];
  private restInitialized: boolean = false;

  // Vertical explode offsets along assembly Y-axis (cm in local mesh space)
  private readonly baseOffset: vec3 = new vec3(0, -2.5, 0);
  private readonly shaftOffset: vec3 = new vec3(0, 8.0, 0);
  private readonly gearOffset: vec3 = new vec3(0, 18.0, 0);
  private readonly boltsOffset: vec3 = new vec3(0, 27.0, 0);

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => {
      this.initRestPositions();
    });

    this.createEvent("UpdateEvent").bind(() => {
      this.updateAssemblyVisuals();
    });
  }

  private getBolts(): SceneObject[] {
    const bolts: SceneObject[] = [];
    if (this.hexBolt1) bolts.push(this.hexBolt1);
    if (this.hexBolt2) bolts.push(this.hexBolt2);
    if (this.hexBolt3) bolts.push(this.hexBolt3);
    if (this.hexBolt4) bolts.push(this.hexBolt4);
    return bolts;
  }

  private initRestPositions() {
    if (this.restInitialized) return;
    if (this.chassisBase) this.baseRestPos = this.chassisBase.getTransform().getLocalPosition();
    if (this.driveShaft) this.shaftRestPos = this.driveShaft.getTransform().getLocalPosition();
    if (this.planetaryGear) this.gearRestPos = this.planetaryGear.getTransform().getLocalPosition();

    const bolts = this.getBolts();
    this.boltRestPositions = bolts.map((b) => b.getTransform().getLocalPosition());
    this.restInitialized = true;
    print("[OmniCraft AR] AssemblyController initialized (" + bolts.length + " fasteners ready).");
  }

  private updateAssemblyVisuals() {
    if (!this.restInitialized) this.initRestPositions();

    const dt = getDeltaTime();
    this.elapsed += dt;

    // 1. Explode view smooth interpolation
    const target = this.isExploded ? 1.0 : 0.0;
    if (Math.abs(this.explodeProgress - target) > 0.001) {
      this.explodeProgress += (target - this.explodeProgress) * Math.min(1.0, dt * this.animSpeed);
    } else {
      this.explodeProgress = target;
    }

    const factor = this.explodeProgress * this.explodeDistance;
    const active = this.steps[this.currentStepIndex].activePart;
    const pulseLift = Math.sin(this.elapsed * 3.5) * 0.45 + 0.45;

    if (this.chassisBase) {
      let p = this.baseRestPos.add(this.baseOffset.uniformScale(factor));
      this.chassisBase.getTransform().setLocalPosition(p);
      const s = active === "chassis" ? 1.0 + Math.sin(this.elapsed * 4.0) * 0.025 : 1.0;
      this.chassisBase.getTransform().setLocalScale(new vec3(s, s, s));
    }

    if (this.driveShaft) {
      let p = this.shaftRestPos.add(this.shaftOffset.uniformScale(factor));
      if (active === "shaft") p = p.add(new vec3(0, pulseLift, 0));
      this.driveShaft.getTransform().setLocalPosition(p);
    }

    if (this.planetaryGear) {
      let p = this.gearRestPos.add(this.gearOffset.uniformScale(factor));
      if (active === "gear") p = p.add(new vec3(0, pulseLift, 0));
      this.planetaryGear.getTransform().setLocalPosition(p);

      // Gentle mechanical gear rotation
      const spinSpeed = active === "gear" ? 0.9 : 0.25;
      const curRot = this.planetaryGear.getTransform().getLocalRotation();
      const deltaRot = quat.angleAxis(dt * spinSpeed, vec3.up());
      this.planetaryGear.getTransform().setLocalRotation(deltaRot.multiply(curRot));
    }

    const bolts = this.getBolts();
    for (let i = 0; i < bolts.length; i++) {
      const rest = this.boltRestPositions[i] || vec3.zero();
      let p = rest.add(this.boltsOffset.uniformScale(factor));
      if (active === "bolts") p = p.add(new vec3(0, pulseLift * 1.4, 0));
      bolts[i].getTransform().setLocalPosition(p);
    }

    // Show ghost axis alignment beam when exploded or part detection is locked
    if (this.ghostAxisBeam) {
      this.ghostAxisBeam.enabled = this.isExploded || this.partDetected;
    }
  }

  public nextStep() {
    if (this.currentStepIndex < this.steps.length - 1) {
      this.currentStepIndex++;
    } else {
      this.currentStepIndex = 0;
    }
    this.onStepChanged();
  }

  public prevStep() {
    if (this.currentStepIndex > 0) {
      this.currentStepIndex--;
    } else {
      this.currentStepIndex = this.steps.length - 1;
    }
    this.onStepChanged();
  }

  public toggleExplode() {
    this.isExploded = !this.isExploded;
    print("[OmniCraft AR] Explode View: " + (this.isExploded ? "ON" : "OFF"));
  }

  public togglePartDetected() {
    this.partDetected = !this.partDetected;
    print("[OmniCraft AR] Part Detected Stand-In: " + (this.partDetected ? "LOCKED" : "STANDBY"));
  }

  public getCurrentStep(): AssemblyStep {
    return this.steps[this.currentStepIndex];
  }

  private onStepChanged() {
    print("[OmniCraft AR] Step " + this.steps[this.currentStepIndex].index + ": " + this.steps[this.currentStepIndex].title);
  }
}
