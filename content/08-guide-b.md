## 9. Registers and shift registers {#b-registers}

<span class="bstage th">Theory</span>

A **register** is the most basic building block of a computer: an ordered group of flip-flops with **one clock connected to all of them**. Processors are full of them: address registers, data registers, the program counter, the stack pointer. A register that stores the state of a state machine is a **state register**: n flip-flops hold an unsigned number up to 2ⁿ.

- Bits are numbered 0 to N−1, and the value is the sum of 2ⁿ × bit n. The bits can mean anything: data or control.
- Short notations: a plain box "R4"; a box split into fields with bit numbers (7–4 and 3–0); or a box showing each bit (1 0 1 1 0 0 1 0, bits 7 … 0).
- Inside a computer data moves in **parallel** (all 32 bits on the same clock). For communication it is often **serial**: one bit after another.

@fig images/diagrams/theory/th-09-shift-registers.svg | Serial to parallel conversion and the four-function shift register

**Serial to parallel.** Chain D flip-flops: serial in → D of the first, each Q → D of the next, one common clock. Each falling edge moves every bit one place. Sending 1, 0, 0, 1:

@table After edge|b3|b2|b1|b0
1|1|?|?|?
2|0|1|?|?
3|0|0|1|?
4|1|0|0|1
@end

The first bit sent ends up in b0. Serial data arrives much more slowly than the processor clock, on its own clock, and other control lines say when the word is ready.

@anim-shift

**Parallel to serial** needs two jobs: load all the bits at once, then shift them out. So each D input needs a switch: a 2-way multiplexer choosing the previous stage's Q (shift) or a parallel input line (load), all switched together by one **Load/Shift** line. The last Q is the serial out.

**Multiply and divide by 2.** Shift left one place (0 into the bottom bit) = × 2. Shift right one place (the bottom bit is lost) = ÷ 2. The lecture asks two questions: what can go wrong with × 2 (the top bit falls off: overflow, and for signed numbers the sign can change), and what goes into the top bit for ÷ 2 (0 for unsigned numbers; a copy of the sign bit for signed numbers).

**The four-function shift register.** Each flip-flop gets a **4-way multiplexer** on its D input, all controlled by S1 S0:

@table S1 S0|Function|Input used by stage i
00|Hold|its own Q
01|Shift right|Q of stage i+1
10|Shift left|Q of stage i−1
11|Parallel load|parallel input PI i
@end

**Clock dividers.** A D flip-flop with Q′ fed back to D divides the clock by 2. Two synchronous divide-by-16 counters in a row divide by 256. A **ripple counter** (each stage's Q clocks the next) can be as long as you like but is not synchronous. To divide by a number that is not a power of two, count up to the next power of two and clear the flip-flops early: for ÷5, count 0, 1, 2, 3, 4 and as soon as 5 (101) appears, an AND gate (b2 · b1′ · b0) pulls every **Clear** input.

<span class="bstage ic">Build with ICs</span>

1. **8-bit register:** two **74LS173** (4-bit D register with tri-state outputs; VCC 16, GND 8). D inputs 1D–4D on pins 14, 13, 12, 11; outputs 1Q–4Q on pins 3, 4, 5, 6; CLK pin 7; load enables G1′ pin 9 and G2′ pin 10 (both 0 = load); CLR pin 15 (1 = clear, so tie it to 0 V); output enables M and N pins 1, 2 (tie to 0 V to see the outputs). Join both CLK pins to the clock module and both pin 9s to a LOAD switch.
2. **Shift register:** a **74LS194** does exactly the lecture's four functions: S1 S0 on pins 10 and 9 (00 hold, 01 shift right, 10 shift left, 11 load). Parallel in A–D on pins 3–6, outputs QA–QD on pins 15–12, serial right in pin 2, serial left in pin 7, CLK pin 11, CLR′ pin 1 (tie high). Send 1001 into pin 2 with S1 S0 = 01 and four clock presses.
3. **Divide by 5:** three flip-flops (a 74LS74 plus half of another) as a ripple counter, a 74LS08 + 74LS04 for b2 · b1′ · b0 into the CLR pins.

<span class="bstage tr">Build with transistors</span>

- One register bit = one D flip-flop (19) plus a 2-way multiplexer for load/hold (7) ≈ **26 transistors**; 8 bits ≈ 208. The Step by step section uses 25 per bit for its version.
- A 4-bit serial-in register is just four flip-flops in a chain (76 transistors). Build it, then watch the bits walk along the LEDs with the step button.

## 10. Multiplexers, decoders, comparators and register transfer {#b-mux}

<span class="bstage th">Theory</span>

@fig images/diagrams/theory/th-10-mux-decoder-transfer.svg | 4-way multiplexer, 2-to-4 decoder and the register transfer circuit

**Binary to unary converter (decoder).** Two bits B1 B0 in, four lines out, exactly one of them 1: **U3 = B1·B0, U2 = B1·B0′, U1 = B1′·B0, U0 = B1′·B0′**.

**Four-way multiplexer** = decoder + gating: S1 S0 go into the decoder; four ANDs (A·U0, B·U1, C·U2, D·U3) go into one OR. So 00 → A, 01 → B, 10 → C, 11 → D. With an **enable** input ANDed on the output:

@table Enable|S1|S0|Out
0|X|X|0
1|0|0|A
1|0|1|B
1|1|0|C
1|1|1|D
@end

An **8-to-1 multiplexer** from two 4-to-1: S1 S0 go to both, S2 enables one (S2 through an inverter to the first, S2 straight to the second), and the two outputs are ORed.

**Register transfer:** R(destination) ← R(source).

1. Select the source register: one 8-to-1 multiplexer **per bit**, fed by bit i of R0 … R7, output fed back to bit i of every register.
2. Select the destination register: give a clock pulse to that register only, using a **demultiplexer** that switches the clock to one of eight lines.
3. Transfer.

**2-to-4 demultiplexer (decoder):**

@table Enable|S1|S0|D00|D01|D10|D11
0|X|X|0|0|0|0
1|0|0|1|0|0|0
1|0|1|0|1|0|0
1|1|0|0|0|1|0
1|1|1|0|0|0|1
@end

Two of them plus S2 make a 3-to-8 demultiplexer (D000 … D111). The complete transfer circuit: "select destination" S2 S1 S0 into an 8-way demultiplexer whose enable is the **clock**; "select source" S2 S1 S0 into the 8-way multiplexer.

**A decoder is a minterm generator.** Each output is one minterm, so OR the right outputs and you have any function. With a 4-to-16 decoder on C1 C0 A B, one OR gate makes a 4-function unit:

@table C1|C0|Function|Out for AB = 00, 01, 10, 11
0|0|A ⊕ B|0, 1, 1, 0
0|1|B|0, 1, 0, 1
1|0|A′·B|0, 1, 0, 0
1|1|A′ + B|1, 1, 0, 1
@end

@fig images/diagrams/theory/th-11-comparators.svg | The 1-bit comparator cell and the 4-bit comparator

**Comparators** decide things: A > B, A = B, A < B. A 4-bit comparator has 9 inputs (with enable) and three outputs, so three truth tables of 512 rows each. Karnaugh maps are useless at that size, and the Boolean equation for A > B is already long. So design **by blocks**:

- **1-bit cell:** A > B = A·B′; A < B = A′·B; A = B = A′·B′ + A·B, or simply **A = B = NOR(A > B, A < B)**.
- Add an **enable** to each cell (ANDed into its outputs) and drop the A < B output.
- **4-bit comparator:** start at bit 3. Each cell's A = B output enables the next cell down. OR the four A > B outputs for **A > B**; the last cell's A = B is **A = B**; and **A < B = NOR(A > B, A = B)**.

<span class="bstage ic">Build with ICs</span>

@table Job|Chip|Pins
2-to-1 mux × 4|74LS157|select 1, Ḡ 15 (to 0 V), A/B/Y = 2/3/4, 5/6/7, 11/10/9, 14/13/12
4-to-1 mux × 2|74LS153|select A 14, B 2; 1C0–1C3 on 6, 5, 4, 3 → 1Y 7; strobe 1Ḡ 1
8-to-1 mux|74LS151|select A, B, C on 11, 10, 9; D0–D7 on 4, 3, 2, 1, 15, 14, 13, 12; Y 5; Ḡ 7 to 0 V
2-to-4 decoder × 2|74LS139|1Ḡ 1, A 2, B 3, outputs 1Y0–1Y3 on 4–7 (active low)
3-to-8 decoder|74LS138|A, B, C on 1, 2, 3; enables 4, 5 low and 6 high; Y0–Y7 on 15–9 and 7 (active low)
4-bit comparator|74LS85|A3–A0 on 15, 13, 12, 10; B3–B0 on 1, 14, 11, 9; cascade inputs 2 (A<B), 3 (A=B, tie high), 4 (A>B); outputs 5 (A>B), 6 (A=B), 7 (A<B)
@end

All of these are 16-pin chips: VCC pin 16, GND pin 8. The 74LS139 and 74LS138 outputs are **active low**: put the LED resistor to +5 V, so the selected LED lights.

**Register transfer demo:** two 74LS173 registers (R0, R1), a 74LS157 per 4 bits as the source switch, and one gate of a 74LS139 sending the clock to the chosen register's CLK.

<span class="bstage tr">Build with transistors</span>

- 2-to-4 decoder: two NOTs + four 2-input ANDs (or 3-input ANDs with enable) ≈ **14–18 transistors**.
- 4-to-1 multiplexer: the decoder plus four ANDs and a 4-input OR ≈ **32 transistors**.
- 1-bit comparator cell: two NOTs, two ANDs, one NOR = **10 transistors**; four cells + an OR ≈ 45.

## 11. The ALU: one unit, eight functions {#b-alu}

<span class="bstage th">Theory</span>

The **ALU** (arithmetic and logic unit) does arithmetic or logic on its two inputs A and B. The lecture designs a **4-bit ALU** that can be joined into ALUs of any width. Its three select lines S2 S1 S0 choose one of eight functions:

@table S2 S1 S0|Function (Cin = 0)|With Cin = 1
000|0|0
001|B − A|B − A − 1
010|A − B|A − B − 1
011|A plus B|A plus B plus 1
100|A XOR B|A XOR B
101|A OR B|A OR B
110|A AND B|A AND B
111|−1|−1
@end

(Some slides write the OR as "A + B" and the AND as "A.B"; "A plus B" is the arithmetic sum.)

@fig images/diagrams/theory/th-12-alu-inside.svg | Inside the 4-bit ALU and the 8-bit ALU from two 4-bit ALUs

**How it is built.** An ALU is just combinational circuits we already have:

1. **Arithmetic:** a 4-bit subtractor for B − A, another for A − B, and a 4-bit adder for A + B, all working at the same time from A, B and Cin.
2. **Logic:** an XOR, an OR and an AND gate per bit.
3. **One 8-way multiplexer per bit** picks the result bit: input A = 0, B = Ri(B − A), C = Ri(A − B), D = Ri(A + B), E = Ai XOR Bi, F = Ai OR Bi, G = Ai AND Bi, H = 1.
4. **One more 8-way multiplexer for the carry out:** A = 0, B = Cout(B − A), C = Cout(A − B), D = Cout(A + B), E–H = 0.

**8 bits = two 4-bit ALUs:** the same F2 F1 F0 to both; the carry out of the low half goes to the carry in of the high half. Thirty-two bits work the same way.

**Organizing the carry.** A 2-to-1 multiplexer (controlled by F/cy) chooses the ALU's carry in: either **1** or the **previous carry out**, stored in a one-bit register **C**. To get a carry in of 0, set C to 0 first. With 1, 0 and "previous carry" all available, the full range of arithmetic can be used. (The lecture asks why not just wire the multiplexer to 1 and 0. Using C also lets a long number be added in 8-bit pieces, each piece using the carry from the last.)

@anim-alu

<span class="bstage ic">Build with ICs</span>

Build it in stages and test after each one:

1. Adder: a 74LS283 (module 8).
2. Subtract: a 74LS86 on the B inputs with a SUB line into the XORs and pin 7 (module 8). That gives A + B and A − B; swapping A and B gives B − A.
3. Logic: a 74LS86 (XOR), 74LS32 (OR) and 74LS08 (AND) on A and B.
4. Choose: one **74LS151** (8-to-1) per result bit, inputs D0–D7 wired as in the table (0, B−A, A−B, A+B, XOR, OR, AND, 1), select A, B, C = S0, S1, S2. A fifth 74LS151 chooses the carry out.
5. Two of these 4-bit ALUs, carry joined, make the 8-bit ALU. (Ben Eater's design keeps only add and subtract, which is all a first computer needs.)

<span class="bstage tr">Build with transistors</span>

- Per bit: a full adder (18), two full subtractors (about 2 × 18), three logic gates (8 + 3 + 3) and an 8-way multiplexer (about 60). That is over 130 transistors per bit, so a transistor ALU is usually trimmed to **add and subtract only**: a full adder + an XOR on B = **26 transistors per bit**, about 104 for 4 bits.

## 12. The shifter {#b-shifter}

<span class="bstage th">Theory</span>

A shift register (module 9) stores its result and needs careful clocking. The processor uses a simpler **shifter** that stores nothing: one multiplexer per bit, so it is purely combinational.

@fig images/diagrams/theory/th-13-shifter.svg | The shifts and the four-function shifter circuit

**Four-function shifter** (8 bits in, 8 bits out, carry in, 2 select bits):

@table F1 F0|Function
00|Hold
01|Arithmetic shift left (with carry in into the bottom bit)
10|Arithmetic shift right (the top bit is copied, keeping the sign)
11|Rotate right (the bottom bit wraps round to the top)
@end

Mux inputs A, B, C, D for each output bit: O[7] = I[7], I[6], I[7], I[0]; O[6] = I[6], I[5], I[7], I[7]; … O[0] = I[0], Cin, I[1], I[1].

**More functions.** A programmer might also want a **logical shift right** (0 into the top bit). That could be done with an ALU operation (AND 11111110) and then a rotate right, but that takes more steps and is slow, so the shifter gets more functions instead:

@table F2|F1|F0|Shift|Carry in|Function
0|0|0| | |unchanged
0|0|1|left| |rotate left
0|1|0|left|0|arithmetic left shift
0|1|1|left|Cin|left shift with carry
1|0|0|right| |rotate right
1|0|1|right|0|logical right shift
1|1|0|right|Input[7]|arithmetic right shift
1|1|1|right|Cin|shift right with carry
@end

Eight-way mux inputs A–H: O[7] = I[7], I[6], I[6], I[6], I[0], 0, I[7], Cin; O[6] = I[6], I[5], I[5], I[5], I[7], I[7], I[7], I[7]; … O[0] = I[0], I[7], 0, Cin, I[1], I[1], I[1], I[1]. In the 8-bit processor the shifter's carry in is tied to 0.

<span class="bstage ic">Build with ICs</span>

- Four-function shifter: four **74LS153** (two 4-to-1 multiplexers each) = eight output bits; S1 S0 on pins 2 and 14 of every chip.
- Eight-function shifter: eight **74LS151**, one per output bit, wired from the table above.

<span class="bstage tr">Build with transistors</span>

- One 4-to-1 multiplexer per bit (about 32 transistors) × 8 ≈ **256 transistors** for the four-function shifter. Build one bit, test all four functions, then copy it.

## 13. The 8-bit manual processor {#b-proc8}

<span class="bstage th">Theory</span>

**What a processor is.** Data and instructions are both binary numbers. Processing is a sequence of steps timed by a clock. The result is a binary number. The design follows the **von Neumann architecture** (1945): arithmetic units and registers, with one input stream for both data and instructions, working on 8-bit bytes like the processors of the 1970s. Its inputs are "data or instructions" (8 bits), its outputs a result (8 bits) and a carry, and an **Operate** input starts it.

**The example program: (A + B) / 2.** All numbers are 8 bits, so A + B must be less than 256.

1. Put the first number on the input lines and store it in register A.
2. Put the second number on the input lines and store it in register B.
3. Set the arithmetic circuits to add A and B.
4. Put the sum back into A.
5. Set the shifter to shift A one place right.
6. Put the result into the output register RES.

A processor is a sequential circuit. From the example it needs registers **A** and **B** (input data), **RES** (result), **C** (one-bit carry) and **IR** (the instruction), an **8-bit adder** (the ALU) and an **8-bit shifter**.

**Data path diagram.** It shows only which transfers are possible, not when they happen. The arithmetic and shifting are combinational (no extra registers), the IR bits control them, and the processor cannot work on the result register again.

@fig images/diagrams/theory/th-14-datapath8-control.svg | The complete 8-bit data path with every control line

- **A, B, IR and RES** are plain 8-bit registers (8 D flip-flops, one clock). **C** is a single D flip-flop.
- The boxes marked MUX are multiplexers, which you can think of as switches. The one in front of the ALU's carry in is a single switch (R = A·C′ + B·C); the ones in front of A and RES are eight switches on one control line.
- The shifter's carry in is tied to 0.

**Instruction format (the IR):**

@table IR7|IR6 IR5 IR4|IR3|IR2|IR1|IR0
UN|F/ALU-SHIFT|UN|S/R|S/C|S/A
@end

- **S/A (IR0):** input to register A. 0 = shifter output (the fed-back result), 1 = Data In.
- **S/C (IR1):** the ALU's carry in. 0 = logic 1, 1 = the C register.
- **S/R (IR2):** input to RES. 0 = shifter, 1 = ALU.
- **F/ALU-SHIFT (IR6–IR4):** the function of both the ALU (module 11 table) and the shifter (module 12 table: 000 no shift, 001 rotate left, …).
- **IR3 and IR7** are unused, kept for later.

**Execution cycle.** Every instruction takes **five steps**, and an outside program puts the right byte on the Data In lines at each step:

1. Load IR.
2. Load A.
3. Load B and C.
4. Load IR.
5. Load RES and C.

So the program in memory is groups of five bytes: operation code 1, data 1, data 2, operation code 2, unused.

**The controller** is a five-state synchronous circuit plus an idle state 0. Input 1 = operate, 0 = idle.

@fig images/diagrams/theory/th-15-controller8.svg | Controller state diagram, state code, output logic, next-state equations and clock gating

@table Operate|State|Q2 Q1 Q0|Next|D2 D1 D0
0|0|000|0|000
0|1|001|0|000
0|2|100|0|000
0|3|010|0|000
0|4|101|0|000
0|5|110|0|000
0|6 (unused)|011|×|×××
0|7 (unused)|111|×|×××
1|0|000|1|001
1|1|001|2|100
1|2|100|3|010
1|3|010|4|101
1|4|101|5|110
1|5|110|1|001
1|6 (unused)|011|×|×××
1|7 (unused)|111|×|×××
@end

- Output logic (the state code was chosen to make this small): **ClkA = Q2·Q1′·Q0′, ClkB = Q2′·Q1, ClkC = Q1, ClkIR = Q0, ClkR = Q2·Q1**.
- Next-state logic from the maps (I = operate): **D2 = I·(Q0 + Q2′·Q1), D1 = I·Q2·Q1′, D0 = I·(Q1 + Q2′·Q0′)**.
- Don't-care check: 011 and 111 go to 0 when idle and to state 4 (101) when operating. Setting OPERATE to 0 always drops the machine into IDLE, which is what we want at switch-on.

**Gating the clock.** Each register must get a clock edge only in its own step, so the system clock is gated: for A, (Q2·Q1′·Q0′) AND clock. But then the state register and the processor registers change on the **same** edge, which is a race. The fix: the state register changes on the **falling** edge, and the processor registers on the next **rising** edge. A NAND gate instead of the AND does exactly that.

**Running (A + B)/2 takes two execution cycles:**

@table Step|Data In|What happens
0|–|OPERATE = 0: the processor goes IDLE.
1|`x000xxx1`, OPERATE = 1|IR loaded. ALU output and Cout = 0; Sel A picks Data In.
2|number A|IR0 = 1, so A ← Data In.
3|number B|B ← Data In; C ← 0.
4|`x011x11x`|IR loaded. ALU = A plus B; Sel RES = ALU; Sel C picks C, so Cin = 0.
5|–|RES ← A + B; C shows any overflow.
1|`x011x110`|IR loaded. ALU still A plus B; Sel A and Sel RES pick the ALU result.
2|–|A ← A + B.
3|–|B gets whatever is on Data In (not used); C ← ALU carry again.
4|`x110x0xx`|IR loaded. Shifter = arithmetic shift right; Sel RES = shifter.
5|–|RES ← (A + B)/2. The carry is not needed (it is 0).
@end

Then set OPERATE = 0 to stop.

@anim-exec8

<span class="bstage ic">Build with ICs</span>

1. Registers A, B, RES and IR: two 74LS173 each (module 9). C: one flip-flop of a 74LS74.
2. ALU: the 8-bit ALU from module 11 (or two 74LS283 + two 74LS86 for add/subtract only).
3. Shifter: module 12 (or leave it out at first and only add).
4. Sel A and Sel RES: two 74LS157 each (8 bits). Sel Cin: one 74LS157 gate.
5. Data In: 8 DIP switches with 10 kΩ pull-downs. Data Out: 8 LEDs on RES.
6. Controller: three D flip-flops (74LS74 × 2) clocked on the falling edge (put a 74LS04 on their clock), a 74LS08/74LS32 pair for the D equations, and 74LS00 NAND gates for the five gated clocks.
7. First run it fully by hand: give each register's clock its own push button and follow the table above. Then add the controller.

<span class="bstage tr">Build with transistors</span>

Every block above has a transistor version in modules 4–12. A full transistor build is several thousand transistors, so do it block by block: one register bit, then one ALU bit, then one multiplexer bit, and test each against the same block made from chips.

## 14. Memory and the fetch cycle {#b-ram}

<span class="bstage th">Theory</span>

**One-bit memory.** A D flip-flop stores one bit. To use many of them as memory, each needs a unique **address** (a binary number), and a **decoder** picks it out.

@fig images/diagrams/theory/th-16-ram.svg | A 1-bit static RAM cell, tri-state buffers and the 2-D layout of a RAM chip

**1-bit static RAM cell:** the address goes into a decoder, whose output selects the cell. **Write:** (NOT Read) AND Clock AND select clocks the flip-flop, which stores Data in. **Read:** Q AND Read AND select goes, through an OR, to Data out. Reading is combinational; writing is sequential, and the address and data must be correct when the clock pulse arrives. RAM built like this is **static RAM**; it is big, so it is used only where speed matters.

**Buses** are data highways shared by many circuits: the **address bus**, the **data bus** (grouped into bytes or words) and the **control bus** (read, clock).

**Bi-directional data bus.** In a simple processor data never goes in and out at the same moment, so one bus can do both, which makes the memory smaller. But two ordinary gates driving one wire can fight (one pulling to 1, one to 0: a collision). The answer is the **tri-state buffer**: control C = 0, the output follows the input; C = 1, the output is disconnected. Many sources can share a line as long as only one has C = 0 at a time, and a demultiplexer makes the C lines.

**Physical layout.** A chip is laid out in two dimensions: a row decoder and a column decoder, and a cell is enabled only where its row **and** column are both 1. A 256-bit RAM uses two 4-to-16 decoders. Every cell shares the read/write and data lines, and the data line goes out through a two-way tri-state buffer that only opens when the chip is enabled, so several chips can share a bus.

**Problem from the lecture (with its answers):** with a 32-bit address bus, how many bits and bytes can be addressed, and what size are the row and column decoders? 2³² addresses = **4 GB**; every bit of a byte has the same address, so again **4 GB**; the decoders are both **16 to 64K**, because (64K)² = 4 G.

@fig images/diagrams/theory/th-17-memory-and-fetch.svg | PC, MAR and MDR connect the processor to memory; the three fetch steps

**Connecting RAM to the processor** needs two registers:

- **MAR** (memory address register): the address to read or write.
- **MDR** (memory data register, or MBR, memory buffer register): data read from memory, and sometimes data to write.

And two more to run a program:

- **PC** (program counter): the address of the next instruction.
- **IR** (instruction register): the instruction being executed.

On the processor side a multiplexer feeds the PC (from the processor, or PC + 1) and another feeds the MAR (from the PC or from the processor). A tri-state buffer puts processor data onto the bus, and the MDR feeds the IR and the other registers.

**The fetch cycle** gets the next instruction into IR in three register transfers:

@math MAR ← PC;   MDR ← RAM[MAR], PC ← PC + 1;   IR ← MDR

The second step does two transfers at once. Each register transfer needs two things: set the multiplexers for the path, and give the registers that load a falling clock edge. A synchronous controller does both, and the clocks are made by gating the system clock (clock-control logic NANDed with the system clock). The fetch controller goes Execute → LOAD MAR → LOAD MDR → LOAD IR → Execute; in practice "execute" takes more than one state.

@anim-fetch

<span class="bstage ic">Build with ICs</span>

This is how Ben Eater's 8-bit computer does it:

1. **RAM:** two **74LS189** (16 words × 4 bits each, outputs inverted): address A0–A3 on pins 1, 15, 14, 13; data in on 4, 6, 10, 12; inverted data out on 5, 7, 9, 11 (add a 74LS04 to un-invert); chip select pin 2 and write enable pin 3 (both active low); VCC 16, GND 8.
2. **MAR:** a 74LS173 (4 bits) on the address pins, with a 74LS157 to choose between the MAR and manual address switches.
3. **PC:** a **74LS161** 4-bit counter (CLK 2, outputs QA–QD on 14–11, ENP 7 and ENT 10 = count enable, LOAD′ 9 for jumps, CLR′ 1).
4. **Bus:** a **74LS245** (tri-state, VCC 20, GND 10, OE′ 19, DIR 1) for every register that talks to the bus.
5. **IR:** two 74LS173.
6. Step the fetch by hand: CO + MI (PC out, MAR in), then RO + II (RAM out, IR in) + CE (count). This is the lecture's fetch cycle in Ben's control-line names.

<span class="bstage tr">Build with transistors</span>

One memory bit is a D flip-flop plus its write AND and read AND: about **30 transistors**. A 16 × 8 memory would need about 3,800, which is why even transistor builds use a RAM chip here. Build one or two cells from transistors to see how they work.

## 15. The 32-bit processor {#b-proc32}

<span class="bstage th">Theory</span>

**Why the 8-bit machine is not enough.** Joining the manual processor to RAM removes RES (results go straight to memory), but:

- every byte that used to come from the Data In lines must now be fetched, and each fetch takes 3 states, so the controller needs **17 states** instead of 5;
- the result needs an address. Adding it as a fifth byte means another fetch (**20 states**); getting it from the MDR into the MAR means going through A, destroying the result; loading the MAR before the calculation takes two more states (**22 states**). Slow!

**How to speed it up:** make every bus **32 bits** (four times as much per step); add **local registers** for partial results; use as few execution states as possible; drop the elaborate carry by using big integers; and give memory separate **data in** and **data out** buses.

@fig images/diagrams/theory/th-18-datapath32.svg | The 32-bit processor with every register and control line

**Registers:** R0–R6 are for the programmer. A, B, PC, MAR, MDR, IR and C belong to the hardware designer. Most arithmetic no longer needs a carry in, so the controller sets the ALU's carry in directly (F5), for example for an increment.

**Problem from the lecture:** how do you swap R0 and R1? A ← R0; then R1 ← A and A ← R1 **at the same time**; then R0 ← A.

**Control lines:** clocks C0–C6 = R0–R6, C7 = A, C8 = B, C9 = C, C10 = PC, C11 = MAR, C12 = IR, C13 = memory write, C14 = MDR. Functions F2 F1 F0 = ALU, F4 F3 = shifter, F5 = ALU carry in. Selects S2 S1 S0 = register multiplexer (R0–R6 or the bus), S3 = PC multiplexer (bus or incrementer), S6 S5 S4 = internal bus multiplexer.

**The instructions** are a compromise: programmers want few, powerful instructions; hardware designers want simple ones that take few clock pulses.

@fig images/diagrams/theory/th-19-instruction-formats.svg | The three instruction formats and the bit mask

- Up to 255 instructions, so the **top 8 bits (31–24)** are the opcode.
- The next **4 bits (23–20)** are the destination register Rdest (only 22–20 are used with 7 registers).
- **Memory reference** (LOAD Reg, Address; STORE Reg, Address; JUMP Address; CALL Reg, Address): the address is the bottom **20 bits**. The **bit mask** turns it into a 32-bit number by forcing bits 31–20 to 0.
- **Indirect** (LOADINDIRECT Reg1, Reg2; STOREINDIRECT Reg1, Reg2; JUMPINDIRECT Reg; CALLINDIRECT Reg1, Reg2): 20 bits only reach 1M words, so the full 32-bit address is kept in a register, named in bits 19–16 (Rsrc). Slower, but easier for programmers.
- **One register:** CLEAR, INC, DEC, COMP (complement), ASL, ASR, ROR (Rdest), and RETURN.
- **Two registers:** MOVE, ADD, SUBTRACT, AND, OR, XOR, COMPARE (Rdest, Rsrc). COMPARE subtracts without storing the result.
- **No register:** SKIPPOSITIVE and SKIPNEGATIVE (after an arithmetic or compare), SKIP and NOP.
- **Input and output** use LOAD and STORE: disks, serial ports and so on can be read and written as if they were memory.

The lecture gives no numbers for the opcodes; the 8-to-256 decoder simply has one output line per instruction.

**Register transfers.** These are the formal specification of the controller. The fetch is always the same; the MDR is the only register on the memory's data-out bus:

@math F1: MAR ← PC; PC ← PC + 1     F2: MDR ← Memory     F3: IR ← MDR

After F3 the instruction is in both IR and MDR.

@table Instruction|Cycle|Transfers|Path
LOAD Rdest, Address|E1|MAR ← MDR|via the bit mask
|E2|MDR ← Memory|
|E3|Rdest ← MDR|no mask
STORE Rdest, Address|E1|MAR ← MDR; A ← Rdest|via the bit mask
|E2|Memory ← A|shifter (unchanged)
JUMP Address|E1|PC ← MDR|via the bit mask
CALL Rdest, Address|E1|PC ← PC + 1|
|E2|Rdest ← PC|
|E3|PC ← MDR|via the bit mask
LOADINDIRECT Rdest, Rsrc|E1|A ← Rsrc|
|E2|MAR ← A|
|E3|MDR ← Memory|
|E4|Rdest ← MDR|no mask
STOREINDIRECT Rdest, Rsrc|E1|A ← Rsrc|
|E2|MAR ← A; A ← Rdest|via the shifter
|E3|Memory ← A|via the shifter
JUMPINDIRECT Rsrc|E1|A ← Rsrc|
|E2|PC ← A|via the shifter
CALLINDIRECT Rdest, Rsrc|E1|PC ← PC + 1; A ← Rsrc|
|E2|Rdest ← PC|
|E3|PC ← A|via the shifter
MOVE Rdest, Rsrc|E1|A ← Rsrc|
|E2|Rdest ← Shifter|shifter (unchanged)
ADD Rdest, Rsrc|E1|A ← Rsrc|
|E2|B ← Rdest|
|E3|Rdest ← ALUres; C ← ALUcout|ALU = A + B, Cin = 0
COMPARE Rdest, Rsrc|E1|A ← Rsrc|
|E2|B ← Rdest|
|E3|C ← ALUcout|ALU = A − B, Cin = 0
CLEAR Rdest|E1|Rdest ← ALUres|ALU = zero out
INC Rdest|E1|A ← Rdest|
|E2|B ← ALUres|ALU = zero out
|E3|Rdest ← ALUres; C ← ALUcout|ALU = A + B, Cin = 1
DEC Rdest|E1|A ← Rdest|
|E2|B ← ALUres|ALU = −1 out
|E3|Rdest ← ALUres; C ← ALUcout|ALU = A + B, Cin = 0
COMP Rdest|E1|A ← Rdest|
|E2|B ← ALUres|ALU = −1 out
|E3|Rdest ← ALUres|ALU = A XOR B
ASL Rdest|E1|A ← Rdest|
|E2|Rdest ← Shifter|shifter (arithmetic left)
RETURN Rdest|E1|A ← Rdest|
|E2|PC ← Shifter|shifter (unchanged)
SKIP|E1|PC ← PC + 1|
@end

SUBTRACT, AND, OR and XOR follow ADD with their own ALU function; ASR and ROR follow ASL. The conditional skips also take one cycle and add 1 to the PC depending on the carry. NOP has no execute cycle at all.

@anim-instr32

**Designing the controller.** The states are F1, F2, F3 and E1–E4. The problem is the input: a combinational circuit makes one signal **C**: 1 = go on to the next execute state, 0 = finished, fetch the next instruction. Its inputs are the opcode bits and the state.

@fig images/diagrams/theory/th-20-controller32.svg | Controller states, state code and next-state logic

- An **8-to-256 decoder** on IR31–IR24 gives one line per instruction. Instructions with the same sequence are grouped: **ADDS = ADD + SUBTRACT + AND + OR + XOR, SHIFTS = ASL + ASR + ROR, SKIPS = SKIP + SKIPPOSITIVE + SKIPNEGATIVE**.
- Seven states need three flip-flops: F1 = 000, F2 = 011, F3 = 001, E1 = 010, E2 = 100, E3 = 110, E4 = 111 (101 unused). A **3-to-8 decoder** gives one line per state.
- The machine returns to F1 after E2 for the two-cycle instructions: (E2·(RETURN + SHIFTS + MOVE + JUMPINDIRECT))′, and so on for every state:

@math C = (F3·NOP)′ · (E1·(SKIPS + CLEAR + JUMP))′ · (E2·(RETURN + SHIFTS + MOVE + JUMPINDIRECT))′ · (E3·(COMP + DEC + INC + COMPARE + ADDS + STOREINDIRECT + LOAD))

(As written on the slide. Following its own pattern, the last bracket should also be inverted, and STORE belongs with the two-cycle group and CALL, CALLINDIRECT with the three-cycle group, as the tables above show.)

@table C|State|Q2 Q1 Q0|Next|D2 D1 D0
0|F1|000|F2|011
0|F2|011|F3|001
0|F3|001|F1|000
0|E1|010|F1|000
0|E2|100|F1|000
0|E3|110|F1|000
0|E4|111|F1|000
1|F1|000|F2|011
1|F2|011|F3|001
1|F3|001|E1|010
1|E1|010|E2|100
1|E2|100|E3|110
1|E3|110|E4|111
1|E4|111|F1|000
@end

From the maps: **D2 = C·Q2·Q1′ + C·Q1·Q0′, D1 = C·Q1′ + C·Q2·Q0′ + Q2′·Q1′·Q0′, D0 = Q2′·Q1′·Q0′ + Q2′·Q1·Q0 + C·Q2·Q1·Q0′**. Using the decoded state lines it simplifies further (the slide gives D0 = F1 + F2 + C·E3). The circuit starts safely, and a reset button would be added anyway.

**Output logic.** The inputs are the state and at least the top 16 instruction bits; the outputs are the clocks, function selects and multiplexer selects. That is 28 design problems with 17 inputs each, far too big for Karnaugh maps, so it is done with Boolean algebra straight from the tables. Until now every design was a **Moore** machine (outputs from the state only, safer against spikes); the processor must be a **Mealy** machine, because its outputs depend on which instruction is running.

@fig images/diagrams/theory/th-21-control-logic32.svg | Register selector circuit and the control equations

- **Clocks:** each register's clock is (condition) NANDed with the system clock. CMAR = F1 + E1·(LOAD + STORE) + E2·(LOADINDIRECT + STOREINDIRECT); since the MAR only has to be right just before the MDR loads, it can take extra pulses: **CMAR = F1 + E1 + E2**. CMDR = F2 + E2·LOAD + E3·LOADINDIRECT, simplified to **CMDR = F2 + E2·LOAD + E3** (CALL needs the MDR loaded in F2 until cycle 3, and only LOADINDIRECT uses it after E3).
- **Destination register:** CRdest = E4 + E3·(LOAD + ADDS + ONE) + E2·(SHIFTS + MOVE + CALL + CALLINDIRECT) + E1·CLEAR, where ONE = all one-register instructions. A decoder on IR22–IR20, enabled by (system clock NAND CRdest), sends the pulse to one of c0–c6.
- **Shifter:** default "no action". f4 f3 = 00 none, 01 ASL, 10 ASR, 11 ROR, so **f4 = ASR + ROR, f3 = ASL + ROR**.
- **ALU:**

@table When|Function|f2 f1 f0
default|zero|000
unused|B − A|001
E3·(SUBTRACT + COMPARE)|A − B|010
E3·(DEC + INC + ADD)|A plus B|011
E3·COMP|A ⊕ B|100
E3·OR|A OR B|101
E3·AND|A AND B|110
E2·(DEC + COMP)|−1|111
@end

**f2 = E3·(COMP + OR + AND) + E2·(COMP + DEC); f1 = E3·(SUBTRACT + COMPARE + DEC + INC + ADD + AND) + E2·(COMP + DEC); f0 = E3·(DEC + INC + ADD + OR) + E2·(COMP + DEC)**. Carry in: **f5 = INC·E3**. The carry out goes to the controller for the conditional skips.

- **Multiplexers:**

@table Register MUX|s2 s1 s0|Bus MUX|s6 s5 s4|PC MUX|s3
R0|000|Shifter|000|Bus|0
R1|001|ALU|001|Incrementer|1
R2|010|PC|010| |
R3|011|(unused)|011| |
R4|100|Mask|100| |
R5|101|MDR|101| |
R6|110|(unused)|110| |
Bus|111|(unused)|111| |
@end

Bus: SPC = E2·(CALL + CALLINDIRECT); SALU = E1·CLEAR + (E2 + E3)·(INC + DEC + COMP) + E3·TWO; SMask = E1·(LOAD + JUMP + STORE) + E3·CALL; SMDR = E3·LOAD + E4; the shifter is the default. So **s4 = SALU + SMDR, s5 = SPC, s6 = SMask + SMDR**. Register select: SRsrc = E1·(INDIRECT + TWO), SBus = E2·ONE, SRdest = (SRsrc + SBus)′. PC: **s3 = F1 + E1·(CALL + CALLINDIRECT)**.

**Improvements the lecture suggests:** pack instructions on byte boundaries (the bottom 16 bits are usually empty); use the three spare bus-multiplexer inputs for a 16-bit multiplier, an incrementer and a decrementer; add a multiplexer so B can be loaded independently of A (many 3-cycle instructions become 2) or a path from the registers to the bus; and make the combinational logic as fast as possible, which needs transistor-level timing models.

<span class="bstage ic">Build with ICs</span>

The 32-bit machine is a design study, not a breadboard build: it would need dozens of 74LS173s, 74LS283s and 74LS151s. Build its ideas in 8 bits instead:

1. Add **general-purpose registers** (more 74LS173 pairs) with a 74LS138 choosing which one loads, exactly like the register-transfer circuit in module 10.
2. Use the **opcode + register field** idea for your own instruction set: 4 bits of opcode and 4 bits of address is how Ben Eater's 8-bit computer does it.
3. Replace the gate-level output logic with **EEPROMs** (28C16): the address is the opcode + step number, and each data bit is one control line. This is the modern shortcut for the "28 design problems with 17 inputs".

<span class="bstage tr">Build with transistors</span>

Not practical for the whole machine (it would need tens of thousands). But every block in it is one you have already built from transistors: registers (module 9), multiplexers and decoders (module 10), the ALU (module 11) and the shifter (module 12). Build the **controller's next-state logic** (three flip-flops plus the D equations, about 120 transistors) to see the fetch–execute sequence step through F1, F2, F3, E1… on LEDs.
