# Integrated circuits, biasing and datasheets

Steps 32 to 35 of the
[Instructable](https://www.instructables.com/Build-an-8-Bit-Computer-From-Transistors-Introduct/).

![Reading an IC: pin 1, part number, what's inside](../../images/diagrams/ics/ic-1-anatomy-pins-part-number.svg)

## What is an IC?

An **integrated circuit** is a complete circuit (transistors, resistors,
diodes) built on one piece of silicon. The die sits inside a plastic package,
with thin gold wires to the metal legs. A **74LS08** holds four AND gates
like the two-transistor ones built earlier in this project, just microscopic.

- **Why use them:** smaller, more reliable, faster and cheaper than discrete
  transistors.
- **Scales:** SSI (a few gates, the 74xx chips), MSI (tens: counters,
  adders), LSI and VLSI (thousands to billions: CPUs).
- **Types:** digital logic (74xx), analog (op-amps, 7805 regulator),
  mixed-signal (the 555), memory (28C16 EEPROM), microcontrollers.

### 74xx families

| Family | Built from | Notes |
|--------|-----------|-------|
| 74 (TTL) | Bipolar transistors | The original, power-hungry |
| **74LS** | Low-power Schottky TTL | Used in Ben Eater's computer |
| **74HC** | CMOS | Very low power; inputs need higher voltages for a 1. Used in the Tinkercad clock |
| 74HCT | CMOS with TTL-level inputs | Safe for mixing LS and HC |

The number after the letters is the function, the same in every family:
00 NAND, 04 NOT, 08 AND, 32 OR, 86 XOR. **74LS08 and 74HC08 have the same
pinout.**

## Finding the pins and reading the part number

1. Find the **notch** or **dot**: that end is pin 1.
2. Hold the chip legs-down with the notch up. Pin 1 is top-left.
3. Count **anticlockwise**: down the left side, then up the right.
4. Most 14-pin logic: **pin 14 = +5 V, pin 7 = GND**. But the 555 uses
   8 = VCC, 1 = GND, and the 7490 uses 5 and 10. Always check.

Part number **SN 74 LS 08 N** = maker (TI) · temperature range (0–70 °C) ·
family · function (4 × AND) · package (plastic DIP). Other numbers such as
"8836" are usually a date code. Search "74LS08 datasheet" on the maker's
site, DigiKey or SnapEDA, and use the pinout for your package (N = DIP).

Handling: straighten new DIP legs against the table, always straddle the
breadboard's centre gap, lift chips out evenly, and touch ground before
handling CMOS (static).

## Biasing

**Biasing** means giving a part the right steady DC voltages and currents so
it works the way you intend, before any signal arrives.

![Logic levels and the three kinds of biasing](../../images/diagrams/ics/ic-2-logic-levels-and-biasing.svg)

1. **Transistor bias.** The base resistor sets the base current. For logic,
   we bias the transistor fully **off** (cut-off) or fully **on**
   (saturation), never in between: 1 kΩ gives ≈ 4.3 mA, far more than the
   ≈ 0.13 mA needed. Amplifiers are biased in the middle of the active
   region instead.
2. **Power bias.** VCC and GND power every transistor inside a chip. Add
   0.1 µF across them, close to each chip, and 10–100 µF where power enters
   the board. Never let a signal power a chip through its inputs.
3. **Input bias.** Pull-ups and pull-downs hold inputs at a known 0 or 1.
   Tie **unused inputs** to GND. A floating TTL input acts roughly like a
   noisy 1; a floating CMOS input can be anything and can oscillate.

### Logic levels at 5 V

| | Input 0 | Input 1 | Output 0 | Output 1 |
|---|---|---|---|---|
| 74LS | < 0.8 V | > 2.0 V | < 0.5 V | > 2.7 V |
| 74HC | < 1.5 V | > 3.5 V | ≈ 0.1 V | > 4.4 V |

The gap is the **noise margin**. For LS driving LS: 2.7 − 2.0 = 0.7 V (HIGH)
and 0.8 − 0.5 = 0.3 V (LOW). An LS output's 1 can be only 2.7 V, but an HC
input needs 3.5 V, so use **74HCT** when an LS chip drives a CMOS chip.

## How to read a datasheet

Datasheets nearly always have the same sections in the same order:

1. **Title and description:** for example "quadruple 2-input positive-AND gates".
2. **Features:** packages, typical speed and power.
3. **Connection diagram (pinout):** top view. Mark VCC and GND first.
4. **Function table:** H = high, L = low, X = don't care, Z = disconnected, ↑ = rising edge.
5. **Logic diagram:** which pins belong to which gate.
6. **Absolute maximum ratings:** limits that **damage** the chip (74LS: 7 V supply). Not operating values.
7. **Recommended operating conditions:** where it's guaranteed to work (74LS: 4.75–5.25 V, 0–70 °C).
8. **Electrical characteristics:** V_IH, V_IL, V_OH, V_OL, input currents (negative = flowing out of the pin), supply current. Design for min/max, not "typ".
9. **Switching characteristics:** propagation delays t_PLH and t_PHL (74LS08: about 10 ns typical, 20 ns max). Add them along the slowest path to find your fastest safe clock.
10. **Package information:** dimensions, for PCB design.

**Can a 74LS output drive an LED?** It can sink about 8 mA when LOW but only
source about 0.4 mA when HIGH. So the LED lights best wired from +5 V to the
output, lighting when the output is LOW.

These are standard 74LS/74HC figures; they vary slightly between makers, so
check the exact datasheet you use.
