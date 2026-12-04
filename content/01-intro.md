## Introduction {#intro}
@img images/instructable/cover.jpg | Build an 8-Bit Computer From Transistors
@img images/instructable/series.jpg | From one switch to an 8-bit computer: the six parts of the series

Every computer, from your phone to a supercomputer, is built from one simple idea: **a switch controlled by electricity**. In this series I build a working 8-bit computer on breadboards, starting from a single transistor. Each part adds one layer until the breadboards can run real programs.

**The series**

1. Tools, 5 V power and the transistor switch
2. Logic gates from transistors (NOT, NAND, NOR, AND, OR)
3. The clock: 555 timers for automatic, single-step and halt modes
4. Memory: latches, flip-flops, registers and counters
5. Combinational logic: adders, multiplexers, decoders → the ALU
6. The full 8-bit computer

No soldering is needed. Everything goes on breadboards, and you can test every circuit first in Tinkercad Circuits or CircuitLab.

**My project files**

Tinkercad simulations, calculations and diagrams for each module:

- GitHub: [github.com/MeshanNawod/8-bit-computer](https://github.com/MeshanNawod/8-bit-computer)
- Website: [meshannawod.github.io/8-bit-computer](https://meshannawod.github.io/8-bit-computer/)

**Videos that taught me (all credit to their creators)**

- Ben Eater, *Building an 8-bit breadboard computer!* The design this series follows: [playlist](https://youtube.com/playlist?list=PLowKtXNTBypGqImE405J2565dvjafglHU)
- Ben Eater, memory videos: [SR latch](https://www.youtube.com/watch?v=KM0DdEaY5sY), [D latch](https://www.youtube.com/watch?v=peCh_859q7Q), [D flip-flop](https://www.youtube.com/watch?v=YW-_GkUguMM), [JK flip-flop](https://www.youtube.com/watch?v=F1OC5e7Tn_o)
- smash_that_like, *Lets Build 8 Bit Computer*: [playlist](https://youtube.com/playlist?list=PLNUL7DzXzp_J4TztZYOVtayTfp0DV1z5H)
- James Sharman, *Making an 8 Bit pipelined CPU* (a more advanced design): [playlist](https://youtube.com/playlist?list=PLFhc0MFC8MiCDOh3cGFji3qQfXziB9yOw)
- Usagi Electric, *An 8-Bit Computer You Can Build in an Hour!*: [video](https://youtu.be/-2FYWUkpMhk)
- Global Science Network (electronics and computing): [channel](https://youtube.com/@globalsciencenetwork)

**Finding datasheets**

Search any part number (BC547, 74LS08…) for its pinout and limits:

- DigiKey: [digikey.com](https://www.digikey.com/)
- SnapEDA: [snapeda.com](https://www.snapeda.com/)

**Sources**

- Paul Scherz and Simon Monk, *Practical Electronics for Inventors*, 4th ed., McGraw-Hill, 2016.
- Computer Architecture lectures by Dr. Erunika Dayaratna, based on Imperial College London's DOC 112.

All the diagrams in this series are my own redrawings.

Let's start with the most important part of any computer: a single switch.

@file docs/pdf/Introduction.pdf | Introduction.pdf
@file docs/pdf/Series-Overview.pdf | Series-Overview.pdf

## Supplies {#supplies}
@img images/instructable/supplies-breadboard.jpg | Supplies
@img images/instructable/supplies-jumpers.jpg | Supplies
@img images/instructable/supplies-cutter.jpg | Supplies

**Tools**

- Side cutter / flush cutter – [eBay](https://www.ebay.com/sch/i.html?_nkw=mini+flush+side+cutter+electronics)
- Multimeter (digital, with continuity beep) – [eBay](https://www.ebay.com/sch/i.html?_nkw=digital+multimeter+continuity)

**Breadboard and wiring**

- Full-size breadboard, 830 points – [eBay](https://www.ebay.com/sch/i.html?_nkw=830+point+solderless+breadboard)
- Solid-core hookup wire, 22 AWG (red and blue) – [eBay](https://www.ebay.com/sch/i.html?_nkw=22+awg+solid+core+hookup+wire)
- Male-to-male jumper wires (Dupont) – [eBay](https://www.ebay.com/sch/i.html?_nkw=male+to+male+dupont+jumper+wires)

**Power**

- 5 V DC wall adapter, 1 A or more (barrel plug) – [eBay](https://www.ebay.com/sch/i.html?_nkw=5v+1a+dc+power+adapter+barrel+5.5mm)
- Female DC barrel jack to screw-terminal adapter – [eBay](https://www.ebay.com/sch/i.html?_nkw=female+dc+barrel+jack+screw+terminal+adapter)
- *Or:* an old USB phone charger and a USB cable you can cut (no purchase needed)

**Parts for the transistor switch (Part 1)**

- NPN transistors, BC547 (or 2N2222 / 2N3904) – [eBay](https://www.ebay.com/sch/i.html?_nkw=BC547+npn+transistor)
- 5 mm LEDs – [eBay](https://www.ebay.com/sch/i.html?_nkw=5mm+led+assortment)
- 220 Ω and 1 kΩ resistors (a resistor assortment kit is best) – [eBay](https://www.ebay.com/sch/i.html?_nkw=resistor+assortment+kit+1%2F4w)
- 4-pin tactile push buttons, 6 × 6 mm – [eBay](https://www.ebay.com/sch/i.html?_nkw=6x6mm+tactile+push+button+4+pin)

**For later parts**

The logic chips for the full computer (74LS/74HC series, 555 timers, EEPROMs) are listed in my [parts list on GitHub](https://github.com/MeshanNawod/8-bit-computer/blob/main/docs/parts-list.md).

@file docs/pdf/Supplies.pdf | Supplies.pdf

## Step 1: How a Computer Is Built, Layer by Layer {#step-1}
@img images/diagrams/architecture/00-layers-of-a-computer.svg | How a computer is built, layer by layer

*Each layer uses only the layer below it.*

1. **The switch.** A transistor lets a small current at its base control a much bigger current from collector to emitter (Practical Electronics for Inventors, pp. 430–438). For logic, we treat it as a simple switch: low input means off, high input means on.
2. **Logic gates.** One switch with a resistor makes a NOT gate. Two switches in series make NAND, and two in parallel make NOR. Every other gate can be built from NAND alone, using Boolean algebra and De Morgan's theorem (lecture notes: Physical Realization of Logic Gates; Recap of Combinational Circuits).
3. **Combinational logic.** Gates combine into adders, multiplexers and decoders. Karnaugh maps help use as few gates as possible. Together these make the **ALU**, the part that does the maths (lecture notes: Canonical Forms and Karnaugh Maps; Arithmetic, Multiplexers, Decoders and Comparators for the ALU).
4. **Memory.** Feed a gate's output back into its own input and the circuit can remember. That gives the SR latch, the D latch and the edge-triggered D flip-flop. A row of flip-flops sharing one clock is a **register** (lecture notes: Time-Dependent Behaviour of Digital Circuits and Feedback; Registers).
5. **The processor.** Registers and the ALU sit on one shared bus. This is the von Neumann idea: one memory holds both the program and its data. A clock steps the machine through **fetch** and **execute**, one register transfer per step (lecture notes: 8-bit Manual Processor; 8-bit Manual Processor with RAM; 32-bit Manual Processor with RAM).

## Step 2: Know Your Components {#step-2}
@img images/diagrams/basics/step5-parts-explained.svg | The parts used in this series

Before building anything, learn the basics: reading resistor colour codes, finding + and − on each part, how a breadboard and jumper wires work, how a 4-pin push button is wired (and why it needs a resistor and capacitor), and the symbols used in circuit diagrams.

## Step 3: Resistor Colour Code {#step-3}
@img images/diagrams/basics/basics-1-resistor-colour-code.svg | Resistor colour code

A 4-band resistor shows two digits, then a multiplier (how many zeros), then the tolerance. Turn it so the gold band is on the right and read left to right. Red-red-brown is 2, 2, ×10 = 220 Ω.

## Step 4: Polarity: Finding + and − {#step-4}
@img images/diagrams/basics/basics-2-polarity-and-pins.svg | Polarity and pins

Many parts only work one way round. An LED or electrolytic capacitor put in backwards won't work, and a capacitor can even burst. Transistors have three legs in a fixed order that changes between part numbers.

## Step 5: Circuit Symbols {#step-5}
@img images/diagrams/basics/basics-3-circuit-symbols.svg | Circuit symbols

Circuit diagrams (schematics) use standard symbols instead of pictures. A dot means wires are joined; wires that cross without a dot are not connected.

## Step 6: Breadboard and Jumper Wires {#step-6}
@img images/diagrams/basics/basics-4-breadboard-and-jumper-wires.svg | Breadboard and jumper wires

A breadboard has metal strips hidden under the holes. Each column of 5 holes (a–e, or f–j) is one strip, and the long rails along the edges carry +5 V and GND. Use male–male jumpers or cut solid-core wire for neat connections.

@video https://youtu.be/NREtn59WPho | How To Use a Breadboard - Breadboard Basics
@video https://youtu.be/PE-_rJqvDhQ | Breadboarding tips

## Step 7: The 4-pin Push Button {#step-7}
@img images/instructable/push-button-pins.jpg | The 4-pin push button: pins 1–2 and 3–4 are always joined (image from the web)
@img images/diagrams/basics/basics-5-push-button-inside.svg | Inside the 4-pin push button
@img images/diagrams/basics/basics-6-push-button-pull-resistors.svg | Push button with pull resistors

A push button is a momentary switch: it only connects while you hold it down. Inside are metal contacts that are pressed together when you push the button, letting current flow.

**Four legs, but only one switch**

The legs that face each other straight across the body (1–2 and 3–4) are always joined by a metal strip inside. Pressing the button links the two strips together. So electrically there are only two connections: the 1–2 side and the 3–4 side.

**Placing it on the breadboard**

- Put the button across the centre gap, so pins 1 and 3 are on one side and 2 and 4 on the other.
- Use two diagonal legs (for example 1 and 4). Diagonal legs are always on opposite sides of the switch, so this works whichever way the button is turned.
- If the LED stays on all the time, the button is rotated 90° and its strips are joining the two rows permanently. Turn it a quarter turn.

**Try it in Tinkercad**

During the simulation, click the button to press it, or Shift + click to keep it held down. Tinkercad's lesson [Digital Input With a Pushbutton With Arduino in Tinkercad](https://www.instructables.com/Digital-Input-With-a-Pushbutton-With-Arduino-in-Ti/) shows the same pull-down wiring. Example datasheet: [Omron B3F tactile switch](https://cdn-shop.adafruit.com/datasheets/B3F-1000-Omron.pdf).

@video https://youtu.be/vBFXuifgRkM | The push button switch you never knew you needed
@file docs/pdf/Push-Button.pdf | Push-Button.pdf

## Step 8: Why a Capacitor Is Sometimes Added {#step-8}
@img images/diagrams/basics/basics-7-push-button-debounce-capacitor.svg | Debounce capacitor

When the contacts close, they bounce for a few milliseconds, so one press can look like several. For our single-step clock that would mean several steps instead of one. A capacitor with the resistor (an RC filter) smooths out the bounces, and a Schmitt-trigger chip (74HC14) turns the slow edge into one clean step: τ = R × C = 10 kΩ × 1 µF = 10 ms.

@video https://youtu.be/L0MxGScnlaU | Why Buttons Bounce and How to Fix It | Real Test

## Step 9: Why a Button Needs a Resistor {#step-9}
@img images/diagrams/basics/basics-10-why-pull-down-resistor.svg | Why a button needs a pull-down resistor

Wire one side of the button to +5 V and the other side to the input. Then connect that input to GND through a large resistor (10 kΩ). Without it, the input is floating: when the button is not pressed it is connected to nothing and reads 0 or 1 at random. The resistor holds the input LOW (0) until the button is pressed; then the input is connected to +5 V and reads HIGH (1). This is a pull-down resistor. A pull-up does the opposite. Because the resistor is large, only 5 V ÷ 10 kΩ = 0.5 mA flows when pressed.

@video https://youtu.be/TTqoKcpIWkQ | Why use Resistors with Push buttons and how to use them without resistor with Arduino

## Step 10: Diode and Transistor Basics {#step-10}
@img images/instructable/npn-pnp-symbols.jpg | NPN and PNP transistor symbols (image from the web)
@img images/diagrams/basics/theory-1-diode-iv-curve.png | Diode I–V curve
@img images/diagrams/basics/theory-2-transistor-input-curve.png | Transistor input curve
@img images/diagrams/basics/theory-3-transistor-output-load-line.png | Transistor output curves and load line
@img images/diagrams/basics/theory-4-transistor-switching-curve.png | Transistor switching curve
@img images/diagrams/basics/theory-5-find-c-b-e-with-multimeter.svg | Finding C, B and E with a multimeter

**Finding the collector, base and emitter**

**Method A: Use the datasheet (always check this first)**

Search the part number printed on the flat face (for example BC547) on DigiKey or SnapEDA and open its datasheet. Find the package drawing (TO-92) and the pin numbers. Check which way the drawing is viewed. Usually it shows the flat face toward you with the legs pointing down.

Pin order, from left to right (flat face toward you, legs down):

- **BC547 / BC548 / BC549:** Collector, Base, Emitter (C · B · E)
- **2N3904 / PN2222A:** Emitter, Base, Collector (E · B · C)
- **Any other part:** check its datasheet, because pinouts differ between makers.

**Method B: Use a multimeter in diode-test mode (→|)**

To a multimeter, a transistor looks like two diodes joined at the base. In an NPN, both diodes point away from the base.

1. Set the meter to **diode test** and number the legs 1, 2, 3.
2. **Find the base:** put the **red** probe on one leg and touch the **black** probe to each of the other two. When both read about **0.6–0.7 V**, the red probe is on the **base** and the transistor is **NPN**. If this only works with the black probe on the base, it's a PNP.
3. Swap the probes, with black on the base. Both readings should now be **OL** (no conduction).
4. **Emitter or collector?** Compare the two readings from step 2. Base–emitter reads a few millivolts **higher** (for example 0.70 V) than base–collector (for example 0.68 V).
5. Collector to emitter should read OL in both directions.
6. **hFE socket**, if your meter has one: plug the transistor into the NPN socket. The right way round shows a realistic gain (about 100–800 for a BC547). With C and E swapped, it shows a very low number.
7. **Faulty transistor:** any pair that reads about 0 V (shorted) or OL in both directions.

The emitter-vs-collector difference in step 4 is small. The datasheet or the hFE socket is the surest way to tell them apart.

@video https://youtu.be/AcxDiesy-nI | Transistors - NPN & PNP - Basic Introduction
@video https://youtu.be/W5yfAZoE5sY | Simple Method to Identify Emitter, Base, Collector of Transistor using Multimeter
@file docs/pdf/Transistor-and-Diode-Basics.pdf | Transistor-and-Diode-Basics.pdf

## Step 11: The LED: How Current Flows Through It {#step-11}
@img images/diagrams/basics/basics-8-led-how-it-works.svg | How an LED works

An **LED** (light-emitting diode) is a diode that gives off light when current flows through it. Like every diode, it only lets current flow **one way**.

**Finding + and −**

- **Anode (+):** the **long leg**. Connect it toward +5 V.
- **Cathode (−):** the **short leg**, on the side where the rim has a **flat edge**. Inside, the cathode is the bigger metal piece (the "anvil").
- In the circuit symbol, the triangle points the way current flows: from anode to cathode. The two small arrows show the light coming out.

If you put an LED in backwards, nothing breaks. It just doesn't light, because current can't flow that way.

**How the current flows**

Current starts at +5 V, goes through the resistor, then through the LED from anode to cathode, and back to GND. The resistor and LED are in **series**, so the **same current** flows through both.

The 5 V supply is shared between them:

- The red LED takes about **2 V**. This is its forward voltage, and it stays nearly the same whatever the current.
- The resistor takes the rest: 5 V − 2 V = **3 V**.

So the current is set by the resistor:

@math I = (5 V − 2 V) ÷ 220 Ω ≈ **14 mA**

**Why an LED always needs a resistor**

An LED doesn't behave like a resistor. Below about 1.8 V almost no current flows. But once it turns on, a tiny increase in voltage makes the current **shoot up**. At about 2.1 V a red LED is already past its safe limit of about 20 mA.

Without a resistor, the LED tries to take as much current as the supply can give, and it burns out in a moment. The resistor fixes this. It takes up the extra voltage and holds the current at a safe, steady value.

**Choosing the resistor**

@math R = (V<sub>supply</sub> − V<sub>LED</sub>) ÷ I<sub>LED</sub>

- A typical 5 mm LED uses **5–20 mA**.
- Forward voltage: red about 2.0 V, green about 2.1 V, blue or white about 3.1 V.
- With a 5 V supply, use **220–330 Ω** for red and **100–150 Ω** for blue or white.
- A bigger resistor makes the LED dimmer but safer. A smaller one makes it brighter, but don't go below the value the formula gives.

To see this happen live, watch Ben Eater's video [Experimenting with LEDs](https://youtu.be/poWJTSV4Yio). He slowly raises the voltage on an LED and measures how the current responds.

@video https://www.youtube.com/watch?v=poWJTSV4Yio | Experimenting with LEDs | Digital electronics
@calc led

## Step 12: Which Resistor Goes Where? (Read This First) {#step-12}
@img images/diagrams/basics/basics-9-which-resistor-goes-where.svg | Which resistor goes where

The most common beginner question is "which resistor do I use?" Good news: this whole project uses **only three values**, and each one always does the same job.

**1. 220 Ω: the LED resistor (red-red-brown)**

- **Where:** in series with every LED, between +5 V and the LED's long leg.
- **Why:** an LED has almost no resistance once it turns on. Without a resistor it pulls too much current and burns out in a second.
- **The maths:** (5 V − 2 V LED drop) ÷ 220 Ω ≈ **14 mA**. That's bright and safe, since most LEDs are rated for 20 mA.
- **Safe range:** 150 Ω to 470 Ω. A higher value gives a dimmer LED. Never go below 100 Ω.

**2. 1 kΩ: the base resistor (brown-black-red)**

- **Where:** between the push button (the input) and the transistor's **base**.
- **Why:** the base behaves like a diode, about 0.7 V. Connected straight to 5 V it takes too much current and the transistor gets damaged.
- **The maths:** (5 V − 0.7 V) ÷ 1 kΩ ≈ **4.3 mA** into the base. The LED needs only about 14 mA ÷ 110 (the transistor's gain) ≈ 0.13 mA. So 1 kΩ switches the transistor **fully on** with plenty to spare.
- **Safe range:** 1 kΩ to 10 kΩ. Both work in every gate in this series.

**3. 10 kΩ: the pull-down resistor (brown-black-orange), optional**

- **Where:** from the transistor's **base to GND**.
- **Why:** when the button is released, the base is connected to nothing ("floating") and can pick up noise. The LED may then glow faintly or flicker. The 10 kΩ gently holds the base at 0.
- **Why so big:** it must be weak enough that a pressed button easily wins and pulls the input to 1.

**The one rule to remember**

- **Small resistor (220 Ω) → lets a lot of current through → use it where something must light up** (the LED).
- **Medium resistor (1 kΩ) → controls a little current → use it where something is being switched** (the base).
- **Big resistor (10 kΩ) → barely any current → use it just to hold a wire at 0 or 1** (pull-down or pull-up).

**What goes wrong if you mix them up**

- **220 Ω on the base:** it still works, but it wastes current, about 20 mA, and the transistor runs warmer.
- **1 kΩ for the LED:** it works but is dim, about 3 mA.
- **10 kΩ for the LED:** the LED is barely visible. People often think their circuit is broken when this happens!
- **No resistor on the LED or base:** the part is damaged. **Never skip these.**

**Check before you plug in**

- Read the colour bands using the resistor colour-code step.
- If you're not sure, measure it: set your multimeter to **Ω (resistance)** and touch one probe to each leg. You'll see about 220, 1.0k or 10.0k.
- Tip: keep each value in its own labelled bag or strip.

On 5-band resistors the colours are different: 220 Ω = red-red-black-black, 1 kΩ = brown-black-black-brown, 10 kΩ = brown-black-black-red.
