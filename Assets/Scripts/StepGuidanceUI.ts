import { AssemblyController } from "./AssemblyController";

@component
export class StepGuidanceUI extends BaseScriptComponent {
  @input
  @label("Assembly Controller")
  controller: AssemblyController;

  @input
  @label("Camera")
  camera: Camera;

  @input
  @label("Step Badge Text")
  badgeText: Text;

  @input
  @label("Step Title Text")
  titleText: Text;

  @input
  @label("Instruction Text")
  instructionText: Text;

  @input
  @label("Required Tool Text")
  toolText: Text;

  @input
  @label("Torque Spec Text")
  torqueText: Text;

  @input
  @label("Explode Button Label")
  explodeButtonText: Text;

  @input
  @label("Detect Button Label")
  @allowUndefined
  detectButtonText: Text;

  @input
  @label("Next Button Object")
  nextButton: SceneObject;

  @input
  @label("Prev Button Object")
  prevButton: SceneObject;

  @input
  @label("Explode Button Object")
  explodeButton: SceneObject;

  @input
  @label("Detect Part Button Object")
  @allowUndefined
  detectButton: SceneObject;

  private lastSignature: string = "";

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => {
      this.setupButton(this.nextButton, () => {
        if (this.controller) {
          this.controller.nextStep();
          this.refreshUI(true);
        }
      });

      this.setupButton(this.prevButton, () => {
        if (this.controller) {
          this.controller.prevStep();
          this.refreshUI(true);
        }
      });

      this.setupButton(this.explodeButton, () => {
        if (this.controller) {
          this.controller.toggleExplode();
          this.refreshUI(true);
        }
      });

      this.setupButton(this.detectButton, () => {
        if (this.controller) {
          this.controller.togglePartDetected();
          this.refreshUI(true);
        }
      });

      this.refreshUI(true);
    });

    this.createEvent("UpdateEvent").bind(() => {
      this.refreshUI(false);
    });
  }

  private setupButton(btnObj: SceneObject, onClick: () => void) {
    if (!btnObj) return;

    let ic = btnObj.getComponent("Component.InteractionComponent") as InteractionComponent;
    if (!ic) {
      ic = btnObj.createComponent("Component.InteractionComponent") as InteractionComponent;
    }

    if (this.camera) {
      ic.setCamera(this.camera);
    }
    ic.setMinimumTouchSize(0.08);
    ic.isFilteredByDepth = true;

    // Register all child RenderMeshVisual and Text visuals so clicking pad OR label triggers cleanly
    this.registerVisualsRecursive(btnObj, ic);

    const baseScale = btnObj.getTransform().getLocalScale();
    let lastTriggerTime = -1.0;

    const handleActivate = () => {
      const now = getTime();
      if (now - lastTriggerTime < 0.18) return;
      lastTriggerTime = now;
      btnObj.getTransform().setLocalScale(baseScale.uniformScale(0.94));
      onClick();
    };

    ic.onHoverStart.add(() => {
      btnObj.getTransform().setLocalScale(baseScale.uniformScale(1.08));
    });

    ic.onHoverEnd.add(() => {
      btnObj.getTransform().setLocalScale(baseScale);
    });

    ic.onTap.add(handleActivate);
    ic.onTriggerPrimary.add(handleActivate);
    ic.onSelectStart.add(handleActivate);

    ic.onTouchEnd.add(() => {
      btnObj.getTransform().setLocalScale(baseScale);
    });
  }

  private registerVisualsRecursive(obj: SceneObject, ic: InteractionComponent) {
    const rmv = obj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    if (rmv) ic.addMeshVisual(rmv);

    const txt = obj.getComponent("Component.Text") as Text;
    if (txt) ic.addMeshVisual(txt);

    const count = obj.getChildrenCount();
    for (let i = 0; i < count; i++) {
      this.registerVisualsRecursive(obj.getChild(i), ic);
    }
  }

  public refreshUI(force: boolean = false) {
    if (!this.controller) return;

    const s = this.controller.getCurrentStep();
    const sig = `${s.index}|${this.controller.isExploded}|${this.controller.partDetected}`;
    if (!force && sig === this.lastSignature) return;
    this.lastSignature = sig;

    const status = this.controller.partDetected ? "PARTS LOCKED" : "SCAN STANDBY";

    if (this.badgeText) {
      this.badgeText.text = `STEP ${s.index} OF 4  •  ${status}`;
    }
    if (this.titleText) {
      this.titleText.text = s.title;
    }
    if (this.instructionText) {
      this.instructionText.text = s.instruction;
    }
    if (this.toolText) {
      this.toolText.text = `TOOL: ${s.requiredTool}`;
    }
    if (this.torqueText) {
      this.torqueText.text = `SPEC: ${s.torqueSpec}`;
    }
    if (this.explodeButtonText) {
      this.explodeButtonText.text = this.controller.isExploded ? "COLLAPSE" : "EXPLODE VIEW";
    }
    if (this.detectButtonText) {
      this.detectButtonText.text = this.controller.partDetected ? "ALIGNED: ON" : "DETECT PART";
    }
  }
}
