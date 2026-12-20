export interface TouchState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  attackJustPressed: boolean;
  runHeld: boolean;
}

export class TouchControls {
  private root: HTMLElement | null;
  private active = false;
  private state: TouchState = {
    left: false,
    right: false,
    jumpHeld: false,
    jumpJustPressed: false,
    jumpJustReleased: false,
    attackJustPressed: false,
    runHeld: false,
  };
  private cleanups: Array<() => void> = [];

  constructor() {
    this.root = document.getElementById('touch-controls');
    this.active = this.detectTouch();
    if (this.root && this.active) {
      this.root.classList.remove('hidden');
      this.bindButtons();
    }
  }

  public isTouchDevice(): boolean {
    return this.active;
  }

  private detectTouch(): boolean {
    return (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia?.('(pointer: coarse)').matches === true
    );
  }

  private bindButtons(): void {
    const bindHold = (id: string, onDown: () => void, onUp: () => void) => {
      const el = document.getElementById(id);
      if (!el) return;
      const down = (e: Event) => {
        e.preventDefault();
        el.classList.add('active');
        onDown();
      };
      const up = (e: Event) => {
        e.preventDefault();
        el.classList.remove('active');
        onUp();
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
      this.cleanups.push(() => {
        el.removeEventListener('pointerdown', down);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
        el.removeEventListener('pointerleave', up);
      });
    };

    bindHold(
      'btn-left',
      () => { this.state.left = true; },
      () => { this.state.left = false; }
    );
    bindHold(
      'btn-right',
      () => { this.state.right = true; },
      () => { this.state.right = false; }
    );
    bindHold(
      'btn-run',
      () => { this.state.runHeld = true; },
      () => { this.state.runHeld = false; }
    );
    bindHold(
      'btn-jump',
      () => {
        if (!this.state.jumpHeld) this.state.jumpJustPressed = true;
        this.state.jumpHeld = true;
      },
      () => {
        if (this.state.jumpHeld) this.state.jumpJustReleased = true;
        this.state.jumpHeld = false;
      }
    );
    bindHold(
      'btn-attack',
      () => { this.state.attackJustPressed = true; },
      () => {}
    );
  }

  public consume(): TouchState {
    const snap = { ...this.state };
    this.state.jumpJustPressed = false;
    this.state.jumpJustReleased = false;
    this.state.attackJustPressed = false;
    return snap;
  }

  public show(): void {
    if (this.root && this.active) {
      this.root.classList.remove('hidden');
    }
  }

  public hide(): void {
    if (this.root) {
      this.root.classList.add('hidden');
    }
  }

  public destroy(): void {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.hide();
  }
}
