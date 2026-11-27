// Keyboard and mouse input, kept in one place so the game loop only
// asks simple questions: did the player just press jump, hold slide,
// click, or ask for pause / mute / restart?

export class Input {
  constructor(canvas) {
    this.jumpPressed = false; // set true on the frame jump is pressed
    this.jumpHeld = false;
    this.slideHeld = false;
    this.clicked = false; // a mouse click / tap, consumed by the loop
    this.clickX = 0;
    this.clickY = 0;
    this.pausePressed = false;
    this.mutePressed = false;
    this.restartPressed = false;
    this.anyKeyPressed = false;

    this._keys = new Set();
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this._keys.add(event.code);
      this.anyKeyPressed = true;
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpPressed = true;
        this.jumpHeld = true;
        event.preventDefault();
      }
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        this.slideHeld = true;
        event.preventDefault();
      }
      if (event.code === 'KeyP' || event.code === 'Escape') this.pausePressed = true;
      if (event.code === 'KeyM') this.mutePressed = true;
      if (event.code === 'Enter' || event.code === 'KeyR') this.restartPressed = true;
    });
    window.addEventListener('keyup', (event) => {
      this._keys.delete(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpHeld = false;
      }
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.slideHeld = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      this.clicked = true;
      this.clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
      this.clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
      this.jumpPressed = true;
      this.jumpHeld = true;
      this.anyKeyPressed = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.jumpHeld = false;
    });
    // A click outside the canvas still counts as "any key" for menus.
    window.addEventListener('pointerdown', () => {
      this.anyKeyPressed = true;
    });
  }

  // Called at the end of every frame: one-frame presses are forgotten.
  endFrame() {
    this.jumpPressed = false;
    this.clicked = false;
    this.pausePressed = false;
    this.mutePressed = false;
    this.restartPressed = false;
    this.anyKeyPressed = false;
  }
}
