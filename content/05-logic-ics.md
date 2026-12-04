## Step 30: Clock Part 4B: Clock Logic {#step-30}
@img images/part4a-clock-logic.png | Part 4A in Tinkercad: three 555s and three logic chips
@img images/diagrams/clock/clock-11-clock-logic-ic-wiring.svg | Clock logic wiring with the 74LS04, 74LS08 and 74LS32

We now have three clean signals: **AUTO** from the astable 555, **MANUAL** from the monostable 555, and **SELECT** from the bistable 555. The last job is to combine them into **one clock line (CLK)** for the whole computer. This is done with three small logic chips, which contain the same NOT, AND and OR gates we built from transistors at the start of this series.

@tinkercad https://www.tinkercad.com/things/6YHy5r96IyL-clock-logic-8-bit-computer-clock-part-4a | Part 4A: Clock logic

**The three chips**

All three are 14-pin chips. On every one, **pin 14 = +5 V** and **pin 7 = GND**. Pin 1 is next to the notch, and the pins are numbered anticlockwise.

- **74LS04:** six NOT gates (inverters). Each gate has 1 input and 1 output. The pairs are 1→2, 3→4, 5→6, 9→8, 11→10, 13→12.
- **74LS08:** four AND gates. Each gate has 2 inputs and 1 output. The groups are 1, 2→3; 4, 5→6; 9, 10→8; 12, 13→11.
- **74LS32:** four OR gates, with exactly the same pin layout as the 74LS08.

@chips

**The logic we want**

- **SELECT = 0:** use the automatic clock.
- **SELECT = 1:** use the manual step button.
- **HLT = 1:** stop the clock completely.

As one equation:

@math CLK = ((AUTO · <span class="ov">SELECT</span>) + (MANUAL · SELECT)) · <span class="ov">HLT</span>

Here "·" means AND, "+" means OR, and "NOT" (a bar on top) flips the signal.

**Wiring it, step by step (see the blue pin numbers in the diagram)**

1. **Invert SELECT:** SELECT → 74LS04 **pin 1**. **Pin 2** now carries NOT SELECT.
2. **Gate the automatic clock:** AUTO → 74LS08 **pin 1**, and NOT SELECT (74LS04 pin 2) → 74LS08 **pin 2**. **Pin 3** = AUTO only when SELECT = 0.
3. **Gate the manual clock:** SELECT → 74LS08 **pin 4**, and MANUAL → 74LS08 **pin 5**. **Pin 6** = MANUAL only when SELECT = 1.
4. **Combine them:** 74LS08 pin 3 → 74LS32 **pin 1**, and 74LS08 pin 6 → 74LS32 **pin 2**. **Pin 3** = whichever clock is selected.
5. **Invert HLT:** HLT → 74LS04 **pin 3**. **Pin 4** = NOT HLT.
6. **Add the halt:** 74LS32 pin 3 → 74LS08 **pin 9**, and NOT HLT (74LS04 pin 4) → 74LS08 **pin 10**. **Pin 8** = **CLK**, the final clock.
7. **Make the inverted clock:** CLK (74LS08 pin 8) → 74LS04 **pin 5**. **Pin 6** = **CLK̄**, for the control logic.

**Checking every case**

- **SELECT = 0, HLT = 0:** pin 3 of the 74LS08 copies AUTO, pin 6 stays 0, and the OR passes AUTO. The final AND passes it too. **CLK = AUTO**, so the computer runs by itself.
- **SELECT = 1, HLT = 0:** pin 3 stays 0, pin 6 copies MANUAL, and the OR passes MANUAL. **CLK = MANUAL**, so each button press moves the computer one step.
- **HLT = 1, any SELECT:** NOT HLT = 0, so the final AND gate always outputs 0. **CLK stops.** The computer freezes and keeps its answer on the LEDs.

**Testing it before the computer exists**

Until the CPU is built, tie **HLT to GND** (HLT = 0) so the clock can run. Put an LED (with 220 Ω) on CLK and another on CLK̄. The two LEDs should always blink in turns: one on, one off.

**Tips for the real breadboard**

- **Don't leave unused gate inputs floating.** A floating TTL input behaves like a 1 and can make unused gates oscillate, adding noise. Tie unused inputs to GND.
- Put a **0.1 µF decoupling capacitor** across pins 14 and 7 of each chip, as close as you can.
- In the Tinkercad title and in Ben Eater's video, the chips may use different gates inside the same chip, for example the AND on pins 12/13 instead of 9/10. Either works, as long as each signal goes to the matching input and output of **one** gate.

## Step 31: Clock Selector and Halt Logic {#step-31}
@img images/part4a-clock-logic-halt.png | Part 4A with a HLT switch and CLK LED
@img images/diagrams/clock/clock-9-clock-logic-chip-pins.svg | Clock logic chip pins
@img images/diagrams/clock-logic-nand.svg | The clock logic built from seven NAND gates
@img images/diagrams/clock/clock-13-nand-version-ic-wiring.svg | NAND-only version, wired with two 74LS00 chips
@img images/diagrams/clock/clock-14-nand-version-transistors.svg | NAND-only version, built from transistors
@img images/diagrams/clock/clock-15-and-or-version-transistors.svg | AND/OR version, built from transistors

We now have three clean signals: **AUTO** from the astable 555, **MANUAL** from the monostable 555, and **SELECT** from the bistable 555. The last job is to combine them into **one clock line (CLK)** for the whole computer, using the NOT, AND and OR gates we built from transistors at the start of this series.

@tinkercad https://www.tinkercad.com/things/6YHy5r96IyL-clock-logic-8-bit-computer-clock-part-4a | Part 4A: Clock logic

**The logic we want**

- **SELECT = 1:** use the automatic clock.
- **SELECT = 0:** use the manual step button.
- **HLT = 1:** stop the clock completely.

As one equation:

@math CLK = ((AUTO · SELECT) + (MANUAL · <span class="ov">SELECT</span>)) · <span class="ov">HLT</span>

Here "·" means AND, "+" means OR, and "NOT" (a bar on top) flips the signal.

**The three chips**

All three chips have **pin 14 = +5 V** and **pin 7 = GND**.

- **74LS04:** six NOT gates. The pairs are 1→2, 3→4, 5→6, 9→8, 11→10, 13→12.
- **74LS08:** four AND gates. The groups are 1, 2→3; 4, 5→6; 9, 10→8; 12, 13→11.
- **74LS32:** four OR gates, with the same pin layout as the 74LS08.

**Wiring it, step by step (see the blue pin numbers in the chip-pins diagram)**

1. **Gate the automatic clock:** AUTO → 74LS08 **pin 1**, and SELECT → 74LS08 **pin 2**. **Pin 3** = AUTO only when SELECT = 1.
2. **Invert SELECT:** SELECT → 74LS04 **pin 1**. **Pin 2** = NOT SELECT.
3. **Gate the manual clock:** NOT SELECT (74LS04 pin 2) → 74LS08 **pin 4**, and MANUAL → 74LS08 **pin 5**. **Pin 6** = MANUAL only when SELECT = 0.
4. **Combine them:** 74LS08 pin 3 → 74LS32 **pin 1**, and 74LS08 pin 6 → 74LS32 **pin 2**. **Pin 3** = the selected clock.
5. **Invert HLT:** HLT → 74LS04 **pin 3**. **Pin 4** = NOT HLT.
6. **Add the halt:** 74LS32 pin 3 → 74LS08 **pin 9**, and NOT HLT → 74LS08 **pin 10**. **Pin 8 = CLK.**
7. **Make the inverted clock:** CLK → 74LS04 **pin 5**. **Pin 6 = CLK̄**, for the control logic.

**Checking every case**

- **SELECT = 1, HLT = 0:** the top AND copies AUTO, and the bottom AND is blocked by NOT SELECT = 0. **CLK = AUTO**, so the computer runs by itself.
- **SELECT = 0, HLT = 0:** the top AND is blocked, and the bottom AND copies MANUAL. **CLK = MANUAL**, so one press = one step.
- **HLT = 1, any SELECT:** NOT HLT = 0, so the final AND always outputs 0. **The clock stops** and the computer freezes with its answer showing.

@table SELECT|HLT|CLK follows
1|0|AUTO (automatic)
0|0|MANUAL (step button)
x|1|Nothing: halted, CLK = 0
@end

**Testing it now**

Until the CPU exists, tie **HLT to GND**. Put an LED (with 220 Ω) on CLK and another on CLK̄. They should always blink in turns: one on, one off.

**Bonus: the same circuit with only NAND gates**

The 74LS04, 74LS08 and 74LS32 are three different chips. The whole circuit can also be built from **one type of gate**, the **NAND**, using two **74LS00** chips (four NANDs each). See the NAND-only diagrams above.

Three tricks make it work:

- **A NAND with both inputs joined is a NOT gate.** This is used for NOT SELECT (②), NOT HLT (⑤) and the final inverter (⑦).
- **A NAND followed by a NOT is an AND gate.** Gates ⑥ + ⑦ together add the HLT.
- **De Morgan's law:** NAND( NAND(a, b), NAND(c, d) ) = (a · b) + (c · d). So gate ④ turns the two NAND outputs (① and ③) into the **OR** we need, without an OR chip.

That's **7 NAND gates** in total, which fit in two 74LS00 chips. This is the same idea from the "From Switch to Logic Gate" step: **NAND is a universal gate**, and every other gate can be built from it.

**Tips for the real breadboard**

- Tie any **unused gate inputs to GND**. A floating TTL input acts like a 1 and adds noise.
- Put a **0.1 µF decoupling capacitor** across pins 14 and 7 of each chip.
- It doesn't matter which gate inside a chip you use (for example pins 12/13 instead of 9/10), as long as each signal goes to the matching inputs and output of **one** gate.

@more docs/clock/04-clock-logic.md | Full write-up: gate-by-gate wiring, timing and the transistor versions

## Step 32: What Is an IC? (Integrated Circuits From A to Z) {#step-32}
@img images/instructable/ic-chips.jpg | DIP integrated circuits (image from the web)
@img images/diagrams/ics/ic-1-anatomy-pins-part-number.svg | Anatomy of an IC: pins and part number

**What it is**

An **integrated circuit (IC)**, or "chip," is a complete circuit built on a tiny piece of **silicon**. It contains transistors, resistors and diodes, all made together in one piece. The silicon "die" sits inside a plastic or ceramic package. Thin gold wires connect it to the metal legs (pins) you push into the breadboard.

Earlier in this series we built a NOT gate from one BC547 and a resistor, and an AND gate from two transistors. A **74LS08** contains **four** AND gates like that, made microscopically small, in a package smaller than a fingernail. **An IC is the circuits we've been building, shrunk onto silicon.**

**Why use ICs?**

- **Smaller:** one chip replaces dozens of transistors and resistors.
- **More reliable:** no hand-made connections inside to come loose.
- **Faster:** tiny distances mean tiny delays, just nanoseconds.
- **Cheaper:** millions are made at once.

**How many gates? The integration scales**

- **SSI (small-scale integration):** a few gates. The 74xx logic chips we use are SSI.
- **MSI (medium-scale):** tens of gates, for example counters, adders and multiplexers.
- **LSI (large-scale):** hundreds to thousands, for example early microprocessors and memory.
- **VLSI (very large-scale):** millions to billions. Your phone's processor is VLSI.

**Types of IC**

- **Digital logic:** gates, flip-flops, counters (74LS00, 74LS08, 74LS173…).
- **Analog / linear:** amplifiers (op-amps such as the LM358), voltage regulators (7805).
- **Mixed-signal:** analog and digital together. The **555 timer** is one: comparators (analog) feed a flip-flop (digital).
- **Memory:** RAM and EEPROM, for example the 28C16 used for the computer's control logic.
- **Microcontrollers:** a whole small computer on one chip, like the Arduino's ATmega328.

**The 74xx logic families**

The "74" series started in the 1960s and is still made today. The letters in the middle tell you the **family**, meaning how the gates are built inside:

- **74 (plain TTL):** the original. Built from bipolar transistors (like our BC547s). Uses more power.
- **74LS (Low-power Schottky TTL):** what Ben Eater uses. Lower power, reasonably fast.
- **74HC (High-speed CMOS):** built from MOSFETs. Uses very little power. Its inputs need higher voltages to count as 1.
- **74HCT:** CMOS chips whose **inputs accept TTL levels**. A safe choice when mixing LS and HC chips.

The **number after the letters** is the function, and it's the same in every family:

@table Number|Function
00|four NAND gates
04|six NOT gates
08|four AND gates
32|four OR gates
86|four XOR gates
@end

So a 74LS08 and a 74HC08 do the same job, with different electrical details.

**Packages**

- **DIP** (dual in-line package): two rows of legs 2.54 mm (0.1 inch) apart. **It fits a breadboard.** Marked with N or P at the end of the part number.
- **SOIC / SMD:** tiny surface-mount versions, marked with D. These need soldering onto a circuit board, or an adapter board for a breadboard.

## Step 33: How to Find the Pins and Read the Part Number {#step-33}
@img images/diagrams/ics/ic-1-anatomy-pins-part-number.svg | Finding pin 1 and reading the part number

**Finding pin 1**

- Look for the **notch** (a half-circle cut at one end) or a small **dot** printed or dimpled near one corner.
- Hold the chip **legs down**, with the notch pointing **up** (or to the left).
- **Pin 1** is the first pin to the **left of the notch**, or the one next to the dot.
- Count **anticlockwise** (down the left side, then up the right side). On a 14-pin chip:
  - pins 1–7 run down the left
  - pins 8–14 run up the right
  - **pin 14** sits opposite pin 1.

@pinout

**Power pins**

On most 14-pin 74xx logic chips, **pin 14 = VCC (+5 V)** and **pin 7 = GND**. On 16-pin chips it's usually **pin 16 = VCC** and **pin 8 = GND**.

**Never assume this, though.** Some chips are different:

- The **555 timer**: pin 8 = VCC, pin 1 = GND.
- The **7490** counter: pin 5 = VCC, pin 10 = GND.

Always check the datasheet. Swapping VCC and GND can destroy a chip in seconds.

**Reading the part number (example: SN74LS08N)**

@partno

- **SN:** maker prefix. SN = Texas Instruments, DM = National Semiconductor, HD = Hitachi, MC = Motorola. The chips in Ben Eater's video are marked "HD74LS…".
- **74:** temperature range. 74 = commercial (0 to 70 °C), 54 = military (−55 to 125 °C).
- **LS:** logic family (Low-power Schottky).
- **08:** the function (four 2-input AND gates).
- **N:** the package (plastic DIP).
- **Other numbers** printed on the chip, like "8836," are usually a **date code** (1988, week 36) or a batch number. Ignore them when looking up the part.

**How to find the pinout**

1. Read the part number on the chip. Drop the maker prefix and date code if you need to, for example "74LS08."
2. Search **"74LS08 datasheet"**. Good sources:
   - the manufacturer's website (ti.com, onsemi.com, nexperia.com)
   - parts sellers like **DigiKey** and **SnapEDA**, which link official datasheets
3. Find the **connection diagram** (or "pinout" or "terminal assignments") for **your package** (N/DIP, not D/SOIC).
4. Match the diagram's notch to your chip's notch, and count pins anticlockwise.

**Handling tips**

- New DIP chips have legs splayed slightly outward. Gently press each row against the table to straighten them before inserting.
- Always place a chip **across the centre gap** of the breadboard, so the two rows of pins aren't shorted together.
- Pull chips out by lifting both ends evenly with a flat screwdriver or a chip puller, to avoid bending legs.
- CMOS chips (74HC, 4000 series) can be damaged by static electricity. Touch something grounded first, and avoid carpet.

## Step 34: Biasing: Giving Every Part the Right Voltage {#step-34}
@img images/diagrams/ics/ic-2-logic-levels-and-biasing.svg | Logic levels and biasing

**What is biasing?**

**Biasing** means applying the right **steady DC voltages and currents** to a part so that it operates the way you want, before any signal arrives. Without the correct bias, a transistor or chip is in an unknown state, and its behaviour can't be predicted.

There are three kinds of biasing in this project:

**1. Transistor biasing (setting the operating point)**

A BJT has three operating regions, which we met in the transistor switch step:

- **Cut-off:** V<sub>BE</sub> is below about 0.7 V, so no base current flows and the transistor is **fully OFF**.
- **Active:** I<sub>C</sub> = β × I<sub>B</sub>. The transistor **amplifies**. Small changes at the base cause big changes at the collector.
- **Saturation:** the base gets plenty of current, so the transistor is **fully ON**, with V<sub>CE</sub> ≈ 0.1–0.2 V.

@img images/diagrams/basics/theory-3-transistor-output-load-line.png | The three regions on the transistor's output curves

The **base resistor** is our biasing component. It sets the base current, which decides the region:

- **For logic (switches),** we bias the transistor so it's always either in **cut-off** or in **saturation**, and never in between. That's why we use 1 kΩ: it supplies about 4.3 mA of base current, far more than the 0.13 mA needed. The transistor is driven hard into saturation.
- **For amplifiers** (radios, audio), the bias is chosen to sit in the **middle of the active region**, so the signal can swing up and down without clipping. That's a different design, and we don't need it here.
- The **pull-down resistor** from the base to GND is also biasing. It holds the transistor firmly in **cut-off** when the input is released.

**2. Power biasing (VCC and GND)**

Every transistor inside an IC needs power. The **VCC and GND pins** provide the bias for the whole chip. Without them, the chip does nothing.

- **Never power a chip through its inputs.** If a signal reaches an input while VCC is off, current can flow through the chip's internal protection diodes and partly power it. This gives strange behaviour and can damage it.
- **Decoupling capacitor (0.1 µF):** when gates switch, they draw sudden spikes of current. The capacitor across VCC and GND, placed close to the chip, supplies those spikes locally. This keeps the supply voltage steady for that chip and its neighbours.
- **A larger capacitor** (10–100 µF) where power enters the breadboard smooths out slower dips.

**3. Input biasing (pull-ups and pull-downs)**

An input that isn't connected to anything is **floating**, as we saw in the pull-down step.

- A floating **TTL (74LS)** input usually behaves like a **1**, but it picks up noise and can't be trusted.
- A floating **CMOS (74HC)** input can be **anything**. It may sit halfway, make the gate oscillate, and draw extra current that heats the chip.

The fix:

- **Push buttons and switches:** always add a pull-up or pull-down resistor, so the input has a defined value when the button is released.
- **Unused gate inputs:** tie them **to GND** (or to VCC) directly. Never leave them floating. Unused **outputs** can be left unconnected.
- The 555's **CTRL pin** gets a 0.01 µF capacitor to GND. This holds its internal reference voltage steady against noise, which is another kind of input biasing.

**What counts as 0 and 1? Logic levels**

A digital input doesn't measure exact voltages. It checks which **zone** the voltage is in:

- **74LS (TTL) input:** 0 = anything below **0.8 V**
  - 1 = anything above **2.0 V**
  - In between is **forbidden**.
- **74LS output (guaranteed):** a 0 is below **0.5 V**, and a 1 is above **2.7 V**.
- **74HC (CMOS) input at 5 V:** 0 = below **1.5 V**, 1 = above **3.5 V**.
- **74HC output:** close to the rails, with a 0 near **0.1 V** and a 1 near **4.4 V** or higher.

@levels

The gap between what an output guarantees and what an input needs is the **noise margin**: the safety space for noise. For LS driving LS:

- HIGH margin: 2.7 − 2.0 = **0.7 V**
- LOW margin: 0.8 − 0.5 = **0.3 V**

**A real-world trap:** an LS output's 1 can be as low as 2.7 V, but an HC input needs 3.5 V to see a 1. So **74LS driving 74HC may fail**. Use **74HCT** chips, which accept TTL levels, or stick to one family.

## Step 35: How to Read a Datasheet {#step-35}

A datasheet is the manufacturer's official instruction manual for a part. They look scary, but they almost always have the same sections in the same order. Here's what each one means, using the **74LS08** as the example.

**1. Title and description**

The part name and a one-line summary, for example *"Quadruple 2-input positive-AND gates."* "Quadruple" means four gates in one chip.

**2. Features**

A quick list of highlights, such as the package options and typical speed and power.

**3. Connection diagram (pinout)**

A drawing of the chip seen **from above**, with every pin numbered and named. **This is the most important page for building.**

- Check you're looking at the right package (N/DIP).
- Common pin names:
  - **1A, 1B → 1Y** means gate 1 has inputs A and B, and output Y.
  - **VCC** = power, **GND** = ground.
  - **NC** = no connection.

**4. Function table (truth table)**

It shows how the outputs respond to the inputs, using these letters:

- **H** = HIGH (1)
- **L** = LOW (0)
- **X** = "don't care" (either value)
- **Z** = high impedance, meaning the output is disconnected. You'll see this on bus chips like the 74LS245.
- **↑** = rising edge, on clocked chips like flip-flops and registers.

**5. Logic diagram**

The gate symbols drawn inside the chip outline. Handy for checking which pins belong to which gate.

**6. Absolute maximum ratings: "never exceed"**

These are the limits that **damage** the chip. They are **not** normal operating values. For the 74LS08, for example: supply voltage 7 V maximum, input voltage 7 V maximum, and a storage temperature range. If you go past these, the chip may be destroyed. Stay well below them.

**7. Recommended operating conditions: "design within these"**

The range in which the chip is **guaranteed to work correctly**:

- **VCC:** 4.75–5.25 V for 74LS, so a 5 V supply ±5%. A phone charger at 5.1 V is fine.
- **I<sub>OH</sub> / I<sub>OL</sub>:** the maximum current an output can source (HIGH) or sink (LOW).
- **Operating temperature:** 0–70 °C.

**8. Electrical characteristics: the logic levels and currents**

Usually a table with **min / typ / max** columns and **test conditions**:

- **V<sub>IH</sub> / V<sub>IL</sub>:** input HIGH and LOW thresholds, the 2.0 V and 0.8 V from the previous step.
- **V<sub>OH</sub> / V<sub>OL</sub>:** guaranteed output levels, 2.7 V and 0.5 V for LS.
- **I<sub>IH</sub> / I<sub>IL</sub>:** how much current an input draws. A **negative** number means current flows **out** of the pin. This is a standard datasheet sign convention, not a mistake.
- **I<sub>CC</sub>:** how much current the whole chip draws from VCC. That's useful for working out your total power supply needs.

How to read min / typ / max:

- **"Typ" (typical)** is what most chips do.
- **Design for "min" and "max"** (the worst case). Those are guaranteed. "Typ" is not.

**9. Switching characteristics: speed**

- **t<sub>PLH</sub>:** propagation delay when the output goes LOW → HIGH.
- **t<sub>PHL</sub>:** propagation delay when the output goes HIGH → LOW.
- For the 74LS08, these are roughly **10 ns typical, 20 ns maximum**.
- **Add up the delays** along the slowest path in your circuit to find how fast your clock can safely run. This is the "critical path" from the clock step.

**10. Package / mechanical information**

The exact dimensions of each package. You only need this when designing a printed circuit board.

**Datasheet reading checklist (for building on a breadboard)**

- [ ] Find the **pinout** for your package. Mark VCC and GND first.
- [ ] Read the **function table** to understand what each pin does.
- [ ] Check the **recommended operating conditions**. Is your supply voltage in range?
- [ ] Check **V<sub>IH</sub> / V<sub>IL</sub>** against whatever drives the inputs. Will the levels be understood?
- [ ] Check **output currents**. Can the output drive what you're connecting, such as an LED with 220 Ω or other gate inputs?
- [ ] For clocks and fast signals, check the **propagation delays**.
- [ ] Look for **notes** about unused inputs, decoupling and special pins.

**Example: can a 74LS08 output light an LED directly?**

- An LS output can **sink** (pull to GND) about **8 mA** at LOW, but can only **source** (push from VCC) about **0.4 mA** at HIGH.
- So connect the LED and resistor from **+5 V to the output**. The LED then lights when the output is **LOW**.
- Or use a larger resistor and accept a dim LED.

Ben Eater's modules often drive LEDs straight from LS outputs to GND with a resistor. It works, but it pushes the outputs beyond their rated HIGH current, so the LEDs are dim. Now you know why!

@file https://content.instructables.com/FYE/U3PQ/MX82PN9P/FYEU3PQMX82PN9P.pdf | sn7400.pdf
@file https://content.instructables.com/FI1/1I8F/MX82PN14/FI11I8FMX82PN14.pdf | sn7402.pdf
@file https://content.instructables.com/F4M/DSRC/MX82PNE1/F4MDSRCMX82PNE1.pdf | sn74hc86.pdf
@file https://content.instructables.com/FKO/P0KK/MX82PMWV/FKOP0KKMX82PMWV.pdf | sn74ls08.pdf
@file https://content.instructables.com/F3C/IH0A/MX82PN5E/F3CIH0AMX82PN5E.pdf | sn74ls32.pdf
