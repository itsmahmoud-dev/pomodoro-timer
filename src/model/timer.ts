import { spawn } from "child_process";

export class Timer {
  workTime: number;
  breakTime: number;
  interval!: NodeJS.Timeout;
  timeRemaining!: number;
  state: "paused" | "playing" | "initial";
  mode: "work" | "break";
  onUpdate!: () => void;

  private workDoneSound = `${__dirname}/src/media/work-done.mp3`;

  private breakDoneSound = `${__dirname}/src/media/break-done.mp3`;

  /**
   *
   * @param workTime in minutes
   * @param breakTime in minutes
   */
  constructor(workTime: number, breakTime: number) {
    this.workTime = workTime;
    this.breakTime = breakTime;
    this.state = "initial";
    this.mode = "work";
  }

  startTimer() {
    this.timeRemaining = this.workTime * 60;
    this.state = "playing";
    this.interval = setInterval(() => {
      this.timeRemaining--;
      this.onUpdate();
      if (this.timeRemaining <= 0) {
        clearInterval(this.interval);
        this.switchPhases();
      }
    }, 1000);
  }

  pauseTimer() {
    clearInterval(this.interval);
    this.state = "paused";
  }

  resumeTimer() {
    clearInterval(this.interval);
    this.state = "playing";
    this.interval = setInterval(() => {
      this.timeRemaining--;
      this.onUpdate();
      if (this.timeRemaining <= 0) {
        clearInterval(this.interval);
        this.switchPhases();
      }
    }, 1000);
  }

  switchPhases() {
    if (this.mode === "work") {
      spawn("paplay", [this.workDoneSound], {
        detached: true,
        stdio: "ignore",
      }).unref();
      this.mode = "break";
      this.timeRemaining = this.breakTime;
    } else {
      spawn("paplay", [this.breakDoneSound], {
        detached: true,
        stdio: "ignore",
      }).unref();
      this.mode = "work";
      this.timeRemaining = this.workTime;
    }
  }

  resetTimer() {
    this.timeRemaining = this.workTime;
    this.mode = "work";
    this.state = "playing";
  }
}
