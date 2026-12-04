# Know your components

Everything a beginner needs before building: colour codes, polarity,
symbols, the breadboard, push buttons, and which resistor goes where.
These match steps 2 to 9 and 12 of the
[Instructable](https://www.instructables.com/Build-an-8-Bit-Computer-From-Transistors-Introduct/).

![The parts used in Part 1](../../images/diagrams/basics/step5-parts-explained.svg)

## Resistor colour code

A 4-band resistor shows **digit, digit, multiplier, tolerance**. Turn it so
the gold (tolerance) band is on the right and read left to right.

- **Red-red-brown** = 2, 2, ×10 = **220 Ω**
- **Brown-black-red** = 1, 0, ×100 = **1 kΩ**
- **Brown-black-orange** = 1, 0, ×1000 = **10 kΩ**

On 5-band resistors the third band is a third digit, so 220 Ω is
red-red-black-black. If you're unsure, measure it with a multimeter on Ω.

![Reading a 4-band resistor](../../images/diagrams/basics/basics-1-resistor-colour-code.svg)

## Polarity: finding + and −

Some parts only work one way round:

- **LED:** the long leg is the anode (+). The flat edge on the rim and the
  short leg are the cathode (−).
- **Electrolytic capacitor:** the stripe marks the − leg. Put in backwards,
  it can bulge or burst.
- **Transistor (BC547):** with the flat face toward you, the legs are
  **C, B, E** from left to right. Other part numbers use different orders
  (2N3904 and 2N2222 are E, B, C), so always check the datasheet, or use
  the [multimeter test](../../images/diagrams/basics/theory-5-find-c-b-e-with-multimeter.svg).

![Polarity and pin order](../../images/diagrams/basics/basics-2-polarity-and-pins.svg)

## Circuit symbols

Schematics use standard symbols instead of pictures. A **dot** means
wires are joined; wires that cross **without** a dot are not connected.

![Common circuit symbols](../../images/diagrams/basics/basics-3-circuit-symbols.svg)

## Breadboard and jumper wires

- Each column of 5 holes (a–e or f–j) is one metal strip.
- The centre gap separates the two halves. Chips sit **across** it.
- The long rails along the edges carry **+5 V (red)** and **GND (blue/black)**.
  On some breadboards the rails are split in the middle: bridge them.

![Breadboard strips and jumper wires](../../images/diagrams/basics/basics-4-breadboard-and-jumper-wires.svg)

## The 4-pin push button

A tactile button has 4 legs but only **2 connections**. Pins 1–2 are always
joined, and so are pins 3–4. Pressing the button joins the two pairs. Place
it across the breadboard's centre gap, and use **diagonally opposite** legs
to be sure you're going through the switch.

![Inside a 4-pin push button](../../images/diagrams/basics/basics-5-push-button-inside.svg)

## Pull-down and pull-up resistors

A released button connects its input to **nothing**. The input is then
**floating**: it picks up noise and can read 0 or 1 at random. A transistor
amplifies that tiny stray current, so an LED can even light up by itself.

- **Pull-down:** a resistor from the input to **GND** holds it at **0**
  until the button connects it to +5 V. Released = 0, pressed = 1.
- **Pull-up:** a resistor to **+5 V**, with the button to GND. Released = 1,
  pressed = 0.
- Use **1 kΩ to 10 kΩ**. A plain wire would short +5 V to GND when pressed.

I saw this on the real breadboard: without pull-downs the LED stayed on,
and adding a 1 kΩ resistor from each button to GND fixed it.

![Why the push button needs a resistor to GND](../../images/diagrams/basics/basics-10-why-pull-down-resistor.svg)

![Without and with pull-down resistors](../../images/photos/pulldown_before_after.jpg)

![Pull-up and pull-down wiring](../../images/diagrams/basics/basics-6-push-button-pull-resistors.svg)

## Why a capacitor is sometimes added (debouncing)

The contacts in a button **bounce** for a few milliseconds when they close,
so one press can look like several. For a single-step clock, that means
several steps instead of one.

- An **RC filter** smooths the bounces: τ = R × C = 10 kΩ × 1 µF = **10 ms**.
- A **Schmitt-trigger** chip (74HC14) turns the slow edge into one clean step.
- In the clock module we use a **monostable 555** instead (see
  [02-monostable.md](../clock/02-monostable.md)).

![RC debounce with a 74HC14](../../images/diagrams/basics/basics-7-push-button-debounce-capacitor.svg)

## Which resistor goes where?

The whole project uses only three values, and each always does the same job:

| Value | Colour | Job | Why | Safe range |
|-------|--------|-----|-----|------------|
| **220 Ω** | red-red-brown | In series with every LED | (5 − 2) V ÷ 220 Ω ≈ 14 mA: bright and safe | 150–470 Ω, never below 100 Ω |
| **1 kΩ** | brown-black-red | Base resistor (button → transistor base) | (5 − 0.7) V ÷ 1 kΩ ≈ 4.3 mA, far more than the ≈ 0.13 mA needed, so the transistor switches fully on | 1–10 kΩ; never connect a base straight to 5 V |
| **10 kΩ** (or 1 kΩ) | brown-black-orange | Pull-down from input to GND | Holds the input at 0 when released | 1–10 kΩ |

**The rule:** the bigger the resistor, the smaller the current.
Small = light something up, medium = switch a transistor, big = just hold a
wire at 0 or 1.

![Which resistor goes where](../../images/diagrams/basics/basics-9-which-resistor-goes-where.svg)
