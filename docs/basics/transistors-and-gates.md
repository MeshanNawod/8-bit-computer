# Transistors as switches, and logic gates built from them

Every logic chip in this computer is made of transistors. This page shows
how one NPN transistor works as a switch, and how a few of them make the NOT,
AND and OR gates used in the clock logic.

## The NPN transistor as a switch (2N3904 / BC547)

An NPN transistor has three legs: **collector**, **base** and **emitter**. A
small current into the base lets a much larger current flow from collector to
emitter.

| Base | Transistor | Collector to emitter |
|------|------------|----------------------|
| Below about 0.7 V, no base current | **OFF** | Open (no current) |
| Base current flowing | **ON (saturated)** | Nearly a short; collector drops to about 0.2 V |

### Calculation: base resistor to drive an LED

Goal: switch a 20 mA LED from a 5 V logic signal.

| Quantity | Value | Where it comes from |
|----------|-------|---------------------|
| Collector current I_C | 20 mA | LED rated current |
| Minimum current gain h_FE | 100 | 2N3904 datasheet |
| Minimum base current | 20 mA ÷ 100 = **0.2 mA** | |
| Base current with 5× overdrive | **1 mA** | Makes sure it fully switches on |
| Base resistor | (5 − 0.7) V ÷ 1 mA = **4.3 kΩ** | |
| Standard value | **4.7 kΩ** → 0.91 mA | still more than 4× the minimum |

LED series resistor (red, about 2.0 V): (5 − 2.0 − 0.2) V ÷ 20 mA = 140 Ω → **150 Ω**.

## NOT gate: one transistor

| Part | Connection |
|------|------------|
| 4.7 kΩ | Input to base |
| 1 kΩ | +5 V to collector |
| Output | Collector |
| Emitter | Ground |

| IN | Transistor | OUT |
|----|-----------|-----|
| 0 | OFF, so the 1 kΩ pulls OUT up | **1** |
| 1 | ON, so OUT is pulled to about 0.2 V | **0** |

## AND gate: two transistors in series

Q1 and Q2 sit in a chain from +5 V to the output, with 1 kΩ from the output
to ground. Each base has its own 4.7 kΩ resistor from input A or B. Current
reaches the output only if **both** transistors are on.

| A | B | OUT |
|---|---|-----|
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | **1** |

## OR gate: two transistors in parallel

Q1 and Q2 each connect +5 V to the output, side by side, with 1 kΩ from the
output to ground. **Either** transistor turning on pulls the output high.

| A | B | OUT |
|---|---|-----|
| 0 | 0 | 0 |
| 0 | 1 | **1** |
| 1 | 0 | **1** |
| 1 | 1 | **1** |

## As built in the Instructable

These are the circuits from steps 13 to 19 of the
[Instructable](https://www.instructables.com/Build-an-8-Bit-Computer-From-Transistors-Introduct/),
with the exact values used on the breadboard and in Tinkercad. Any small NPN
transistor works (BC547, BC548, BC337, 2N3904, 2N2222, S8050, C1815), but
check its pin order: BC547 is C-B-E, 2N3904 and 2N2222 are E-B-C.

More theory (diode and transistor curves, equations, finding C/B/E with a
multimeter): [Transistor-and-Diode-Basics.pdf](../pdf/Transistor-and-Diode-Basics.pdf).

| Graph | Shows |
|-------|-------|
| [Diode I–V curve](../../images/diagrams/basics/theory-1-diode-iv-curve.png) | Almost no current until about 0.6–0.7 V |
| [Transistor input curve](../../images/diagrams/basics/theory-2-transistor-input-curve.png) | Base current vs V_BE |
| [Output curves and load line](../../images/diagrams/basics/theory-3-transistor-output-load-line.png) | Cut-off, active and saturation regions |
| [Switching curve](../../images/diagrams/basics/theory-4-transistor-switching-curve.png) | V_out vs V_in for an inverter |

### Transistor as a switch: NPN and PNP

- **NPN (BC547):** emitter to GND, LED + 220 Ω above the collector, button
  to +5 V through the base resistor. Base pulled **HIGH** = ON.
  [Tinkercad](https://www.tinkercad.com/things/0ctcGE4qY8A-transistor-as-a-switch-npn)
- **PNP (BC557):** emitter to +5 V, LED + 220 Ω below the collector, button
  to GND through the base resistor. Base pulled **LOW** = ON.
  [Tinkercad](https://www.tinkercad.com/things/dD5WGZYuDWc-transistor-as-a-switch-pnp)
- Base resistor: use 1 kΩ to 10 kΩ on a real breadboard. A floating base
  can make the LED glow, so add a 10 kΩ pull-down (NPN) or pull-up (PNP).

![NPN vs PNP switch](../../images/diagrams/gates/step6-npn-vs-pnp-switch.svg)

| NPN in Tinkercad | PNP in Tinkercad |
|---|---|
| ![NPN switch](../../images/tinkercad-gates/npn-switch.png) | ![PNP switch](../../images/tinkercad-gates/pnp-switch.png) |

### From switch to logic gate

With the output taken at the **collector** and a pull-up resistor, one
transistor is a **NOT** gate, two in **series** make **NAND**, and two in
**parallel** make **NOR**. NAND (and NOR) are universal: every other gate can
be built from them.

![NOT, NAND and NOR from transistors](../../images/diagrams/gates/gates-1-not-nand-nor-from-transistors.png)

### NOT gate (inverter), as built

+5 V → 220 Ω pull-up → collector (= OUT) → LED → GND; emitter to GND; input
through a 10 kΩ base resistor. Released (A = 0): Q1 off, current goes through
the LED, **LED on**. Pressed (A = 1): Q1 pulls OUT to about 0.1 V, **LED off**.
[Tinkercad](https://www.tinkercad.com/things/eTXunZwxFsw-invert-circuit-not)

![NOT gate schematic](../../images/diagrams/gates/gates-0-not-gate-build-schematic.svg)

![NOT gate in Tinkercad](../../images/tinkercad-gates/not-gate.png)

### AND gate, as built

Two BC547s in **series**: +5 V → 220 Ω → LED → Q2 → Q1 → GND. Each base is
driven from +5 V through a push button and a 1 kΩ resistor. The LED lights
only when **both** buttons are pressed.
[Tinkercad](https://www.tinkercad.com/things/jroskZNfuRy-and-gate)

![AND gate schematic](../../images/diagrams/gates/gates-4-and-gate-build-schematic.svg)

![AND gate in Tinkercad](../../images/tinkercad-gates/and-gate.png)

### OR gate, as built

Two BC547s in **parallel**: both collectors join at the LED's cathode, both
emitters go to GND. Either button turns its transistor on and lights the LED.
[Tinkercad](https://www.tinkercad.com/things/2Wtb5E3zbk0-or-gate)

![OR gate schematic](../../images/diagrams/gates/gates-5-or-gate-build-schematic.svg)

![OR gate in Tinkercad](../../images/tinkercad-gates/or-gate.png)

All the truth tables on one page:

![Truth tables](../../images/diagrams/gates/gates-3-truth-tables.svg)

## Why we use logic chips instead

Gates built from single transistors are great for learning, but:

- the output voltage drops a little at every gate (about 0.7 V per stage),
- each gate needs 3 to 5 parts and a lot of space,
- they are slow and use more power.

So the computer uses logic chips with several gates per package:

| Chip | Contents | Used in |
|------|----------|---------|
| 74HC04 / 74LS04 | 6 × NOT | Clock logic (Part 4A) |
| 74HC08 / 74LS08 | 4 × 2-input AND | Clock logic (Part 4A) |
| 74HC32 / 74LS32 | 4 × 2-input OR | Clock logic (Part 4A) |

Logic levels at 5 V:

| Family | Input LOW | Input HIGH | Output LOW | Output HIGH |
|--------|-----------|------------|------------|-------------|
| 74LS (TTL) | < 0.8 V | > 2.0 V | < 0.5 V | > 2.7 V |
| 74HC (CMOS) | < 1.5 V | > 3.5 V | < 0.1 V | > 4.9 V |
