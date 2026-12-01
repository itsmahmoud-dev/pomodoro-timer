import blessed from "neo-blessed";
import { Timer } from "./model/timer";

let timer: Timer;

const screen = blessed.screen({ smartCSR: true, title: "Pomodoro Timer" });

screen.key(["escape", "q", "C-c"], () => {
  return process.exit(0);
});

const OPTIONS = [
  { label: "25m work - 5m break", work: 25, break: 5 },
  { label: "50m work - 10m break", work: 50, break: 10 },
  { label: "75m work - 15m break", work: 75, break: 15 },
  { label: "100m work - 20m break", work: 100, break: 20 },
];

const title = blessed.text({
  parent: screen,
  top: 0,
  left: 0,
  content: "Pomodoro Timer",
  align: "left",
});

const form = blessed.form({
  parent: screen,
  top: 2,
  left: 0,
  width: "100%",
  height: "100%-2",
  keys: true,
});

const radioSet = blessed.radioset({ parent: form });

const radioButtons = OPTIONS.map((opt, i) =>
  blessed.radiobutton({
    parent: radioSet,
    top: i,
    content: opt.label,
    input: true,
  }),
);

radioButtons[0]?.focus();

const phaseText = blessed.text({
  parent: form,
  top: OPTIONS.length + 1,
  left: 0,
  content: "",
  hidden: true,
});

const progressBar = blessed.progressbar({
  parent: form,
  top: OPTIONS.length + 2,
  left: 0,
  width: "80%",
  height: 1,
  style: { bar: { bg: "blue" }, bg: "black" },
  filled: 0,
  hidden: true,
});

const timerText = blessed.text({
  parent: form,
  top: OPTIONS.length + 3,
  left: 0,
  content: "",
  hidden: true,
});

radioButtons.forEach((btn, i) => {
  btn.on("check", () => {
    timer = new Timer(OPTIONS.at(i)!.work, OPTIONS.at(i)!.break);
    timer.onUpdate = () => {
      progressBar.progress(
        (timer.timeRemaining /
          (timer.mode === "work" ? timer.workTime : timer.breakTime)) *
          100,
      );
      timerText.setContent(`${timer.timeRemaining}s remaining`);
    };
    timer.startTimer();
  });
});

screen.render();
