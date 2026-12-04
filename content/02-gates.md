## Step 13: Transistor Switch {#step-13}
@img images/instructable/switch-pressed.jpg | The transistor switch on a real breadboard
@img images/diagrams/gates/step6-transistor-switch-schematic.svg | Transistor switch schematic
@img images/tinkercad-gates/npn-switch.png | NPN switch in Tinkercad
@img images/instructable/switch-released.jpg | Transistor switch

Every computer is made of millions of tiny switches. In this step we build one: an NPN transistor that turns an LED on when you press a button.

**What a transistor is**

A transistor has three legs:

- **Collector (C):** where the main current comes in
- **Base (B):** the control input
- **Emitter (E):** where the current leaves, to ground

A small current flowing into the base lets a much larger current flow from the collector to the emitter. Think of it as a water tap: the collector–emitter path is the pipe, and the base is the handle. A gentle turn of the handle controls a big flow of water.

**How it works**

The base–emitter junction behaves like a diode, so nothing happens until the base voltage reaches about **0.7 V**. After that, the transistor works in one of three ways:

- **Cut-off (OFF):** no current into the base, so no current flows from collector to emitter. The switch is open.
- **Active:** the collector current follows the base current (collector current = β × base current). This is how amplifiers work.
- **Saturation (ON):** plenty of base current, so the transistor is fully on and only about 0.1–0.2 V is left across C–E. The switch is closed.

A digital circuit only ever uses **fully OFF** and **fully ON**. That's why transistor switches waste almost no power: when OFF no current flows, and when ON almost no voltage is across the transistor.

**Our circuit**

- The push button connects +5 V to the base, through a **1 kΩ resistor**.
- The LED and a **220 Ω resistor** are connected between +5 V and the collector.
- The emitter goes straight to **GND**.

When the button is not pressed, no current flows into the base, so the transistor is OFF and the LED stays dark. When you press the button, a small current flows into the base. The transistor turns fully ON and lets the LED current flow from collector to emitter, so the LED lights.

**Working out the values**

We use a 5 V supply, a red LED (about 2 V), a 220 Ω resistor and a BC547 transistor.

- **LED current when ON:** I<sub>C</sub> = (5 V − 2 V − 0.2 V) ÷ 220 Ω ≈ **12.7 mA**
- **Minimum base current:** the BC547's lowest gain (β) is 110, so I<sub>B</sub> = 12.7 mA ÷ 110 ≈ **0.12 mA**
- **Add a safety margin:** give 5–10 times more so the transistor is always fully ON. Aim for about **1 mA**.
- **Base resistor:** R<sub>B</sub> = (5 V − 0.7 V) ÷ 1 mA ≈ 4.3 kΩ, so the nearest standard value is **4.7 kΩ**. I used **1 kΩ**, which gives about 4.3 mA. That's more than needed but completely safe. Anything from 1 kΩ to 10 kΩ works.
- **Check the limits:** 12.7 mA is far below the BC547's 100 mA maximum. The transistor only dissipates 0.2 V × 12.7 mA ≈ 2.5 mW, against a 500 mW limit.

**Why we need two resistors**

- The **1 kΩ base resistor** protects the transistor. The base–emitter junction is a diode, so 5 V connected straight to the base would push far too much current through it and destroy it.
- The **220 Ω resistor** protects the LED for the same reason.

Both follow one rule: **a diode's current must always be limited by a resistor.**

**Test it**

- Button not pressed: no base current, the transistor is OFF, and the LED is off.
- Button pressed: base current flows, the transistor is ON, and the LED lights up.

**Not working?**

- **LED never lights:** Check the LED's long leg goes toward +5 V.
- Check the transistor's legs are in the right order. For the BC547 with the flat side facing you, it's C, B, E.
- Check the breadboard rails aren't split in the middle.
- **LED always on:** the push button is probably rotated 90°. Turn it a quarter turn, or use two diagonal legs.

**Why this matters for the computer**

This is the first digital signal in the series: button pressed = 1, not pressed = 0. In the next part, we move the output to the collector and the circuit becomes a **NOT gate**. Combine a few of these switches and you get NAND, NOR, AND and OR: the building blocks of every computer.

@tinkercad https://www.tinkercad.com/things/0ctcGE4qY8A-transistor-as-a-switch-npn | NPN transistor switch
@calc transistor
@file https://content.instructables.com/FBR/375G/MX5EZCRM/FBR375GMX5EZCRM.pdf | BC546-50.pdf (BC547 datasheet)

## Step 14: Transistor As a Switch: NPN and PNP {#step-14}
@img images/diagrams/gates/step6-npn-vs-pnp-switch.svg | NPN low-side switch and PNP high-side switch
@img images/tinkercad-gates/npn-switch.png | NPN switch in Tinkercad
@img images/tinkercad-gates/pnp-switch.png | PNP switch in Tinkercad

A transistor can work as an electronic switch. A tiny current into the **base** controls a much bigger current through the **collector** and **emitter**. There are two types, and they are mirror images of each other.

Try them in Tinkercad:

@tinkercad https://www.tinkercad.com/things/0ctcGE4qY8A-transistor-as-a-switch-npn | NPN switch
@tinkercad https://www.tinkercad.com/things/dD5WGZYuDWc-transistor-as-a-switch-pnp | PNP switch

**NPN switch (BC547): turns ON with a 1**

- **Emitter → GND**
- **Collector → LED → 220 Ω → +5 V**
- **Base → base resistor → push button → +5 V**

How it works:

- **Button released:** no base current flows, so the transistor is OFF. **LED off.**
- **Button pressed:** the base is pulled **HIGH**, a small current flows into the base, and the transistor turns ON. Current flows +5 V → LED → collector → emitter → GND. **LED on.**

The NPN switch sits on the **GND side** of the LED, so it's called a "low-side switch." This is the type we use for all the logic gates in this series.

**PNP switch (BC557): turns ON with a 0**

- **Emitter → +5 V**
- **Collector → LED → 220 Ω → GND**
- **Base → base resistor → push button → GND**

How it works:

- **Button released:** the base is not pulled low, so the transistor is OFF. **LED off.**
- **Button pressed:** the base is pulled **LOW**, a small current flows **out of** the base, and the transistor turns ON. Current flows +5 V → emitter → collector → LED → GND. **LED on.**

The PNP switch sits on the **+5 V side** of the LED, so it's called a "high-side switch."

**How to tell them apart**

- **The symbol:** the arrow is always on the emitter.
- **NPN** = arrow points **out**. Memory trick: "**N**ot **P**ointing i**N**."
- **PNP** = arrow points **in**. Memory trick: "**P**ointing i**N** **P**roudly."
- **The part number:** BC547 / BC548 / 2N3904 are NPN. Their PNP partners are the BC557 / BC558 / 2N3906.
- **Where the emitter goes:** NPN emitter to **GND**. PNP emitter to **+5 V**.
- **What turns it on:** NPN needs a **1** at the base. PNP needs a **0** at the base.

**Choosing the base resistor**

In the simulation I used 100 kΩ for the NPN (brown-black-yellow) and 10 kΩ for the PNP (brown-black-orange). On a real breadboard, use **1 kΩ to 10 kΩ** for both. A real BC547 may have a gain as low as 110. With 100 kΩ it then only partly switches on, and the LED looks dim.

**Don't leave the base floating**

When the button is released, the base connects to nothing. As shown in the pull-down step, a floating base can make the LED glow on its own. On a real breadboard:

- **NPN:** add a 10 kΩ resistor from the base to **GND** (pull-down).
- **PNP:** add a 10 kΩ resistor from the base to **+5 V** (pull-up), so it stays OFF when released.

## Step 15: From Switch to Logic Gate {#step-15}
@img images/diagrams/gates/gates-1-not-nand-nor-from-transistors.png | NOT, NAND and NOR gates built from NPN transistors
@img images/diagrams/gates/gates-3-truth-tables.svg | Truth tables

In the last step the LED was the "load" in the collector path. Now we replace it with a resistor and take the output from the **collector**. The same transistor switch becomes a **logic gate**, a circuit that makes a 0 or 1 decision (lecture notes: *Physical Realization of Logic Gates*).

In digital electronics:

- **1 (HIGH)** = close to +5 V
- **0 (LOW)** = close to 0 V (GND)

For logic we treat each transistor as a simple switch. Input 0 means the switch is **open (OFF)**. Input 1 means the switch is **closed (ON)**.

**NOT gate (inverter): one transistor**

- A **1 kΩ pull-up resistor** connects +5 V to the collector. The output is taken at the collector.
- The input goes to the base through a **10 kΩ** resistor. The emitter goes to GND.

How it works:

- **Input A = 0:** the transistor is OFF and no current flows through the pull-up resistor. With nothing pulling it down, the output sits at +5 V, so **OUT = 1**.
- **Input A = 1:** the transistor is ON and connects the collector to GND. The output is pulled down to about 0.1 V, so **OUT = 0**.

The output is always the **opposite** of the input. That's a NOT gate.

**NAND gate: two transistors in series**

- Two transistors are stacked one on top of the other. The top one's emitter connects to the bottom one's collector.
- The pull-up resistor and output are at the top collector. The bottom emitter goes to GND.

How it works:

- The output can only be pulled down to GND if there is a complete path, so **both** transistors must be ON.
- A = 1 **and** B = 1: both switches are closed, so **OUT = 0**.
- Any other input (0 0, 0 1 or 1 0): at least one switch is open, so the output stays at **OUT = 1**.

The output is 0 only when both inputs are 1. That's **NOT AND**, or NAND.

**NOR gate: two transistors in parallel**

- Two transistors sit side by side. Both collectors connect to the output, and both emitters go to GND.
- One pull-up resistor feeds the shared output.

How it works:

- **Either** transistor alone can pull the output down to GND.
- A = 1 **or** B = 1, or both: at least one switch is closed, so **OUT = 0**.
- Only A = 0 **and** B = 0: both switches are open, so **OUT = 1**.

The output is 1 only when both inputs are 0. That's **NOT OR**, or NOR.

**The pattern to remember**

- **Series** switches (both must close) → **NAND**
- **Parallel** switches (either can close) → **NOR**
- Output taken at the **collector** (with a pull-up resistor) always gives the **inverted** result: NOT, NAND, NOR.

**Why the resistors?**

- The **10 kΩ base resistors** limit the input current so the transistors aren't damaged. They also let one gate's output drive the next gate's input.
- The **1 kΩ pull-up resistor** holds the output at 1 when the transistors are off. It also limits the current when they turn on, about 5 V ÷ 1 kΩ = 5 mA.

**Why NAND and NOR matter**

NAND (and NOR) are **universal gates**: every other gate can be built from them alone. For example:

- A NAND with both inputs joined is a NOT.
- A NAND followed by a NOT is an AND.

That's why real logic chips like the 74LS00 are built mostly from NAND and NOR. Chips such as the 74HC series replace the pull-up resistor with a second transistor of the opposite type (CMOS). They use much less power, but the idea is exactly the same.

**Try it**

Build the NOT gate first. It's your Part 1 circuit with the LED moved to the output: connect the output through a 220 Ω resistor and the LED to GND. With the button pressed (input 1), the LED goes **off**. With the button released (input 0), the LED is **on**. You've just built your first logic gate.

@gates

## Step 16: AND Gate {#step-16}
@img images/diagrams/gates/gates-4-and-gate-build-schematic.svg | AND gate schematic
@img images/tinkercad-gates/and-gate.png | AND gate in Tinkercad
@img images/instructable/and-gate-breadboard.jpg | AND gate on a real breadboard

An AND gate gives an output of **1 only when input A AND input B are both 1**. We build it with two NPN transistors in **series**, one stacked on top of the other. An LED shows the output.

@tinkercad https://www.tinkercad.com/things/jroskZNfuRy-and-gate | AND gate

**Parts**

- 2 × NPN transistors, BC547 (Q1, Q2)
- 2 × 4-pin push buttons (S1 = input A, S2 = input B)
- 2 × 1 kΩ resistors (brown-black-red) as base resistors
- 1 × 220 Ω resistor (red-red-brown) for the LED
- 1 × LED
- Jumper wires and a 5 V supply

Any general-purpose NPN transistor works (BC548, BC337, 2N3904, 2N2222, S8050, C1815). Just check its pinout in the datasheet first. Some types, such as the 2N3904 and 2N2222, have the pins in reverse order (E-B-C) compared with the BC547 (C-B-E).

**How it's connected**

- **Input A:** +5 V goes through push button S1, then a 1 kΩ resistor, into the **base of Q1** (the bottom transistor).
- **Input B:** +5 V goes through push button S2, then a 1 kΩ resistor, into the **base of Q2** (the top transistor).
- **Output path:** +5 V → 220 Ω resistor → LED (long leg toward +5 V) → **collector of Q2**.
- The **emitter of Q2** connects to the **collector of Q1**. This is the yellow wire in the Tinkercad build.
- The **emitter of Q1** goes to **GND**.
- Join the top and bottom power rails of the breadboard so both halves get +5 V and GND.

**How it works**

Think of each transistor as a switch controlled by its button. Current for the LED has to pass through **both** switches, one after the other, to reach GND.

- **Neither button pressed (A = 0, B = 0):** both transistors are OFF, so no path exists. **LED off (0).**
- **Only S1 pressed (A = 1, B = 0):** Q1 is ON but Q2 is still OFF, so the path is broken at the top. **LED off (0).**
- **Only S2 pressed (A = 0, B = 1):** Q2 is ON but Q1 is OFF, so the path is broken at the bottom. **LED off (0).**
- **Both pressed (A = 1, B = 1):** both transistors are ON and the path +5 V → LED → Q2 → Q1 → GND is complete. **LED on (1).**

The LED lights only when A **AND** B are both 1. That's an AND gate.

**Compare with NAND**

This is the same series circuit as the NAND gate in the last step. The difference is where we look:

- In the **NAND** gate we read the voltage at the top collector. That voltage goes **low** when both transistors are on.
- Here the LED is in the current path, so it turns **on** when both transistors are on. That gives the AND result.

Series switches always mean "both must be on." Next, we'll put the transistors in parallel to make an OR gate, where either one is enough.

**Tips for the real breadboard**

- Check each transistor's pins before you push it in. For the BC547, with the flat face toward you, the order is **C, B, E** left to right.
- If the LED glows faintly or flickers with no button pressed, the base is "floating." Add a **10 kΩ resistor from each base to GND** to hold it firmly at 0 when its button is released.
- The LED's long leg (anode) goes toward the 220 Ω resistor and +5 V.

## Step 17: Why Each Push Button Needs a Resistor to GND (Pull-Down) {#step-17}
@img images/photos/without_pulldown_annotated.jpg | Without pull-down resistors: the LED is lit with no button pressed
@img images/photos/with_pulldown_annotated.jpg | With 1 kΩ pull-down resistors: the LED stays off until a button is pressed
@img images/photos/pulldown_before_after.jpg | Before and after
@img images/diagrams/basics/basics-10-why-pull-down-resistor.svg | Why a pull-down resistor

While building the AND and OR gates, I found something strange. **The LED stayed on even when no button was pressed!** Adding one resistor from each button to GND fixed it. My two photos show this: without the resistors the LED is lit, and with them it's off until a button is pressed.

**What's going on: the "floating" input**

- When a push button is **pressed**, it connects the input to +5 V. That's a clear **1**.
- When it's **released**, it doesn't connect the input to 0 V. It just **disconnects**. The wire is now connected to nothing. We call this a **floating** input.
- A floating wire is **neither 0 nor 1**. It acts like a tiny antenna and picks up electrical noise. It also picks up static from your hand and small leakage currents in the breadboard.
- The transistor **amplifies** whatever reaches its base, by about 100 times or more. So even this tiny stray current is enough to switch it on and light the LED.

**The fix: a pull-down resistor**

Connect a resistor from the button's output (the side that goes to the base resistor) to **GND**. I used **1 kΩ**, but anything from 1 kΩ to 10 kΩ works.

- **Button released:** the resistor gently "pulls" the input **down to 0 V**. That's a clear **0**, so the LED stays off.
- **Button pressed:** +5 V is connected directly and easily wins over the resistor. That's a clear **1**, so the LED turns on.

**Why a resistor and not just a wire to GND?**

- A plain wire to GND would create a **short circuit** (+5 V straight into GND) when you press the button. That can damage your power supply or the button.
- The resistor limits that current to a safe value: 5 V ÷ 1 kΩ = **5 mA**.

**Pull-down vs pull-up**

- **Pull-down** (resistor to GND): released = 0, pressed = 1. This is what we use here.
- **Pull-up** (resistor to +5 V, button to GND): released = 1, pressed = 0. You'll see this a lot with chips and Arduino.

**The rule to remember:** an input must **never be left floating**. Every push button in this project gets its own resistor to GND.

## Step 18: OR Gate {#step-18}
@img images/diagrams/gates/gates-5-or-gate-build-schematic.svg | OR gate schematic
@img images/tinkercad-gates/or-gate.png | OR gate in Tinkercad
@img images/instructable/or-gate-breadboard.jpg | OR gate on a real breadboard

An OR gate gives an output of **1 when input A OR input B is 1, or both**. We build it with two NPN transistors placed **side by side (in parallel)**. They share one LED.

@tinkercad https://www.tinkercad.com/things/2Wtb5E3zbk0-or-gate | OR gate

**Parts**

- 2 × NPN transistors, BC547 (Q1, Q2)
- 2 × 4-pin push buttons (S1 = input A, S2 = input B)
- 2 × 1 kΩ resistors (brown-black-red) as base resistors
- 1 × 220 Ω resistor (red-red-brown) for the LED
- 1 × LED
- Jumper wires and a 5 V supply

Any general-purpose NPN transistor works (BC548, BC337, 2N3904, 2N2222, S8050, C1815). Just check its pinout in the datasheet first. Some types, such as the 2N3904 and 2N2222, have the pins in reverse order (E-B-C) compared with the BC547 (C-B-E).

**How it's connected**

- **Input A:** +5 V goes through push button S1, then a 1 kΩ resistor, into the **base of Q1**.
- **Input B:** +5 V goes through push button S2, then a 1 kΩ resistor, into the **base of Q2**.
- **Output path:** +5 V → 220 Ω resistor → LED (long leg toward +5 V). The LED's short leg connects to **both collectors**. These are the green and yellow wires in the Tinkercad build.
- **Both emitters** go straight to **GND**. These are the short black wires to the − rail.
- Join the top and bottom power rails of the breadboard so both halves get +5 V and GND.

**How it works**

Think of each transistor as a switch controlled by its button. This time the two switches sit side by side, so the LED current has **two separate paths** to GND. Either path is enough.

- **Neither button pressed (A = 0, B = 0):** both transistors are OFF, so no path exists. **LED off (0).**
- **Only S1 pressed (A = 1, B = 0):** Q1 is ON, so current flows through Q1 to GND. **LED on (1).**
- **Only S2 pressed (A = 0, B = 1):** Q2 is ON, so current flows through Q2 to GND. **LED on (1).**
- **Both pressed (A = 1, B = 1):** both transistors are ON and both paths are open. **LED on (1).**

The LED lights when A **OR** B (or both) is 1. That's an OR gate.

**Compare with AND and NOR**

- **AND vs OR:** in the AND gate the transistors are in **series**, so both must be on. In the OR gate they are in **parallel**, so either one is enough.
- **OR vs NOR:** this is the same parallel circuit as the NOR gate. In the NOR gate we read the voltage at the shared collector, which goes **low** when either transistor is on. Here the LED is in the current path, so it turns **on** when either transistor is on. That gives the OR result.

**Tips for the real breadboard**

- Check each transistor's pins before you push it in. For the BC547, with the flat face toward you, the order is **C, B, E** left to right.
- If the LED glows faintly or flickers with no button pressed, the base is "floating." Add a **10 kΩ resistor from each base to GND** to hold it firmly at 0 when its button is released.
- The LED's long leg (anode) goes toward the 220 Ω resistor and +5 V.

## Step 19: NOT Gate (Inverter) {#step-19}
@img images/diagrams/gates/gates-0-not-gate-build-schematic.svg | NOT gate schematic
@img images/tinkercad-gates/not-gate.png | NOT gate in Tinkercad

A NOT gate has one input and one output. **The output is always the opposite of the input:** a 0 in gives a 1 out, and a 1 in gives a 0 out. It needs only **one transistor**, which makes it the simplest logic gate.

@tinkercad https://www.tinkercad.com/things/eTXunZwxFsw-invert-circuit-not | NOT gate

**Parts**

- 1 × NPN transistor, BC547 (Q1)
- 1 × 4-pin push button (S1 = input A)
- 1 × 10 kΩ resistor (brown-black-orange) as the base resistor
- 1 × 220 Ω resistor (red-red-brown) as the pull-up resistor
- 1 × LED
- Jumper wires and a 5 V supply

Any general-purpose NPN transistor works (BC548, BC337, 2N3904, 2N2222, S8050, C1815). Just check its pinout first.

**How it's connected**

- **Input:** +5 V goes through push button S1, then the 10 kΩ resistor, into the **base** of Q1.
- **Pull-up:** +5 V goes through the 220 Ω resistor to the **collector** of Q1. This point is the **output (OUT)**.
- **Output LED:** the yellow wire takes OUT to the LED's long leg (anode). The LED's short leg goes to **GND**.
- The **emitter** of Q1 goes straight to **GND** (the short black wire).

**How it works**

The current from the 220 Ω resistor has two possible paths to GND: **through the LED**, or **through the transistor**. The transistor decides which one it takes.

- **Button released (A = 0):** No base current flows, so Q1 is **OFF**, like an open switch.
- The only path is through the LED. OUT sits high, so **the LED is ON (1)**.
- **Button pressed (A = 1):** Base current flows and Q1 turns **ON**, like a closed switch.
- The transistor connects OUT to GND, pulling it down to about 0.1 V.
- That's far below the LED's 2 V turn-on voltage, so the current takes the easy path through Q1. **The LED is OFF (0).**

Input 0 gives output 1, and input 1 gives output 0. That's a NOT gate.

**Two jobs for one resistor**

The 220 Ω resistor does two things here:

- **When Q1 is off:** it's the LED's current limiter, about (5 V − 2 V) ÷ 220 Ω ≈ 14 mA.
- **When Q1 is on:** it limits the current through the transistor to about 5 V ÷ 220 Ω ≈ 23 mA. That's well within the BC547's 100 mA limit.

**Compare with the transistor switch**

- In the **switch** step, the LED is in series with the transistor, so the LED is **ON when the button is pressed**.
- Here the LED is **beside** the transistor (in parallel), and the transistor "steals" its current. So the LED is **OFF when the button is pressed**.

Same parts, different position, opposite result. Every gate in this series is built from this idea.

**Tips for the real breadboard**

- For the BC547, with the flat face toward you, the pins are **C, B, E** from left to right.
- If the LED behaves strangely with the button released, add a **1 kΩ pull-down resistor** from the button's output to GND (see the pull-down step).
