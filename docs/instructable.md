# The Instructable: Build an 8-Bit Computer From Transistors

**Read it here:** <https://www.instructables.com/Build-an-8-Bit-Computer-From-Transistors-Introduct/>

The Instructable is the step-by-step, beginner-friendly version of this
project. This repository holds everything behind it: the diagrams (as SVG),
the Tinkercad simulations, the board files, the calculations and the
supporting PDFs. This page maps each of the 35 steps to the files here.

The series goes up one layer at a time:

1. **Transistor switch:** tools, 5 V power and one NPN switch
2. **Logic gates** from transistors: NOT, NAND, NOR, AND, OR
3. **The clock:** 555 timers for automatic, single-step and halt modes
4. **Memory:** latches, flip-flops, registers and counters *(coming next)*
5. **Combinational logic:** adders, multiplexers, decoders → the ALU *(coming)*
6. **The full 8-bit computer** *(coming)*

![How a computer is built, layer by layer](../images/diagrams/architecture/00-layers-of-a-computer.svg)

## Step map

### Introduction and components (steps 1 to 12)

| Step | Title | In this repo |
|------|-------|--------------|
| 1 | How a Computer Is Built, Layer by Layer | [layers](../images/diagrams/architecture/00-layers-of-a-computer.svg), [big picture](../images/diagrams/architecture/00-big-picture-architecture.svg), [architecture diagrams](../images/diagrams/architecture/) |
| 2 | Know Your Components | [components.md](basics/components.md), [parts explained](../images/diagrams/basics/step5-parts-explained.svg) |
| 3 | Resistor Colour Code | [components.md](basics/components.md#resistor-colour-code) |
| 4 | Polarity: Finding + and − | [components.md](basics/components.md#polarity-finding--and-) |
| 5 | Circuit Symbols | [components.md](basics/components.md#circuit-symbols) |
| 6 | Breadboard and Jumper Wires | [components.md](basics/components.md#breadboard-and-jumper-wires) |
| 7 | The 4-pin Push Button | [components.md](basics/components.md#the-4-pin-push-button), [Push-Button.pdf](pdf/Push-Button.pdf) |
| 8 | Why a Capacitor Is Sometimes Added | [components.md](basics/components.md#why-a-capacitor-is-sometimes-added-debouncing) |
| 9 | Why a Button Needs a Resistor | [components.md](basics/components.md#pull-down-and-pull-up-resistors) |
| 10 | Diode and Transistor Basics | [transistors-and-gates.md](basics/transistors-and-gates.md), [Transistor-and-Diode-Basics.pdf](pdf/Transistor-and-Diode-Basics.pdf) |
| 11 | The LED: How Current Flows Through It | [led-resistors.md](basics/led-resistors.md), [LED diagram](../images/diagrams/basics/basics-8-led-how-it-works.svg) |
| 12 | Which Resistor Goes Where? | [components.md](basics/components.md#which-resistor-goes-where) |

### Transistor switch and logic gates (steps 13 to 19)

| Step | Title | In this repo |
|------|-------|--------------|
| 13 | Transistor Switch | [transistors-and-gates.md](basics/transistors-and-gates.md#as-built-in-the-instructable) |
| 14 | Transistor As a Switch: NPN and PNP | [NPN vs PNP](../images/diagrams/gates/step6-npn-vs-pnp-switch.svg) |
| 15 | From Switch to Logic Gate | [NOT / NAND / NOR](../images/diagrams/gates/gates-1-not-nand-nor-from-transistors.png) |
| 16 | AND Gate | [AND schematic](../images/diagrams/gates/gates-4-and-gate-build-schematic.svg) |
| 17 | Why Each Push Button Needs a Resistor to GND | [pull-down diagram](../images/diagrams/basics/basics-10-why-pull-down-resistor.svg), [before / after photos](../images/photos/pulldown_before_after.jpg) |
| 18 | OR Gate | [OR schematic](../images/diagrams/gates/gates-5-or-gate-build-schematic.svg) |
| 19 | NOT Gate (Inverter) | [NOT schematic](../images/diagrams/gates/gates-0-not-gate-build-schematic.svg) |

### The clock (steps 20 to 31)

| Step | Title | In this repo |
|------|-------|--------------|
| 20 | The Clock: the Heartbeat of the Computer | [clock README](clock/README.md#the-theory), [drummer diagram](../images/diagrams/clock/clock-1-drummer-march-past.svg) |
| 21 | Meet the 555 Timer | [555-timer.md](basics/555-timer.md), [inside the 555](../images/diagrams/clock/clock-3-inside-the-555.svg) |
| 22 | How R and C Set the Clock Speed | [RC and frequency graph](../images/diagrams/clock/clock-4-rc-and-frequency.png) |
| 23 | Why the Extra Capacitors, and Why Pin 4 Goes to +5 V | [clock README](clock/README.md#why-the-extra-capacitors-and-why-pin-4-goes-to-5-v) |
| 24 | Clock Part 1A: the Astable 555 Timer | [01-astable.md](clock/01-astable.md) |
| 25 | Clock Part 1B: Adding a Speed Knob | [01-astable.md](clock/01-astable.md#part-1b-adjustable-speed) |
| 26 | Clock Part 2: the Monostable 555 | [02-monostable.md](clock/02-monostable.md) |
| 27 | Clock Part 3: the Bistable 555 | [03-bistable.md](clock/03-bistable.md#part-3c-bistable-555) |
| 28 | Clock Part 4A: Putting the Clocks Together | [03-bistable.md](clock/03-bistable.md#part-3-plain-select-switch) |
| 29 | All Three 555s on One Board | [03-bistable.md](clock/03-bistable.md#part-3b-all-three-timers), [labelled photo](../images/photos/part3b_annotated.png) |
| 30 | Clock Part 4B: Clock Logic | [04-clock-logic.md](clock/04-clock-logic.md) |
| 31 | Clock Selector and Halt Logic | [04-clock-logic.md](clock/04-clock-logic.md#wiring-it-with-chips-or-with-transistors) |

### Integrated circuits (steps 32 to 35)

| Step | Title | In this repo |
|------|-------|--------------|
| 32 | What Is an IC? | [ics-and-datasheets.md](basics/ics-and-datasheets.md#what-is-an-ic) |
| 33 | How to Find the Pins and Read the Part Number | [ics-and-datasheets.md](basics/ics-and-datasheets.md#finding-the-pins-and-reading-the-part-number) |
| 34 | Biasing: Giving Every Part the Right Voltage | [ics-and-datasheets.md](basics/ics-and-datasheets.md#biasing) |
| 35 | How to Read a Datasheet | [ics-and-datasheets.md](basics/ics-and-datasheets.md#how-to-read-a-datasheet) |

## Supporting PDFs

| File | Contents |
|------|----------|
| [Introduction.pdf](pdf/Introduction.pdf) | The series introduction, with the architecture diagrams |
| [Series-Overview.pdf](pdf/Series-Overview.pdf) | One-page map of the six parts |
| [Supplies.pdf](pdf/Supplies.pdf) | Tools and parts for Part 1 |
| [Push-Button.pdf](pdf/Push-Button.pdf) | 4-pin push buttons, pull resistors and debouncing |
| [Transistor-and-Diode-Basics.pdf](pdf/Transistor-and-Diode-Basics.pdf) | Diode and transistor graphs and equations, and finding C/B/E with a multimeter |

## Sources and credits

- **Ben Eater's 8-bit breadboard computer** (design this project follows): <https://eater.net/8bit>
- *Practical Electronics for Inventors*, 4th edition (Scherz and Monk): transistor and diode theory, cited by page in the Instructable. Paraphrased, not copied.
- Lecture notes by Dr. Erunika Dayaratna, based on Imperial College London's DOC 112 (cited by lecture topic).
- Datasheets: onsemi BC547, Texas Instruments NE555 and 74LS/74HC series.
- All diagrams in this repository are my own redrawings.
