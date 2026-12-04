## How every module is built {#c-path}

From here the series follows my build order: **latches first, then the 4-bit adder with ICs, then the same 4-bit adder from transistors**, and so on up to the processor. Every module is built twice, first with chips and then from transistors. The theory for each module comes from the Computer Architecture lectures by Dr. Erunika Dayaratna (based on DOC 112, Imperial College London).

The lecture notes are not public, so everything here is explained in my own words and my own diagrams.

**Every module follows the same five steps:**

1. **Understand it.** Read "In simple words". If you want the engineering detail, open "Go deeper".
2. **Play with it.** Use the simulator and look at all three tabs: the logic diagram, the IC wiring and the transistor circuit.
3. **Build it with chips.** Follow the IC tab pin by pin. Pin 14 (or 16) goes to +5 V and pin 7 (or 8) to 0 V, except where the tab says otherwise. Tie every unused input to 0 V.
4. **Test it.** Put an LED with a 220 Ω resistor on every output. Then step through the truth table and check that each row matches the simulator.
5. **Build it from transistors.** Each box in the Transistor tab is one gate, wired like Steps 15–19. Join the boxes by their signal names.

**Where each module's theory comes from:**

@table Module on this site|Lecture topic|Chips|Transistors
Transistor gates (Steps 15–19, Lab)|Physical Realization of Logic Gates|–|1–2 per gate
Every gate from NAND|Recap of Combinational Circuits|74LS00|2 per NAND
Truth table → fewest gates|Canonical Forms and Karnaugh Maps|74LS00, 74LS04|depends on the function
Delay, glitches, latches, flip-flops|Time-Dependent Behaviour of Digital Circuits and Feedback|74LS02, 74LS00, 74LS75, 74LS74, 74LS76|4 per SR latch, 18 per D flip-flop
4-bit adder, MUX, decoder, comparator, ALU|Arithmetic, Multiplexers, Decoders and Comparators for the ALU|74LS283, 74LS157/153, 74LS139, 74LS85, 74LS151|18 per full-adder bit
4-bit and 8-bit registers|Registers|74LS173, 74LS194|25 per bit
Data path you control by hand|8-bit Manual Processor|registers + ALU|–
Fetch and execute|8-bit Manual Processor with RAM|74LS189, 74LS161|–
Instruction word and control lines|32-bit Manual Processor with RAM|–|–
@end

## My build order {#roadmap}

@table Order|Module|Built with|Status
1|Transistor switch|BC547, BC557|**Done**
2|Logic gates: NOT, AND, OR, NAND, NOR|Transistors|**Done**
3|Clock: astable, monostable, bistable, halt|3 × 555, 74LS04/08/32|**Done**
4|Latches and flip-flops: SR, D, JK, T|Gates and chips (74LS02, 74LS00, 74LS75, 74LS74, 74LS76), then transistors|Next
5|4-bit adder|74LS283 chip|Planned
6|4-bit adder|Transistors only (72 BC547s)|Planned
7|XOR gate and subtraction (two's complement)|74LS86, then transistors|Planned
8|Multiplexer, decoder, comparator|74LS157, 74LS139, 74LS85, then transistors|Planned
9|8-bit register|74LS173 × 2, 74LS245|Planned
10|8-bit ALU|74LS283 × 2, 74LS86 × 2, 74LS151|Planned
11|Manual processor, then RAM and program counter|74LS189, 74LS161|Planned
12|Output display and control logic|28C16 EEPROMs|Planned
@end

Each new module will be added to the Instructable and to this site, with Tinkercad simulations, photos of the real breadboard and the calculations. The sections below follow this order.

## Recap of combinational circuits: everything from NAND {#c-nand}

A **combinational** circuit has no memory: its output depends only on its inputs right now. All of these circuits can be built from one kind of gate, the NAND.

@lab-nand

**Build it:**

1. Put a 74LS00 across the centre gap of the breadboard. Connect pin 14 to +5 V and pin 7 to 0 V.
2. **NOT:** join pins 1 and 2 and connect them to switch A. Pin 3 is NOT A.
3. **AND:** feed pin 3 into pins 4 and 5. Pin 6 is A AND B (with B on pin 2 instead).
4. **OR:** make NOT A and NOT B with two gates, then NAND them together in the third gate.

## Canonical forms and Karnaugh maps {#c-kmap}

Every truth table can be written straight down as a formula (its **canonical form**). The Karnaugh map then shows how to shrink that formula, so the circuit needs fewer chips.

@lab-kmap

**How to use it on a real problem:**

1. Write the truth table for what you want.
2. Copy it into the simulator.
3. Read the minimal formula.
4. Build each term as a NAND, then NAND all the terms together. This two-level NAND–NAND circuit is the same as AND–OR.

**Example, the majority vote:** the output is 1 when at least two of A, B and C are 1. The canonical form has 4 terms and 12 literals. The map shrinks it to AB + AC + BC, which is 3 terms: one 74LS00 plus one gate of a 74LS10 (3-input NAND).

## Time-dependent behaviour: gates take time {#c-time}

Up to now, outputs changed instantly. Real gates take a few nanoseconds, and that is where both the trouble and the memory come from.

@lab-delay

## Feedback: latches and flip-flops {#c-latches}

Connect a gate's output back to its own input and the circuit can **remember**. Every latch and flip-flop is here, each with three tabs: its logic diagram, the chip wiring and the full transistor circuit.

@lab-latches

**Build order:**

1. **SR latch:** one 74LS02. Wire pin 1 to pin 6 and pin 4 to pin 3. Put switches on R (pin 2) and S (pin 5) and LEDs on Q and Q̄.
2. **Gated SR, then D latch:** one 74LS00, plus a 74LS04 for the D latch.
3. **D flip-flop:** one 74LS74. Tie pins 1 and 4 high. Use the single-step clock from Part 3 on pin 3. Q changes only when you press the button.
4. **JK and T:** a 74LS76 (VCC is pin 5, GND is pin 13). Join J and K for the T flip-flop. Watch the LED blink at half the clock speed.
5. **Transistor versions:** the SR latch is 4 transistors and the D flip-flop is 18. Follow the Transistor tab box by box.

## The 4-bit adder: first with ICs, then from transistors {#c-adders}

After the latches comes arithmetic. Build the adder with a 74LS283 first and see it work. Then build the same adder from transistors to see how it works inside. The three tabs show it both ways.

@lab-half
@lab-adder4

**Build it, chip version (74LS283):**

1. Put the chip on the board. VCC is pin 16 and GND is pin 8.
2. Connect the four A switches to pins 5, 3, 14 and 12 (bit 0 to bit 3).
3. Connect the four B switches to pins 6, 2, 15 and 11.
4. Tie pin 7 (carry in) to 0 V.
5. Put LEDs on the sums at pins 4, 1, 13 and 10, and on the carry out at pin 9.
6. Test: 0101 + 0011 must light 1000.

**Build it, transistor version:** one bit is 9 NAND gates (18 BC547s). Build bit 0 first, test all 8 rows of the full-adder truth table, then copy it three more times. Join each Cout to the next Cin.

## Multiplexers: choosing a source {#c-mux}

@lab-mux

**Build it:** for a 74LS157, tie pin 15 (G̅) to 0 V, put the select switch on pin 1, the inputs on pins 2 and 3, and an LED on pin 4. In the processor, a multiplexer like this chooses whether a register loads from the input switches or from the result.

## Decoders: one line out of many {#c-decoder}

@lab-decoder

**Build it:** for a 74LS139, tie pin 1 to 0 V and put switches on pins 2 and 3. Put LEDs on pins 4–7, each with its resistor going to **+5 V** rather than to ground, because the outputs are active low: the selected LED is the one that lights.

## Comparators {#c-compare}

@lab-comparator

**Build it:** for a 74LS85 (VCC is pin 16, GND is pin 8), tie pin 3 to +5 V and pins 2 and 4 to 0 V. Then wire A and B as shown in the IC tab.

## Registers {#c-registers}

@lab-register

**Build an 8-bit register:**

1. Use two 74LS173s. Join their CLK pins (pin 7) to the clock module.
2. Join their G̅1 pins (pin 9) to a LOAD switch.
3. Tie G̅2 (pin 10), CLR (pin 15), M and N (pins 1 and 2) to 0 V.
4. Put 8 switches on the D inputs and 8 LEDs on the Q outputs.
5. Set the switches, set LOAD to 0, and press the single-step clock. The LEDs copy the switches. With LOAD at 1, they stay put.

In Ben Eater's design, a 74LS245 then connects the register to the shared bus.

## The 4-bit ALU {#c-alu}

All the pieces come together here: adders, XOR for subtraction, logic gates and a multiplexer to choose the result.

@lab-alu

**Build it in stages, testing after each one:**

1. Adder only (74LS283).
2. Add a 74LS86 on the B inputs, with a SUB switch on the XORs and on carry in. Check that 5 − 3 = 2.
3. Add a 74LS08, a 74LS32 and a 74LS86 for AND, OR and XOR.
4. Add one 74LS151 per bit as the selector.

Two 4-bit ALUs, joined carry-out to carry-in, make the 8-bit ALU.

## The 8-bit manual processor {#c-proc8}

Now the registers and the ALU work together. In this lecture there is no program yet: **you** are the control unit, choosing every multiplexer and every clock enable by hand.

@lab-proc

**Build it:**

1. Use two 8-bit registers (A and B), the 8-bit ALU and a third register (RES).
2. Use 74LS157s as the input multiplexers.
3. Use one flip-flop of a 74LS74 for the carry.
4. Give each register's LOAD input its own switch. Those switches are the clock enables, and setting them for each step is the controller's job. Run the program in the simulator, writing down the switch settings for each step.

## Adding RAM: fetch and execute {#c-ram}

Next, the list of steps moves into memory, so the machine runs a program by itself. Three more registers are needed: the program counter (PC), the memory address register (MAR) and the instruction register (IR).

@lab-fetch

**Build it** (Ben Eater's 8-bit computer uses this scheme):

- RAM: two 74LS189 (16 × 4 bits each), with a 74LS173 as the MAR.
- Program counter: a 74LS161 counter.
- Instruction register: two 74LS173s.
- Control logic: a step counter (74LS161 plus a 74LS138 decoder) and EEPROMs (28C16) holding which control lines are on in each step of each instruction.

## The 32-bit manual processor {#c-proc32}

The same machine, made wider: 32-bit registers R0–R6, a 32-bit bus and a 32-bit instruction word. We will not build it on breadboards, but every idea is the same as the 8-bit computer.

@lab-instr32
