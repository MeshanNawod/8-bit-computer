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

@table Module on this site|Lecture|Chips|Transistors
Transistor gates (Steps 15–19, Lab)|Lecture 1, additional material: Physical Realization of Logic Gates|–|1–2 per gate
Every gate from NAND|Lecture 1: Recap of Combinational Circuits|74LS00|2 per NAND
Truth table → fewest gates|Lecture 2: Canonical Forms and Karnaugh Maps|74LS00, 74LS04|depends on the function
Delay, glitches, latches, flip-flops|Lecture 4: Time-Dependent Behaviour and Feedback|74LS02, 74LS00, 74LS75, 74LS74, 74LS76|4 per SR latch, 18 per D flip-flop
Adders, subtraction, multiplication|Lecture 3: Arithmetic for the ALU|74LS283, 74LS86, 74LS08|18 per full-adder bit
Multiplexer, decoder, comparator, registers|Lecture 5: Registers|74LS157/153, 74LS139, 74LS85, 74LS194, 74LS173|about 30 per register bit
ALU, shifter, manual processor|Lectures 6 and 7: 8-bit Manual Processor|74LS151, 74LS283, 74LS173, 74LS157|–
RAM and the fetch cycle|Lecture 8: 8-bit Manual Processor with RAM|74LS189, 74LS161|–
Instructions, register transfers, controller|Lectures 9 and 10: 32-bit Manual Processor with RAM|–|–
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

**Try the lecture's exercises in the simulator:**

- D latch with D = 101010100 and Latch = 111000111 gives Q = 101111100. While Latch is 0, Q keeps the value D had when Latch fell.
- Master–slave D flip-flop with Clock = 00011100 and D = 10110110 gives Q = 00000011.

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

## Subtraction and multiplication {#c-sub}

The same arithmetic lecture (Lecture 3) goes on from adding to subtracting and multiplying.

@lab-sub
@lab-mul2

**Build it:** a full subtractor needs one 74LS86 (2 XORs), one 74LS04, one 74LS08 and one 74LS32, wired as in the logic diagram. In practice, chips subtract the way the lecture's two's-complement circuit does: put XOR gates (74LS86) on the B inputs of the 74LS283 and set carry in to 1, and the adder gives A − B. The 2-bit multiplier is one 74LS08 for the four products plus two half adders (74LS86 + 74LS08).

## Multiplexers: choosing a source {#c-mux}

@lab-mux

**Build it:** for a 74LS157, tie pin 15 (G̅) to 0 V, put the select switch on pin 1, the inputs on pins 2 and 3, and an LED on pin 4. In the processor, a multiplexer like this chooses whether a register loads from the input switches or from the result.

## Decoders: one line out of many {#c-decoder}

@lab-decoder

**Build it:** for a 74LS139, tie pin 1 to 0 V and put switches on pins 2 and 3. Put LEDs on pins 4–7, each with its resistor going to **+5 V** rather than to ground, because the outputs are active low: the selected LED is the one that lights.

## Comparators {#c-compare}

@lab-comparator

**Build it:** for a 74LS85 (VCC is pin 16, GND is pin 8), tie pin 3 to +5 V and pins 2 and 4 to 0 V. Then wire A and B as shown in the IC tab.

## Registers and the shift register {#c-registers}

@lab-register

A register is "the most fundamental building block of a digital computer": an ordered group of flip-flops with one clock connected to all of them (Lecture 5). To move data between registers, a multiplexer picks the **source** and a demultiplexer (decoder) sends the clock pulse to the **destination**: R<sub>destination</sub> ← R<sub>source</sub>.

**Build it:**

1. Use a 74LS194 (VCC is pin 16, GND is pin 8). Tie CLR̅ (pin 1) to +5 V.
2. Put the S1 and S0 switches on pins 10 and 9. Their codes match the lecture: 00 hold, 01 shift right, 10 shift left, 11 load.
3. Put 4 switches on A–D (pins 3–6) and 4 LEDs on QA–QD (pins 15–12).
4. Clock it with the single-step button. Set 11 to load the switches, then 01 to watch the bits move.

For the processor's A, B and IR registers, which only need load and hold, two 74LS173s make 8 bits.

## The ALU and the shifter {#c-alu}

All the arithmetic comes together here. The function table is exactly the one in Lectures 6 and 7.

@lab-alu

**How the lecture builds it:** two 4-bit subtractors (B − A and A − B), one 4-bit adder, and XOR, OR and AND gates all work on A and B at once. One 8-input multiplexer per result bit picks the answer, and one more multiplexer picks the carry out. Two 4-bit ALUs, carry out to carry in, make the 8-bit ALU.

**Build it with chips, testing after each stage:**

1. Make the adder from a 74LS283, then add the XOR gates (74LS86) that turn it into a subtractor.
2. Make the logic functions with a 74LS86, a 74LS32 and a 74LS08.
3. Wire one 74LS151 per result bit, with the data inputs in the lecture's order: 0, B − A, A − B, A plus B, XOR, OR, AND, 1. Add one more 74LS151 for the carry out.
4. Test every row of the table with S2 S1 S0 switches.

The processor also needs a **shifter**. The lecture's eight-function shifter is one 8-input multiplexer per bit, with no clock. Its functions are: 000 unchanged, 001 rotate left, 010 arithmetic left shift, 011 left shift with carry, 100 rotate right, 101 logical right shift, 110 arithmetic right shift and 111 shift right with carry. The next simulator uses it.

## The 8-bit manual processor {#c-proc8}

This is the processor of Lectures 6 and 7. It has registers A, B, RES, the carry bit C and the instruction register IR, plus the ALU, the shifter and three multiplexers. Every byte arrives on the 8-bit **Data In** lines, and a five-state controller loads the registers in order:

1. IR
2. A
3. B and C
4. IR again
5. RES and C

The simulator runs the lecture's worked example, **(A + B)/2**, which takes two execute cycles.

@lab-proc

**The instruction byte (IR):**

@table IR7|IR6 IR5 IR4|IR3|IR2 (S/R)|IR1 (S/C)|IR0 (S/A)
unused|ALU and shifter function|unused|RES ← shifter (0) or ALU (1)|ALU Cin ← 1 (0) or C (1)|A ← fed-back result (0) or Data In (1)
@end

**Build it:**

- **Registers:** A, B, IR and RES are two 74LS173s each, and C is one flip-flop of a 74LS74.
- **Multiplexers:** Sel A and Sel RES are two 74LS157s each, and Sel Cin is one section of a 74LS157.
- **ALU:** the 8-bit ALU from the section above.
- **Shifter:** eight 74LS151s.
- **Controller:** three D flip-flops (two 74LS74s) with the lecture's equations:
  - Next state: D2 = I(Q0 + Q2′Q1), D1 = I·Q2·Q1′, D0 = I(Q1 + Q2′Q0′).
  - Register clocks: ClkA = Q2Q1′Q0′, ClkB = Q2′Q1, ClkC = Q1, ClkIR = Q0, ClkRES = Q2Q1. Each one is NANDed with the system clock, so the registers change half a clock after the state does.

## Adding RAM: the fetch cycle {#c-ram}

Lecture 8 connects memory to the processor. Bits are stored in flip-flops chosen by an address decoder, arranged as rows and columns, and joined by a bidirectional data bus through **tri-state buffers**. Four new registers handle the memory:

- **MAR:** memory address register.
- **MDR:** memory data register.
- **PC:** program counter.
- **IR:** instruction register.

Fetching one instruction takes three register transfers:

1. MAR ← PC
2. MDR ← RAM[MAR], PC ← PC + 1 (two transfers at the same time)
3. IR ← MDR

@lab-fetch

**Problem break from the lecture:** a 32-bit address bus can address 2³² places = 4 GBytes, using 16-to-64K row and column decoders.

**Build it** (as Ben Eater's computer does):

- RAM: two 74LS189s (16 × 4 bits), with a 74LS173 as the MAR.
- Program counter: a 74LS161.
- Bus: 74LS245 tri-state buffers.

## The 32-bit processor with RAM {#c-proc32}

Lectures 9 and 10 make the machine practical, with:

- 32-bit buses;
- seven programmer registers, R0–R6;
- separate memory data-in and data-out buses;
- a **bit mask** that turns the 20-bit address in an instruction into a 32-bit address;
- a controller that runs every instruction as three fetch states (F1–F3) and up to four execute states (E1–E4).

Choose any instruction from the lecture's list and step through it. The simulator shows each register transfer and every control line (C0–C14, S0–S6, F0–F5) the controller must set.

@lab-proc32

**Worked problem from the lecture, exchange R0 and R1:**

1. A ← R0
2. R1 ← A and A ← R1, both at the same time
3. R0 ← A

**How the controller decides when an instruction is finished:** an 8-to-256 decoder turns the opcode into one line per instruction, and a 3-to-8 decoder turns the state into F1…E4. A signal C ("continue") is 0 when the current state is the instruction's last. For example, it stops after E2 for RETURN, the shifts, MOVE and JUMPINDIRECT. The next-state logic is D2 = C·Q2·Q1′ + C·Q1·Q0′.

The 32-bit machine is not built on breadboards in this series. Every idea in it, though, is the same as in the 8-bit computer.

## Ben Eater's module schematics {#c-eater}

The computer this series builds follows Ben Eater's 8-bit breadboard design. He publishes the schematic of every module at [eater.net/8bit/schematics](https://eater.net/8bit/schematics), along with a KiCad project and PCB layout ([8bit-computer.zip](https://eater.net/downloads/8bit-computer.zip)). The schematics are his work, so they are linked here rather than copied.

Use them alongside the modules on this site: first learn and simulate the idea here, then wire it from his schematic.

@table Module|Ben Eater's schematic|Main chips|Learn it on this site
High-level overview|[high-level.png](https://eater.net/schematics/high-level.png)|–|Adding RAM; the 32-bit processor
Clock|[clock.png](https://eater.net/schematics/clock.png)|3 × 555, 74LS04, 74LS08, 74LS32|Part 3: The clock
A register|[a-register.png](https://eater.net/schematics/a-register.png)|2 × 74LS173, 74LS245|Registers
B register|[b-register.png](https://eater.net/schematics/b-register.png)|2 × 74LS173, 74LS245|Registers
Instruction register|[ir.png](https://eater.net/schematics/ir.png)|2 × 74LS173, 74LS245|Registers; the manual processor's IR
ALU|[alu.png](https://eater.net/schematics/alu.png)|2 × 74LS283, 2 × 74LS86, 74LS245|4-bit adder; subtraction; the ALU
Memory address register|[mar.png](https://eater.net/schematics/mar.png)|74LS173, 74LS157|Multiplexers; Adding RAM
RAM|[ram.png](https://eater.net/schematics/ram.png)|2 × 74LS189, 2 × 74LS157, 74LS04, 74LS245|Decoders; Adding RAM
Program counter|[pc.png](https://eater.net/schematics/pc.png)|74LS161, 74LS245|Latches and flip-flops (counters); fetch cycle
Output register|[output.png](https://eater.net/schematics/output.png)|74LS273, 28C16 EEPROM, 555, 74LS76, 74LS139|Decoders; flip-flops
Control logic|[control.png](https://eater.net/schematics/control.png)|2 × 28C16 EEPROM, 74LS161, 74LS138, 74LS04|Controller design (manual and 32-bit processors)
@end

**How his design relates to the lectures:**

- **Shared bus.** Every register puts its value on one 8-bit bus through a 74LS245 tri-state buffer. These are the tri-state buffers of Lecture 8: only one is enabled at a time.
- **Subtraction.** His ALU subtracts the two's-complement way: XOR gates on B, plus carry in = 1.
- **Control.** The step counter (74LS161) plus decoder (74LS138) is the lecture's state register and state decoder. The EEPROMs replace the hand-made output logic: each address is (instruction, step), and each stored bit is one control line.
