# Module 1: Clock

The clock gives the computer its timing. Every register load, counter step
and RAM write happens on a **rising edge** of this signal. The module has to:

1. **Run automatically** at an adjustable speed.
2. **Single-step**: one button press gives exactly one clean pulse.
3. **Switch** between those two modes without glitches.
4. **Halt** when the program runs the `HLT` instruction.

## Build steps

| Part | What it adds | Tinkercad | Board file | Write-up |
|------|--------------|-----------|------------|----------|
| 1A | Astable 555, fixed resistors (7.18 Hz) | [Open](https://www.tinkercad.com/things/l30rW27OBnZ-astable-555-timer-8-bit-computer-clock-part-1-a) | [.brd](../../hardware/tinkercad/part1a-astable.brd) | [01-astable.md](01-astable.md) |
| 1B | Speed knob: 1 kΩ + 1 MΩ pot (0.72 to 480 Hz) | [Open](https://www.tinkercad.com/things/5Rx0vSOaq2a-astable-555-timer-8-bit-computer-clock-part-1b-) | [.brd](../../hardware/tinkercad/part1b-astable-pot.brd) | [01-astable.md](01-astable.md#part-1b-adjustable-speed) |
| 2A | Monostable 555, debounced step button (110 ms) | [Open](https://www.tinkercad.com/things/hLZbnoHB4L6-monostable-555-timer-8-bit-computer-clock-part-2a) | [.brd](../../hardware/tinkercad/part2a-monostable.brd) | [02-monostable.md](02-monostable.md) |
| 3 | Astable + monostable with a plain select switch | [Open](https://www.tinkercad.com/things/8pzGGpFieEt-bistable-555-timer-8-bit-computer-clock-part-3b) | [.brd](../../hardware/tinkercad/part3-select-switch.brd) | [03-bistable.md](03-bistable.md#part-3-plain-select-switch) |
| 3C | Bistable 555 on its own (debounced switch) | [Open](https://www.tinkercad.com/things/8nKWwN5A36f-monostable-555-timer-8-bit-computer-clock-part-3c) | [.brd](../../hardware/tinkercad/part3c-bistable.brd) | [03-bistable.md](03-bistable.md#part-3c-bistable-555) |
| 3B | All three 555 timers on one board | [Open](https://www.tinkercad.com/things/2x38PAtikeI-bistable-555-timer-8-bit-computer-clock-part-3b) | [.brd](../../hardware/tinkercad/part3b-three-555.brd) | [03-bistable.md](03-bistable.md#part-3b-all-three-timers) |
| 4A | Clock logic: 74HC04, 74HC08, 74HC32 | [Open](https://www.tinkercad.com/things/6YHy5r96IyL-clock-logic-8-bit-computer-clock-part-4a) | [.brd](../../hardware/tinkercad/part4a-clock-logic.brd) · [with HLT switch](../../hardware/tinkercad/part4a-clock-logic-halt.brd) | [04-clock-logic.md](04-clock-logic.md) |

The `.brd` files are the Eagle board exports straight from Tinkercad. All
component values in the write-ups are read from them.

## The theory

Steps 20 to 23 of the
[Instructable](https://www.instructables.com/Build-an-8-Bit-Computer-From-Transistors-Introduct/).

**The clock is the drummer in a march past.** Every soldier steps on the
BOOM; between beats they get the next foot ready. In the computer, the
logic gates work out the next answer between clock edges ("settling"), and
on each **rising edge** every register grabs the settled answer at the same
moment. If the drummer plays too fast, soldiers trip: if the clock period is
shorter than the slowest logic path, a register grabs a half-finished value.

![The clock as a drummer](../../images/diagrams/clock/clock-1-drummer-march-past.svg)

**Inside the 555:** three 5 kΩ resistors make the ⅓ and ⅔ marks, two
comparators watch the capacitor, a flip-flop remembers whether it is filling
or emptying, and a discharge transistor on pin 7 empties it.

![Inside the 555](../../images/diagrams/clock/clock-3-inside-the-555.svg)

**How R and C set the speed.** A capacitor charging through R from ⅓ to ⅔
of the supply always takes t = RC × ln 2 ≈ 0.693 RC, whatever the supply
voltage. So:

- t_high = 0.693 × (R1 + R2) × C, t_low = 0.693 × R2 × C
- f = 1.44 ÷ ((R1 + 2·R2) × C), duty cycle = (R1 + R2) ÷ (R1 + 2·R2)
- Monostable: 0 → ⅔ takes RC × ln 3 ≈ 1.1 RC

![Capacitor charging and clock speed vs R2 and C](../../images/diagrams/clock/clock-4-rc-and-frequency.png)

## Why the extra capacitors, and why pin 4 goes to +5 V

![Decoupling, pin 5 and pin 4](../../images/diagrams/clock/clock-12-decoupling-pin5-pin4.svg)

- **Capacitors where long wires arrive (decoupling).** A long wire has
  resistance and inductance, so it can't deliver the burst of current a chip
  draws when it switches, and +5 V dips. A capacitor next to the chip is a
  small local water tank. Use 0.1 µF ceramic next to every chip and
  10–100 µF where power enters the board.
- **Capacitor on pin 5 (CTRL).** Pin 5 is the 555's ⅔ reference point, behind
  about 3.3 kΩ of internal resistance, so noise easily moves it and makes the
  timing uneven. A capacitor to GND filters the noise
  (0.01 µF → f ≈ 1 ÷ (2π · 3.3 kΩ · 0.01 µF) ≈ 5 kHz). The datasheet suggests
  0.01 µF; the Tinkercad build uses 0.1 µF, which filters even more and works
  just as well.
- **Pin 4 (RESET) to +5 V.** RESET is active LOW: a 0 forces the output low
  and stops the timer. In astable and monostable mode we never want that, so
  it is tied to +5 V. Left floating, noise could reset the timer at random.
  The bistable 555 is the exception: there the switch pulls RESET low on
  purpose.

## Diagrams for each part

| Part | Schematic |
|------|-----------|
| 1A | [Astable 555 with waveforms](../../images/diagrams/clock/clock-2-astable-555.svg) |
| 1B | [Astable with speed knob](../../images/diagrams/clock/clock-5-astable-555-speed-knob.svg) |
| 2A | [Monostable with bouncy-button waveforms](../../images/diagrams/clock/clock-6-monostable-555.svg) |
| 3C | [Bistable switch debouncer](../../images/diagrams/clock/clock-7-bistable-555.svg) |
| 3B | [Labelled photo of all three 555s](../../images/photos/part3b_annotated.png) |
| 4A | [Block diagram](../../images/diagrams/clock/clock-8-complete-clock-module.svg) and [wiring with chips or transistors](04-clock-logic.md#wiring-it-with-chips-or-with-transistors) |

Based on Ben Eater's clock module videos: <https://eater.net/8bit/clock>
