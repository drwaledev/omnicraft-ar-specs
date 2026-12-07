@component
export class SpatialHUDGuide extends BaseScriptComponent {
  @input
  @label("Camera Object")
  cameraObject: SceneObject;

  @input
  @label("Workbench Target Object")
  workbenchTarget: SceneObject;

  @input
  @label("Directional Arrow Object")
  arrowObject: SceneObject;

  @input
  @label("Return Label Text")
  @allowUndefined
  returnLabel: Text;

  @input
  @label("Off-Angle Threshold (deg)")
  offAngleThreshold: number = 35.0;

  private anchoredToSpawn: boolean = false;
  private initFrames: number = 0;

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => {
      if (this.arrowObject) {
        this.arrowObject.enabled = false;
      }
      if (this.returnLabel) {
        this.returnLabel.enabled = false;
      }
    });

    this.createEvent("UpdateEvent").bind(() => {
      if (!this.anchoredToSpawn) {
        this.initFrames++;
        // Wait 2 frames for Interactive Environment camera spawn to settle, then anchor workbench in front of user
        if (this.initFrames >= 2) {
          this.anchorWorkbenchInFrontOfUser();
          this.anchoredToSpawn = true;
        }
        return;
      }
      this.checkGazeAlignment();
    });
  }

  private anchorWorkbenchInFrontOfUser() {
    if (!this.cameraObject || !this.workbenchTarget) return;

    const camTransform = this.cameraObject.getTransform();
    const camPos = camTransform.getWorldPosition();
    const camLook = camTransform.back;

    // Project gaze onto horizontal XZ plane so the workbench sits level in front of the viewer
    let flatLook = new vec3(camLook.x, 0, camLook.z);
    if (flatLook.length < 0.01) {
      flatLook = new vec3(0, 0, -1);
    } else {
      flatLook = flatLook.normalize();
    }

    const workbenchPos = camPos.add(flatLook.uniformScale(105.0)).add(new vec3(0, -22.0, 0));
    const wbTransform = this.workbenchTarget.getTransform();
    wbTransform.setWorldPosition(workbenchPos);

    // Orient workbench +Z back toward the viewer
    const faceViewer = flatLook.uniformScale(-1.0);
    wbTransform.setWorldRotation(quat.lookAt(faceViewer, vec3.up()));

    print(`[OmniCraft AR] Workbench anchored 105cm in front of user at (${workbenchPos.x.toFixed(1)}, ${workbenchPos.y.toFixed(1)}, ${workbenchPos.z.toFixed(1)})`);
  }

  private checkGazeAlignment() {
    if (!this.cameraObject || !this.workbenchTarget || !this.arrowObject) return;

    const camTransform = this.cameraObject.getTransform();
    const camPos = camTransform.getWorldPosition();

    // In Lens Studio, an identity camera looks down world -Z, which is camTransform.back
    const camLookDir = camTransform.back.normalize();

    const targetPos = this.workbenchTarget.getTransform().getWorldPosition();
    const toTarget = targetPos.sub(camPos).normalize();

    const dot = camLookDir.dot(toTarget);
    const angleDeg = Math.acos(Math.max(-1.0, Math.min(1.0, dot))) * (180.0 / Math.PI);

    if (angleDeg > this.offAngleThreshold) {
      this.arrowObject.enabled = true;
      if (this.returnLabel) this.returnLabel.enabled = true;

      // Place arrow 55cm forward and slightly down inside user FOV, shifted toward workbench side
      const cross = camLookDir.cross(toTarget);
      const isRight = cross.y < 0;
      const xOffset = isRight ? 12.0 : -12.0;

      const hudPos = camPos
        .add(camLookDir.uniformScale(55.0))
        .add(camTransform.right.uniformScale(xOffset))
        .add(camTransform.up.uniformScale(-6.0));

      const arrowTransform = this.arrowObject.getTransform();
      arrowTransform.setWorldPosition(hudPos);

      // Gaze_Arrow mesh tip points along +Z, and quat.lookAt maps local +Z to toTarget
      const lookRot = quat.lookAt(toTarget, vec3.up());
      arrowTransform.setWorldRotation(lookRot);

      if (this.returnLabel) {
        const labelTransform = this.returnLabel.getSceneObject().getTransform();
        labelTransform.setWorldPosition(hudPos.add(camTransform.up.uniformScale(-6.5)));
        labelTransform.setWorldRotation(camTransform.getWorldRotation());
      }
    } else {
      this.arrowObject.enabled = false;
      if (this.returnLabel) this.returnLabel.enabled = false;
    }
  }
}
