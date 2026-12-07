@component
export class InteractableAssemblyPart extends BaseScriptComponent {
  @input
  @label("Target Assembly Root")
  targetPart: SceneObject;

  @input
  @label("Camera")
  camera: Camera;

  @input
  @label("Rotation Sensitivity")
  rotationSensitivity: number = 4.5;

  private isDragging: boolean = false;
  private lastTouchPos: vec2 = new vec2(0, 0);
  private baseScale: vec3 = vec3.one();

  onAwake() {
    this.createEvent("OnStartEvent").bind(() => {
      if (this.targetPart) {
        this.baseScale = this.targetPart.getTransform().getLocalScale();
      }
      this.bindInteraction();
    });
  }

  private bindInteraction() {
    const host = this.targetPart || this.getSceneObject();
    let ic = host.getComponent("Component.InteractionComponent") as InteractionComponent;
    if (!ic) {
      ic = host.createComponent("Component.InteractionComponent") as InteractionComponent;
    }

    if (this.camera) {
      ic.setCamera(this.camera);
    }
    ic.setMinimumTouchSize(0.15);
    ic.isFilteredByDepth = true;

    this.addAllMeshes(host, ic);

    ic.onHoverStart.add(() => {
      if (this.targetPart) {
        this.targetPart.getTransform().setLocalScale(this.baseScale.uniformScale(1.04));
      }
    });

    ic.onHoverEnd.add(() => {
      if (!this.isDragging && this.targetPart) {
        this.targetPart.getTransform().setLocalScale(this.baseScale);
      }
    });

    ic.onTouchStart.add((event) => {
      this.isDragging = true;
      this.lastTouchPos = event.position;
    });

    ic.onTouchMove.add((event) => {
      if (!this.isDragging || !this.targetPart) return;

      const deltaX = event.position.x - this.lastTouchPos.x;
      const deltaY = event.position.y - this.lastTouchPos.y;
      this.lastTouchPos = event.position;

      const t = this.targetPart.getTransform();
      const currentRot = t.getLocalRotation();

      const rotY = quat.angleAxis(deltaX * this.rotationSensitivity, vec3.up());
      const rotX = quat.angleAxis(deltaY * this.rotationSensitivity * 0.7, vec3.right());

      t.setLocalRotation(rotY.multiply(currentRot).multiply(rotX));
    });

    ic.onTouchEnd.add(() => {
      this.isDragging = false;
      if (this.targetPart) {
        this.targetPart.getTransform().setLocalScale(this.baseScale);
      }
    });
  }

  private addAllMeshes(obj: SceneObject, ic: InteractionComponent) {
    const rmv = obj.getComponent("Component.RenderMeshVisual") as RenderMeshVisual;
    if (rmv) ic.addMeshVisual(rmv);

    const count = obj.getChildrenCount();
    for (let i = 0; i < count; i++) {
      this.addAllMeshes(obj.getChild(i), ic);
    }
  }
}
