import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config/constants';

export class DialogueOverlay {
  private container: Phaser.GameObjects.Container;
  private textObj: Phaser.GameObjects.Text;
  private lines: string[] = [];
  private currentLine = 0;
  private isOpen = false;
  private timerEvent?: Phaser.Time.TimerEvent;
  private onComplete?: () => void;

  constructor(scene: Phaser.Scene) {
    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(130).setVisible(false);

    const panel = scene.add.rectangle(GAME_WIDTH / 2, GAME_HEIGHT - 86, 820, 88, COLORS.PANEL_BG, 0.92);
    panel.setStrokeStyle(3, COLORS.GOLD, 0.95);

    this.textObj = scene.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 92, '', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '10px',
        color: '#f5ecd7',
        align: 'center',
        wordWrap: { width: 770 },
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    const hint = scene.add
      .text(GAME_WIDTH / 2 + 390, GAME_HEIGHT - 54, '[Espaço/Enter] Avançar', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#f4c95d',
      })
      .setOrigin(1, 0.5);

    this.container.add([panel, this.textObj, hint]);
    panel.setInteractive({ useHandCursor: true }).on('pointerdown', () => this.next());
  }

  public show(lines: string[], scene: Phaser.Scene, autoAdvanceMs = 0, onComplete?: () => void): void {
    this.lines = lines;
    this.currentLine = 0;
    this.isOpen = true;
    this.onComplete = onComplete;
    this.container.setVisible(true);
    this.textObj.setText(lines[0] ?? '');

    this.timerEvent?.remove(false);
    if (autoAdvanceMs > 0) {
      this.timerEvent = scene.time.addEvent({
        delay: autoAdvanceMs,
        loop: true,
        callback: () => this.next(),
      });
    }
  }

  public next(): void {
    if (!this.isOpen) return;
    this.currentLine++;
    if (this.currentLine >= this.lines.length) {
      this.close();
      return;
    }
    this.textObj.setText(this.lines[this.currentLine]);
  }

  public close(): void {
    this.isOpen = false;
    this.timerEvent?.remove(false);
    this.container.setVisible(false);
    const cb = this.onComplete;
    this.onComplete = undefined;
    cb?.();
  }

  public active(): boolean {
    return this.isOpen;
  }
}
