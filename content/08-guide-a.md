## How to use this build guide {#b-start}

This guide takes everything from the Computer Architecture lecture notes by Dr. Erunika Dayaratna (based on DOC 112, Imperial College London) and turns it into a build path. It goes in the order the hardware is built, from one transistor to a working processor. The lecture notes are not public, so the explanations and diagrams here are my own; the truth tables, equations and worked examples are the ones taught in the lectures.

**Every module has three parts:**

1. <span class="bstage th">Theory</span> what it does and why, with every table, equation and worked example from the lectures.
2. <span class="bstage ic">Build with ICs</span> the 74LS chips to use and how to wire them, pin by pin.
3. <span class="bstage tr">Build with transistors</span> the same circuit from BC547 transistors, using the gates from Steps 15–19.

**The order:**

@table No.|Module|Lecture it comes from
1|The transistor switch|Physical realization of logic gates
2|Logic gates and Boolean algebra|Recap of combinational circuits
3|Designing circuits with Karnaugh maps|Canonical forms and Karnaugh maps
4|Feedback and latches|Time-dependent behaviour and feedback
5|Flip-flops|Time-dependent behaviour and feedback
6|Counters and state machines (traffic lights)|Sequential circuits and the case study
7|The adder (half, full, subtract, multiply)|Arithmetic for the ALU
8|The 4-bit adder and subtractor|Arithmetic for the ALU
9|Registers and shift registers|Registers
10|Multiplexers, decoders, comparators, register transfer|Registers
11|The ALU|8-bit manual processor
12|The shifter|8-bit manual processor
13|The 8-bit manual processor|8-bit manual processor
14|Memory and the fetch cycle|8-bit manual processor with RAM
15|The 32-bit processor|32-bit manual processor with RAM
@end

**Rules for every chip in this guide** (the same as Step 34): connect VCC (pin 14 on 14-pin chips, pin 16 on 16-pin chips) to +5 V and GND (pin 7 or 8) to 0 V, put a 0.1 µF capacitor across VCC and GND next to the chip, tie every unused input to 0 V or +5 V, and leave unused outputs unconnected. Check every output with an LED and a 220 Ω resistor.

**Transistor gate costs used below** (resistor-transistor logic, as in Steps 15–19, BC547 with 10 kΩ base resistors and 1 kΩ pull-ups):

@table Gate|Transistors|How
NOT|1|one transistor to GND
NAND|2|two transistors in series
NOR|2|two transistors in parallel
AND|3|NAND + NOT
OR|3|NOR + NOT
XOR|8|four NANDs
@end

## 1. The transistor switch: where logic begins {#b-switch}

<span class="bstage th">Theory</span>

Boolean algebra describes logic circuits very well, but it is only a model. Real circuits use real voltages, and signals take time to travel. Its biggest gap is that it cannot describe events that happen at different moments, and badly timed events are one of the most common causes of hardware faults. A model can be approximate and still be enormously useful, like Newton's mechanics for designing a car. To understand real gates we need three parts: the **resistor**, the **capacitor** and the **transistor**.

- **Resistor:** Ohm's law, V = I R.
- **Semiconductors:** pure silicon hardly conducts. Adding atoms with spare electrons (such as phosphorus) makes **n-type** silicon; adding atoms that leave "holes" (such as boron) makes **p-type**. A transistor is three layers, n-p-n or p-n-p.
- **The MOSFET:** source and drain are n-type, the body is p-type, and the gate sits on a thin glass (SiO₂) insulator. A positive gate voltage pulls electrons into the channel between source and drain, so it conducts.
- **The switch model:** instead of equations, treat the transistor as a switch with three rules:
    - the gate is never connected to the source or the drain;
    - gate-to-source voltage of 0.5 V or less: the switch is open;
    - gate-to-source voltage above 1.7 V: the switch is closed.

@table Truth value|Boolean algebra|Transistor circuits
True|1|more than 1.7 V
False|0|less than 0.5 V
@end

@fig images/diagrams/theory/th-02-transistor-switch-gates.svg | Inverter, NOR and NAND from transistor switches and one resistor

**Gates from switches:**

- **Inverter:** a resistor R from +5 V to the output, and the switch from the output to 0 V. Input 0.2 V (logic 0): the switch is open, no current flows, so there is no voltage across R and the output is 5 V (logic 1). Input 2 V (logic 1): the switch closes, the output is 0 V, the whole 5 V is across R and the current is 5/R.
- **NOR:** two switches **in parallel** below the resistor. If either input is 1, the output is pulled to 0.
- **NAND:** two switches **in series**. Only when both inputs are 1 is the output pulled to 0.
- **AND** = NAND + inverter, **OR** = NOR + inverter. These simple models are close to how real chips work.

**Time matters.** Electrons take time to move, so the output changes a delay **td** after the input. Boolean algebra has no idea of time, and the more gates there are on one path compared with another, the harder it is to reason about. In the example below, A has to pass through two extra gates and B through one, so when A falls at the same moment B rises, the last gate briefly sees two 1s and gives a false pulse (a **spike**) td wide. The lecture leaves a second timing question for you; try it in the "Gates take time" simulator in the Step by step section.

@fig images/diagrams/theory/th-03-timing-and-rc.svg | A delay of td per gate can cause a spike; the gate's capacitance causes the delay

**Where the delay comes from.** A real transistor is not a perfect switch: as the gate voltage rises its drain-to-source resistance falls smoothly from very high (open) to low (closed), with a changing region around the middle, so it acts like a variable resistor. There is also a small **capacitor between the gate and the source**, and that capacitor alone causes td. With a capacitor C charged through a resistor R from 5 V (input A at 0 V):

- Ohm's law: 5 − V = I R, so V = 5 − I R.
- Capacitor: I = C dV/dt, so V = 5 − RC dV/dt.
- Rearranging and integrating: ∫ dV/(5 − V) = ∫ dt/RC, so −log(5 − V) = t/RC + K.
- V = 0 at t = 0 gives K = −log 5, so 5 − V = 5 e^(−t/RC).

@math V = 5 (1 − e^(−t/RC))

The voltage never actually reaches 0 V or 5 V, and in the middle it is in the **non-deterministic** zone, neither logic 0 nor logic 1. So real waveforms are not square: switched as fast as possible, the edges are curves that never reach full level. The capacitor sets how fast we can compute.

**PMOS and CMOS.** The transistor above is NMOS. Its partner, **PMOS**, works the other way round: a gate-to-drain voltage of 0.5 V or less gives a low resistance, above 2 V a high resistance. Most chips are **CMOS**: they use a PMOS transistor instead of the resistor (PMOS from 5 V to the output, NMOS from the output to 0 V, both gates on the input). That uses less power and switches faster.

<span class="bstage ic">Build with ICs</span>

There is no chip for "one switch": every 74LS chip is built from transistor switches like these. Go to Step 33 to read a part number and Step 34 to see the TTL and CMOS voltage levels, which are the real-chip version of the 0.5 V / 1.7 V rule above.

<span class="bstage tr">Build with transistors</span>

Build the transistor switch exactly as in Step 13 (BC547, 1 kΩ base resistor, 220 Ω and an LED on the collector) and the NPN/PNP comparison in Step 14. Measure the base and collector voltages with the button pressed and released: you will see the "switch open" and "switch closed" states of the model above. A BC547 is a bipolar transistor, not a MOSFET, but it behaves the same way as a switch: about 0.7 V on the base turns it on.

## 2. Logic gates and Boolean algebra {#b-gates}

<span class="bstage th">Theory</span>

**From sentences to algebra.** A **proposition** is a statement that is either true or false, such as "it is raining". Propositions can be combined: "I will take an umbrella if it is raining or the forecast is bad".

@table Raining|Bad forecast|Umbrella
FALSE|FALSE|FALSE
FALSE|TRUE|TRUE
TRUE|FALSE|TRUE
TRUE|TRUE|TRUE
@end

A more complex one: take the umbrella = (NOT take the car) AND (bad forecast OR raining). George Boole (1850) gave this a short algebra: 1 = true, 0 = false, letters for propositions (R = raining, W = bad forecast, C = going by car), and three operators: **′ = NOT, · = AND, + = OR**. The umbrella rule becomes **U = C′·(W + R)**.

@table Operator|Symbol|Precedence
NOT|′|highest
AND|·|middle
OR|+|lowest
@end

So C′·(W + R) is **not** the same as C′·W + R: the brackets matter.

@table A|B|A·B (AND)|A+B (OR)
0|0|0|0
0|1|0|1
1|0|0|1
1|1|1|1
@end

NOT: A = 0 gives 1, A = 1 gives 0.

**Truth table of U = C′·(W + R)**, working out the partial results first:

@table R|W|C|X1 = R+W|X2 = C′|U = X1·X2
0|0|0|0|1|0
0|0|1|0|0|0
0|1|0|1|1|1
0|1|1|1|0|0
1|0|0|1|1|1
1|0|1|1|0|0
1|1|0|1|1|1
1|1|1|1|0|0
@end

**Exercise from the lecture:** make the truth table of R = A·B + C′. The answer (worked here):

@table A|B|C|A·B|C′|R
0|0|0|0|1|1
0|0|1|0|0|0
0|1|0|0|1|1
0|1|1|0|0|0
1|0|0|0|1|1
1|0|1|0|0|0
1|1|0|1|1|1
1|1|1|1|0|1
@end

**The rules of Boolean algebra** (each one can be checked with a truth table):

- Negation: (A′)′ = A, A·A′ = 0, A + A′ = 1
- Associative: (A·B)·C = A·(B·C), (A + B) + C = A + (B + C)
- Commutative: A·B = B·A, A + B = B + A
- Distributive: A·(B + C) = A·B + A·C, and also A + (B·C) = (A + B)·(A + C)
- One variable: A·A = A, A + A = A
- With 0 and 1: A·0 = 0, A·1 = A, A + 0 = A, A + 1 = 1 (A can be any expression, so (P·(Q + R′) + S)·0 = 0)
- Absorption: A + A·B = A, because A + A·B = A·(1 + B) = A·1 = A
- **De Morgan:** (A + B)′ = A′·B′ and (A·B)′ = A′ + B′. For more inputs: (A + B + C)′ = A′·B′·C′, and (A·B·C … X)′ = A′ + B′ + C′ + … + X′
- **Duality:** swap AND and OR to get another true rule. The dual of A + A·B = A is A·(A + B) = A (A·(A + B) = A·A + A·B = A + A·B = A).
- **Complement of an equation:** negate both sides. For the umbrella, U′ = (C′·(W + R))′ = C + W′·R′: "I won't take the umbrella if I go by car, or if the forecast is good and it is not raining".

**Gates.** Each operator in a circuit is a **gate**. A small circle means NOT: on the output of an AND it makes **NAND = (A·B)′**, on an OR it makes **NOR = (A + B)′**. Circles on the inputs alone do not make a new named function. NAND and NOR are the gates engineers build with, because they are the easiest to make from transistors (see module 1).

**NAND is complete:** a set of functions is complete if any Boolean function can be built from it, and NAND alone is enough. Logicians call NAND the Sheffer stroke.

@fig images/diagrams/theory/th-01-nand-everything.svg | NOT, AND, OR and XOR from NAND gates, and the 2-to-1 multiplexer

- **NOT:** tie both inputs together: (A·A)′ = A′.
- **AND:** NAND followed by a NAND used as NOT: ((A·B)′)′ = A·B.
- **OR:** invert both inputs with NANDs, then NAND them: (A′·B′)′ = A + B. Invert the output again for NOR.
- **Two NANDs in a chain** (B, C into the first, its output I and A into the second): X = (A·(B·C)′)′ = A′ + B·C.

@table A|B|C|I = (B·C)′|X = (A·I)′
0|0|0|1|1
0|0|1|1|1
0|1|0|1|1
0|1|1|0|1
1|0|0|1|0
1|0|1|1|0
1|1|0|1|0
1|1|1|0|1
@end

- **A 3-input NAND** cannot be made by chaining two 2-input NANDs, but (A·B·C)′ = (A·(B·C))′: AND B with C, then NAND the result with A.

**XOR.** A ⊕ B = A′·B + A·B′. Writing it with De Morgan needs five gates, but four NANDs are enough: C = (A·B)′, D = (A·C)′, E = (B·C)′, R = (D·E)′.

- Algebra: R = ((A·(A·B)′)′·(B·(A·B)′)′)′ = A·(A·B)′ + B·(A·B)′ = A·(A′ + B′) + B·(A′ + B′) = A·A′ + A·B′ + B·A′ + B·B′ = A·B′ + A′·B.
- Engineer's check: feed all four input pairs at once as columns. A = 0011, B = 0101 gives C = 1110, D = 1101, E = 1011, R = 0110, which is XOR.

**Every gate there is.** With one input there are only four possible gates: always 0, A, A′ and always 1. With two inputs there are sixteen (G0–G15). The useful ones:

@table A B|G0|G1|G6|G7|G8|G9|G14|G15
0 0|0|0|0|0|1|1|1|1
0 1|0|0|1|1|0|0|1|1
1 0|0|0|1|1|0|0|1|1
1 1|0|1|0|1|0|1|0|1
name|0|AND|XOR|OR|NOR|XNOR|NAND|1
@end

(G3 is A, G5 is B, G10 is B′ and G12 is A′; the rest have no common name.)

**Moving circles around.** Using De Morgan on a diagram: an OR is the same as a NAND with circles on both inputs, and an AND is the same as a NOR with circles on both inputs. Two circles on the same wire cancel. This is how a circuit of ANDs and ORs is redrawn with only NANDs and NORs, which are smaller and faster.

**Control and data.** A gate can also be read as a **controlled function**: with control C = 0 the output is 0, with C = 1 the output is A. That is just an AND gate. The **multiplexer** goes further: if C = 0, R = A; if C = 1, R = B. It is a digital switch, built from an inverter, two ANDs and an OR: **R = C′·A + C·B**.

<span class="bstage ic">Build with ICs</span>

All of these 14-pin chips have the same layout: gate 1 = pins 1, 2 → 3; gate 2 = pins 4, 5 → 6; GND = pin 7; gate 3 = pins 9, 10 → 8; gate 4 = pins 12, 13 → 11; VCC = pin 14.

@table Chip|Gates inside|Use it for
74LS00|4 × NAND|everything (the complete gate)
74LS08|4 × AND|AND
74LS32|4 × OR|OR
74LS86|4 × XOR|XOR, subtraction
74LS02|4 × NOR|NOR (different pins: outputs on 1, 4, 10, 13)
74LS04|6 × NOT|inverters (in 1 → out 2, 3 → 4, 5 → 6, 9 → 8, 11 → 10, 13 → 12)
@end

1. Put a 74LS00 on the board, power it, add the 0.1 µF capacitor.
2. **NOT:** join pins 1 and 2 to switch A; LED on pin 3.
3. **AND:** pin 3 into pins 4 and 5; switch B on pin 2; LED on pin 6 = A·B.
4. **OR:** switch A into pins 1 and 2, switch B into pins 4 and 5, then pins 3 and 6 into pins 9 and 10; LED on pin 8 = A + B.
5. **XOR from one 74LS00:** A on pins 1 and 4, B on pins 2 and 10; pin 3 (C) to pins 5 and 9; pins 6 (D) and 8 (E) into pins 12 and 13; LED on pin 11 = A ⊕ B. Check it against the 0110 column above.
6. **2-to-1 multiplexer:** use a 74LS157 (pin 1 = select C, pin 2 = A, pin 3 = B, pin 4 = R, pin 15 to 0 V, VCC 16, GND 8), or build R = C′·A + C·B from a 74LS04, 74LS08 and 74LS32.

<span class="bstage tr">Build with transistors</span>

1. Build NOT, AND and OR exactly as in Steps 15–19.
2. **NAND (2 transistors):** two BC547 in series (collector of the bottom one to the emitter of the top one), bottom emitter to GND, 1 kΩ from +5 V to the top collector (that node is the output), 10 kΩ base resistor on each input.
3. **NOR (2 transistors):** two BC547 in parallel (collectors joined as the output, emitters to GND), one 1 kΩ pull-up, 10 kΩ on each base.
4. **XOR (8 transistors):** four NAND blocks wired as in the figure, C, D and E being the three middle outputs.
5. **Multiplexer:** one NOT, two ANDs and one OR = 10 transistors, or three NANDs plus one NOT = 7 transistors (R = ((C′·A)′·(C·B)′)′).

## 3. Designing circuits with Karnaugh maps {#b-kmap}

<span class="bstage th">Theory</span>

**The opening problem of this lecture:** four inputs A, B, C, D and some select bits; build a circuit that outputs whichever one is selected. That is a 4-to-1 multiplexer, solved in module 10. The tool to design it, and every other circuit, is this lecture.

**Combinational circuit:** the variables on the right of the equations never appear on the left. R = (A + B)·C and P = (Q·S) + (T + C)′ are combinational; R = (A + R)·(T + C)′ is not (R depends on itself: that is feedback, module 4).

**Canonical forms** are standard shapes for an equation. They show whether two expressions are equal and are the starting point for the smallest circuit.

- **Minterm:** an AND term containing **every** input, plain or inverted. For A, B, C: A·B·C, A·B′·C′, A′·B·C are minterms; B′·C′ is not.
- **Canonical minterm form (sum of products):** an OR of minterms, e.g. R = A·B·C + A·B′·C′ + A′·B·C. (R = B·C + B′ + A′·B·C is a valid equation, but not canonical.)
- **Canonical maxterm form (product of sums):** the dual: an AND of OR terms, each with every variable, e.g. R = (A′ + B + C)·(A′ + B′ + C′)·(A′ + B + C).
- A minterm is 1 for exactly one input row: A′·B·C = 1 only when A = 0, B = 1, C = 1.

**The majority vote** (output 1 when two or more inputs are 1):

@table A|B|C|R|minterm (rows with 1)|maxterm (rows with 0)
0|0|0|0| |A+B+C
0|0|1|0| |A+B+C′
0|1|0|0| |A+B′+C
0|1|1|1|A′·B·C|
1|0|0|0| |A′+B+C
1|0|1|1|A·B′·C|
1|1|0|1|A·B·C′|
1|1|1|1|A·B·C|
@end

- Minterm form: OR the minterms of the 1 rows: **X = A′·B·C + A·B′·C + A·B·C′ + A·B·C**.
- Maxterm form: AND the maxterms of the 0 rows (use the plain variable where the input is 0 and the inverted one where it is 1): **X = (A + B + C)·(A + B + C′)·(A + B′ + C)·(A′ + B + C)**.

**Getting a canonical form from an equation (augmentation):** multiply in a missing variable using (A + A′) = 1. For X = B·C + A′·B·C: X = (A + A′)·B·C + A′·B·C = A·B·C + A′·B·C + A′·B·C.

**From a circuit:** for a circuit whose output is R = A′·(B′ + C·(A + B)): R = A′·B′ + A′·C·A + A′·C·B = A′·B′ + A′·C·B = A′·B′·(C + C′) + A′·C·B = **A′·B′·C + A′·B′·C′ + A′·C·B**. Canonical forms are not the smallest circuits, but a computer can make them automatically.

**Minimising by algebra.** The majority vote factorises to A′·B·C + A·B′·C + A·B and seems stuck. The trick is to repeat a term (X + X = X): add A·B·C twice more, then X = (A′ + A)·B·C + (B′ + B)·A·C + (C′ + C)·A·B = **B·C + A·C + A·B**. Spotting tricks like this is hard, so we use a picture instead.

@fig images/diagrams/theory/th-04-karnaugh-maps.svg | Karnaugh maps: circling 1s gives the shortest terms

**Karnaugh maps.** A Karnaugh map is a truth table drawn so that neighbouring cells differ in only one variable (columns in the order 00, 01, 11, 10). A group of neighbouring 1s is one short term, because the variable that changes inside the group drops out.

- Majority vote (rows A, columns BC): A = 0 row: 0 0 1 0; A = 1 row: 0 1 1 1. The column BC = 11 gives **B·C**, and the two pairs in the A = 1 row give **A·C** and **A·B**.
- Another map, A = 0 row 0 0 1 1 and A = 1 row 0 1 1 0: the top pair gives **A′·B** and the bottom pair **A·C**.
- Two-input OR (A = 0 row: 0 1; A = 1 row: 1 1): the bottom row is the term **A**, the right column is the term **B**: R = A + B.
- The bigger the group, the smaller the term. In this 4-input map the circles are **A** (bottom two rows), **C′·D** (column 01), **A′·B′·C** and the single cell **A′·B·C·D′**:

@table AB / CD|00|01|11|10
00|0|1|1|1
01|0|1|0|1
11|1|1|1|1
10|1|1|1|1
@end

**Rules for circles:** only 1s inside; each side 1, 2 or 4 cells (never 3); as big as possible; opposite edges of the map are neighbours (it wraps round), and other cycle orders such as 01 11 10 00 also keep the neighbour rule.

**Exercise from the lecture, the 4-input majority circuit** (1 when at least two of A, B, C, D are 1; this is the map given):

@table AB / CD|00|01|11|10
00|0|0|1|0
01|0|1|1|1
11|1|1|1|1
10|0|1|1|1
@end

Answer: **X = A·B + A·C + A·D + B·C + B·D + C·D**.

**Don't cares.** If some inputs can never happen, mark them X and use them as 1 or 0, whichever makes bigger circles. With inputs 0000 and 0100 impossible in the map above, the X at AB = 01, CD = 00 joins the whole row 01 with row 11 into one group, **B**: **X = A·D + A·C + B + C·D**.

**Designing a circuit — the full method.** Write the description as a truth table, then either OR the minterms of the 1s or AND the maxterms of the 0s; both always work and the answer is not unique.

Example: R = ((A·B)′)′ + (A·B)′·C (a NAND, an inverter, an AND and an OR):

@table A|B|C|R
0|0|0|0
0|0|1|1
0|1|0|0
0|1|1|1
1|0|0|0
1|0|1|1
1|1|0|1
1|1|1|1
@end

- By minterms: R = A′·B′·C + A′·B·C + A·B′·C + A·B·C′ + A·B·C.
- By maxterms: R = (A + B + C)·(A + B′ + C)·(A′ + B + C).
- A **programmable gate array** builds the canonical form directly (one AND per minterm, programmable links into one OR). Quick for prototypes, but not small or fast.
- **Karnaugh map** (rows A, columns BC: A = 0: 0 1 1 0; A = 1: 0 1 1 1): the 2×2 block gives **C** and the pair in the bottom row gives **A·B**, so **R = C + A·B**: one AND and one OR. Circling the zeros instead gives R = (B + C)·(A + C), which is not as small here.

**Design example: a controlled AND/OR.** A and B are data, C is control: C = 0 gives R = A·B, C = 1 gives R = A + B.

@table C|A|B|R
0|0|0|0
0|0|1|0
0|1|0|0
0|1|1|1
1|0|0|0
1|0|1|1
1|1|0|1
1|1|1|1
@end

The map (rows C: C = 0: 0 0 1 0; C = 1: 0 1 1 1) gives **R = B·C + A·B + A·C**, which factorises to **R = B·C + A·(B + C)**. With maxterms the answer is R = (A + B)·(A + C)·(B + C) (worked here; the lecture leaves it as a problem).

**Making it smaller with NAND.** Nominal gate sizes:

@table Gate|Size
inverter|3
NAND, NOR|4
AND, OR|6
XOR, XNOR|8
@end

Apply De Morgan to the last OR (it becomes a NAND with circles on its inputs), then move those circles back onto the two ANDs, which become NANDs. The circuit B, C → OR; A and that → NAND; B, C → NAND; both → NAND shrinks from **24 to 18**.

**Testing.** A circuit can be wrong for only a few inputs. Intel's 1993 Pentium gave 4195835 × 3145727 ÷ 3145727 = **4195579** instead of 4195835, and the chip had to be withdrawn. Large circuits cannot be tested with every input, so designers simulate before building, test afterwards, and use formal methods (abstraction, simulation equivalence, bounded model checking); Intel's Core i7 execution unit was checked that way.

<span class="bstage ic">Build with ICs</span>

**The majority voter, X = A·B + A·C + B·C, with NANDs only:**

1. 74LS00: gate 1 = A, B (pins 1, 2 → 3); gate 2 = A, C (pins 4, 5 → 6); gate 3 = B, C (pins 9, 10 → 8).
2. 74LS10 (three 3-input NANDs): pins 3, 4, 5 take pins 3, 6, 8 of the 74LS00; output on pin 6. (74LS10 gate 1 is pins 1, 2, 13 → 12, gate 2 is pins 3, 4, 5 → 6.)
3. LED on pin 6. Try all 8 rows of the table.

**The controlled AND/OR, R = B·C + A·(B + C):** a 74LS32 for B + C, then a 74LS00 for the three NANDs of the 18-size circuit.

<span class="bstage tr">Build with transistors</span>

- Majority voter: three 2-input NANDs (6 transistors) and one 3-input NAND (3 transistors in series) = **9 transistors**.
- Controlled AND/OR: one OR (3 transistors) and three NANDs (6) = **9 transistors**.

## 4. Feedback and latches: the first memory {#b-latch}

<span class="bstage th">Theory</span>

**Feeding an output back.** Take a NAND with inputs A and R and connect its output R back to its own input. Logically R = (R·A)′, and with A = 1 that is R = R′: impossible in Boolean algebra. The **switch-and-delay model** explains it: the gate is Boolean algebra plus a delay. With A = 1 and R = 1 the gate sees 11, waits, outputs 0; then it sees 10, waits, outputs 1… it **oscillates**. With A = 1 it is just an inverter feeding itself.

**Analysing feedback.** Name every input and gate output, then make a table: all combinations NOW, and the gate outputs NEXT (one delay later).

@table NOW A R|NEXT A R
0 0|0 1
0 1|0 1
1 0|1 1
1 1|1 0
@end

00 goes to 01 and stays (stable); 10 and 11 swap back and forth for ever.

**Two cross-coupled NANDs**, S = (A·R)′ and R = (S·B)′, have four variables and sixteen states:

@table NOW A B S R|NEXT A B S R|
0 0 0 0|0 0 1 1|
0 0 0 1|0 0 1 1|
0 0 1 0|0 0 1 1|
0 0 1 1|0 0 1 1|stable
0 1 0 0|0 1 1 1|
0 1 0 1|0 1 1 1|
0 1 1 0|0 1 1 0|stable
0 1 1 1|0 1 1 0|
1 0 0 0|1 0 1 1|
1 0 0 1|1 0 0 1|stable
1 0 1 0|1 0 1 1|
1 0 1 1|1 0 0 1|
1 1 0 0|1 1 1 1|
1 1 0 1|1 1 0 1|stable
1 1 1 0|1 1 1 0|stable
1 1 1 1|1 1 0 0|
@end

So input 00 gives output 11, 01 gives 10, 10 gives 01, and 11 either **holds** the last value or oscillates.

@fig images/diagrams/theory/th-06-latches.svg | SR latch, D latch and master–slave D flip-flop

**The SR flip-flop (latch).** Two NANDs: S and Q go into one (output P), R and P into the other (output Q).

@table S|R|P|Q
0|0|1|1
0|1|1|0
1|0|0|1
1|1|?|?
@end

For S = R = 1 the output depends on what it was just before:

@table S|R|P now|Q now|P next|Q next|
1|1|0|0|1|1|unstable
1|1|0|1|0|1|stable
1|1|1|0|1|0|stable
1|1|1|1|0|0|unstable
@end

- In theory the two unstable states could swap for ever; in practice the two gates have slightly different delays, so it falls into a stable state, but **we don't know which**.
- At switch-on with S = R = 1, Q is unknown until a pulse on R (or S) sets it.
- **As memory:** two stable states = one bit. S = 1, R = 0 sets **Q = 1**; S = 0, R = 1 sets **Q = 0**; S = R = 1 holds. Avoid S = R = 0 (then P and Q are both 1). The output depends on the **order** of the inputs in time: this is a **sequential** circuit.

**The D latch.** Setting and resetting is awkward; it is easier to store **the value of an input D**. Add an inverter and two NANDs in front of the SR latch: S = (D′·Latch)′ and R = (D·Latch)′.

- Latch = 1: S = D, R = D′, so **Q = D** (Q follows D).
- Latch = 0: S = R = 1, so Q **holds**.

**Worked exercise from the lecture:** D = 101010100, Latch = 111000111. Answer: **Q = 101111100**, **Q′ = 010000011**. While the latch is 0 (positions 4–6) Q keeps the value D had when the latch fell, which was 1. The stored value is the value of D **at the moment the latch goes from 1 to 0**; while the latch is 1, every change of D gets through, which is a problem for a computer.

@anim-dff

<span class="bstage ic">Build with ICs</span>

1. **SR latch from one 74LS00:** gate 1 inputs pins 1 (S) and 2; gate 2 inputs pins 4 and 5 (R). Join pin 3 (P) to pin 5, and pin 6 (Q) to pin 2. Switches with 10 kΩ pull-ups on pins 1 and 4 (so released = 1), LEDs on pins 3 and 6. Press S (make it 0): Q goes 1. Press R: Q goes 0. Release both: it remembers.
2. **The same with NOR (74LS02),** as in the Step by step section: active-high S and R instead.
3. **D latch:** add a 74LS04 for D′ and use the other two NANDs of the 74LS00 for the input gates (pins 9, 10 → 8 and 12, 13 → 11). Or use a **74LS75** (four D latches: data 1D pin 2, 2D pin 3, 3D pin 6, 4D pin 7; latch enables C1-2 pin 13 and C3-4 pin 4; outputs 1Q pin 16, 2Q pin 15, 3Q pin 11, 4Q pin 9; **VCC pin 5, GND pin 12**).
4. Repeat the lecture exercise: set D and Latch to each column of 101010100 / 111000111 and write down Q.

<span class="bstage tr">Build with transistors</span>

- SR latch: two NAND blocks (2 transistors each) cross-coupled = **4 transistors**.
- D latch: one NOT + four NANDs = **9 transistors**.
- Watch out for start-up: your LEDs may come up in either state, exactly as the lecture says.

## 5. Flip-flops: change only on the clock edge {#b-flipflop}

<span class="bstage th">Theory</span>

**Edge triggering.** An edge-triggered circuit copies D to Q only when the control input changes (0→1 or 1→0, chosen by design). The control input is then called the **clock**. Two D latches make one: the clock drives the first (the **master**) and the inverted clock drives the second (the **slave**). The master's Q is the slave's D.

**Worked example from the lecture:** Clock = 00011100 (inverted 11100011), D = 10110110. The master gives Q1 = 00010111 and the output is **Q = 00000011**.

**Clocks** are square waves that keep a whole circuit in step: every event starts on a clock edge (in the lecture, the downward edge).

**Flip-flops as state machines.** A flip-flop has two states and changes only on the clock edge, so it can be drawn as a finite state machine.

- **D type:** state 0 stays on input 0 and goes to 1 on input 1; state 1 stays on 1 and goes to 0 on 0. In short, Q after the edge = D before it (Qt = Dt−1).
- **T (toggle) type:** two ANDs (T, clock, and Q or Q′) in front of a cross-coupled NOR pair.

@table Q|T|Q next
0|0|0
0|1|1
1|0|1
1|1|0
@end

With the clock at 0 nothing changes; on the clock, T = 1 flips Q (Q next = Q′).

- **JK type:** J with clock and Q′, K with clock and Q, into two ANDs, then a cross-coupled NOR pair.

@table Q|J|K|Q next
0|0|0|0
0|0|1|0
0|1|0|1
0|1|1|1
1|0|0|1
1|0|1|0
1|1|0|1
1|1|1|0
@end

So JK = 00 holds, 01 resets, 10 sets and 11 toggles. It has two inputs but still only two states.

**The 6-NAND rising-edge D flip-flop** (the one inside a 74LS74): two input latches feed an output SR latch. Stepping through the lecture's example, with the four inner NAND outputs listed top to bottom:

@table Clock|D|Inner nodes|Q
0|1|1, 1, 1, 0|unknown
0|0|0, 1, 1, 1|unknown
0 → 1|0|0, 1, 0, 1|0
1|0 → 1|0, 1, 0, 1|0 (the change of D is ignored)
0|1|1, 1, 1, 0|0 (held)
0 → 1|1|1, 0, 1, 0|1
@end

Extra **PRESET** and **CLEAR** inputs force Q to 1 or 0 whatever D is.

<span class="bstage ic">Build with ICs</span>

1. **74LS74** (two rising-edge D flip-flops): flip-flop 1 = CLR pin 1, D pin 2, CLK pin 3, PRE pin 4, Q pin 5, Q′ pin 6; flip-flop 2 = Q′ pin 8, Q pin 9, PRE pin 10, CLK pin 11, D pin 12, CLR pin 13. Tie PRE and CLR to +5 V (they are active low).
2. Put the single-step clock from Part 3 (the monostable 555) on pin 3 and a switch on pin 2. Q changes only when you press the step button. Now flip D with the clock high: nothing happens. Compare with the 74LS75 latch from module 4.
3. **Divide by 2:** join Q′ (pin 6) to D (pin 2). The LED on Q blinks at half the clock speed.
4. **JK and T:** 74LS76 (VCC pin 5, GND pin 13; flip-flop 1: CLK 1, PRE 2, CLR 3, J 4, K 16, Q 15, Q′ 14). Join J and K for a T flip-flop.

<span class="bstage tr">Build with transistors</span>

- Master–slave D flip-flop: two D latches (9 transistors each) + one NOT for the inverted clock = **19 transistors**.
- T flip-flop: add the feedback ANDs from the lecture's diagram, or simply wire a D flip-flop with Q′ back to D.
- Build one, test it with the step button, then copy it: four of them make a 4-bit register (module 9).

## 6. Counters and state machines {#b-counters}

<span class="bstage th">Theory</span>

**Synchronous digital systems.** A D flip-flop is a one-bit memory that can be read at any time and written only on a clock edge. It is the simplest **synchronous** system: two states, changed by one clock. A **sequential** circuit goes through a series of states controlled by its inputs (like a watch counting seconds); a **synchronous** one changes state only at clock edges. All synchronous circuits are sequential, but not all sequential circuits are synchronous.

@fig images/diagrams/theory/th-07-synchronous-counters.svg | The general model, a 2-bit counter and the 3-bit controlled counter

**The general model:** the inputs and the current state go into the **state sequencing logic**, which drives the D inputs of a bank of flip-flops on one clock; the state and inputs go into the **output logic**. Both logic blocks are combinational, so everything from modules 2–3 applies.

**Binary counters** have only a clock and no inputs; the flip-flop outputs are the outputs. A 2-bit counter has four states (00, 01, 10, 11) and six different complete counting orders (0⇒1⇒2⇒3⇒0, 0⇒1⇒3⇒2⇒0, 0⇒2⇒3⇒1⇒0, 0⇒2⇒1⇒3⇒0, 0⇒3⇒1⇒2⇒0, 0⇒3⇒2⇒1⇒0), and more if some states are left out.

**Designing the 2-bit up counter.** For D flip-flops the value after the clock is the D value before it, so the **transition table** is an ordinary truth table:

@table Q1 now|Q2 now|D1 (next)|D2 (next)
0|0|0|1
0|1|1|0
1|0|1|1
1|1|0|0
@end

From the maps: **D1 = Q1′·Q2 + Q1·Q2′ = Q1 ⊕ Q2** and **D2 = Q2′**. The lecture also sets a 0–9 counter as an exercise (design the transition table, then the circuit).

**A 3-bit controlled counter.** Input C, outputs Q1 Q2 Q3. C = 0: count up through the even numbers 0 → 2 → 4 → 6 → 0. C = 1: count down through the odd numbers 0 → 7 → 5 → 3 → 1 → 0. Transitions not in the specification can either be chosen for safety, or treated as **don't cares** to get the smallest circuit and then checked. The lecture takes the second route.

@table C|Q1 Q2 Q3|D1 D2 D3|D1 D2 D3 after choosing X|state → next
0|000|010|010|0 → 2
0|001|XXX|000|1 → 0
0|010|100|100|2 → 4
0|011|XXX|100|3 → 4
0|100|110|110|4 → 6
0|101|XXX|110|5 → 6
0|110|000|000|6 → 0
0|111|XXX|000|7 → 0
1|000|111|111|0 → 7
1|001|000|000|1 → 0
1|010|XXX|101|2 → 5
1|011|001|001|3 → 1
1|100|XXX|111|4 → 7
1|101|011|011|5 → 3
1|110|XXX|101|6 → 5
1|111|101|101|7 → 5
@end

A don't care inside a circle becomes 1; outside every circle it becomes 0. The maps (rows C Q1, columns Q2 Q3) give:

- **D1 = C′·Q1′·Q2 + C′·Q1·Q2′ + C·Q3′ + C·Q1·Q2 = C′·(Q1 ⊕ Q2) + C·(Q1·Q2 + Q3′)**
- **D2 = Q2′·Q3′ + Q1·Q2′ = Q2′·(Q1 + Q3′)**
- **D3 = C·Q2 + C·Q3′ + C·Q1 = C·((Q1 + Q3′) + Q2)**

The term Q1 + Q3′ is shared by D2 and D3, so it is built once. The last column shows that every unused state joins the right loop: with C = 0, states 1, 3, 5 and 7 fall into the even cycle; with C = 1, states 2, 4 and 6 fall into the odd cycle.

@anim-counter3

**Case study: traffic lights.** A crossing has lights R1, A1, G1 (north–south) and R2, A2, G2 (east–west), one input J (1 = quiet junction, 0 = busy) and a clock.

- Quiet: Red/Green → Red/Amber → Green/Red → Amber/Red, repeat.
- Busy: Red/Green → Red/Amber → Red/Red → Green/Red → Amber/Red → Red/Red, repeat.

Design steps: make it a synchronous state machine and count the states; draw the state diagram; choose the number of flip-flops; give each state a binary code and write the transition table; minimise; design the output logic. It is a **Moore machine**: the outputs depend only on the state, one state per light pattern.

@table State|R1|A1|G1|R2|A2|G2
1|1|0|0|0|0|1
2|1|0|0|0|1|0
3|1|0|0|1|0|0
4|0|0|1|1|0|0
5|0|1|0|1|0|0
6|1|0|0|1|0|0
@end

States 3 and 6 look the same (all red) but cannot be merged: they sit in different places in the sequence. The quiet junction skips them. Transitions: 1 → 2 always; 2 → 3 (J = 0) or 4 (J = 1); 3 → 4; 4 → 5 always; 5 → 6 (J = 0) or 1 (J = 1); 6 → 1.

@fig images/diagrams/theory/th-08-traffic-lights.svg | Traffic light state diagram, the two state codes and the final equations

**First state code** (three D flip-flops, chosen to put as many 1s in the maps as possible, so 000 and 001 are left unused): 1 = 010, 2 = 011, 3 = 100, 4 = 101, 5 = 110, 6 = 111.

@table J|Q1 Q2 Q3|D1 D2 D3
0|000|XXX
0|001|XXX
0|010|011
0|011|100
0|100|101
0|101|110
0|110|111
0|111|010
1|000|XXX
1|001|XXX
1|010|011
1|011|101
1|100|XXX
1|101|110
1|110|010
1|111|XXX
@end

Minimised: **D1 = Q2′ + Q3·Q1′ + J′·Q1·Q3′**, **D2 = Q1·Q3 + Q2·Q3′**, **D3 = J′·Q3′ + J·Q1′**.

**Checking the don't cares** shows a disaster: with J = 1, the row Q1 Q2 Q3 = 100 now gives 100, so the lights **can get stuck in state 3**. (The other choices: J = 0: 000 → 101, 001 → 100; J = 1: 000 → 101, 001 → 101, 111 → 010.) The fix is to make D3 = 1 on that row with one more circle: **D3 = J′·Q3′ + J·Q1′ + Q2′·Q3′**.

Output logic with the first code: **R1 = Q1′ + Q2′·Q3′ + Q2·Q3, A1 = Q1·Q2·Q3′, G1 = Q2′·Q3, R2 = Q1, A2 = Q1′·Q3, G2 = Q1′·Q3′**. Terms that appear twice (Q1·Q3′, Q1′·Q3, Q2·Q3′, Q2′·Q3′) are built once.

**Second state code: make the outputs easy.** Choose Q1 = R1 and Q2 = R2: 1 = 100, 2 = 101, 3 = 111, 4 = 011, 5 = 010, 6 = 110 (7 = 000 and 8 = 001 unused).

- Outputs: **R1 = Q1, A1 = Q1′·Q3′, G1 = Q1′·Q3, R2 = Q2, A2 = Q2′·Q3, G2 = Q2′·Q3′**.
- Sequencing: **D1 = J′·Q2′ + Q3′, D2 = J′·Q1′ + Q3, D3 = Q2′ + Q1·Q3**.
- Check: J = 0: 1→2, 2→3, 3→4, 4→5, 5→6, 6→1, 7→3, 8→3. J = 1: 1→2, 2→4, 3→4, 4→5, 5→1, 6→1, 7→2, 8→4. It works in every case.

@anim-traffic

<span class="bstage ic">Build with ICs</span>

1. **2-bit counter:** one 74LS74 (two D flip-flops) and one 74LS86. XOR Q1 (pin 5) with Q2 (pin 9) on pins 1, 2 → 3, and feed pin 3 into D1 (pin 2). Join Q2′ (pin 8) to D2 (pin 12). Both clocks (pins 3 and 11) to the clock module. LEDs on pins 5 and 9 count 00, 01, 10, 11.
2. **Traffic lights (second code):** two 74LS74 (three flip-flops used), one 74LS04 (J′, Q1′, Q2′, Q3′ are free from the Q′ pins, so only J′ needs an inverter), one 74LS08 for the AND terms and one 74LS32 for the ORs. Six LEDs (red, amber, green × 2) on R1 = Q1, R2 = Q2 and the four AND outputs. Use the 555 clock at about 1 Hz.

<span class="bstage tr">Build with transistors</span>

- 2-bit counter: two D flip-flops (2 × 19) + one XOR (8) = **46 transistors**.
- Traffic lights: three D flip-flops (57) + the gates for six two-term equations (about 40) ≈ **100 transistors**. Build and test one flip-flop at a time.

## 7. The adder: arithmetic from gates {#b-adder}

<span class="bstage th">Theory</span>

**Adding one bit (half adder):**

@table A|B|SUM|CARRY
0|0|0|0
0|1|1|0
1|0|1|0
1|1|0|1
@end

From the minterms: SUM = A′·B + A·B′ = **A ⊕ B** and **CARRY = A·B**. One XOR and one AND.

**Adding three bits (full adder).** To add longer numbers each column must also add the carry from the column before:

@table A|B|Cin|SUM|Cout
0|0|0|0|0
0|0|1|1|0
0|1|0|1|0
0|1|1|0|1
1|0|0|1|0
1|0|1|0|1
1|1|0|0|1
1|1|1|1|1
@end

- SUM = A′·B′·C + A′·B·C′ + A·B′·C′ + A·B·C = A′·(B ⊕ C) + A·(B ⊕ C)′ = **A ⊕ B ⊕ C**
- Cout = A′·B·C + A·B′·C + A·B·C′ + A·B·C = **C·(A ⊕ B) + A·B**

Circuit: A ⊕ B, then ⊕ Cin gives S; (A ⊕ B)·Cin OR A·B gives Cout.

@fig images/diagrams/theory/th-05-arithmetic.svg | Full adder, subtraction with the adder, and the 2-bit multiplier

**Subtraction** uses borrow and payback. For A − B with borrow-in P:

@table A|B|P|DIFFERENCE|BORROW
0|0|0|0|0
0|0|1|1|1
0|1|0|1|1
0|1|1|0|1
1|0|0|1|0
1|0|1|0|0
1|1|0|0|0
1|1|1|1|1
@end

- **DIFFERENCE = A ⊕ B ⊕ P** (the same as the sum!)
- **BORROW = B·P + A′·(B + P) = B·P + A′·(B ⊕ P)**: B + P can become B ⊕ P because the case B = P = 1 is already covered by B·P, and that saves a gate.
- **Exercise from the lecture: 11001 − 10110.** Answer: 25 − 22 = 3 = **00011**.

**Two's complement.** A − B = A + (two's complement of B), and the two's complement is "flip every bit and add 1". So an adder can subtract: put inverters on B and set **Cin = 1** for the +1. That is why adders always have a carry in.

**Multiplication.** Long multiplication in decimal: 21 × 34 = 600 + 30 + 80 + 4 = **714**. In binary, multiplying two digits is just AND, and multiplying by 2 is a shift left:

@math a1a0 × b1b0 = (a1·b1) shifted 2 + (a0·b1) shifted 1 + (a1·b0) shifted 1 + a0·b0

- **2-bit multiplier:** four ANDs make A1·B1, A0·B1, A1·B0, A0·B0. A0·B0 is op0. A0·B1 + A1·B0 go into a half adder: its sum is op1 and its carry goes into a second half adder with A1·B1, giving op2 (sum) and op3 (carry). The shifts are just wiring.
- **4-bit multiplier:** write the numbers as pq × rs, where each letter is 2 bits: pq × rs = p·r × 4² + (p·s + q·r) × 4 + q·s. Four 2-bit multipliers and three 4-bit adders, wired for the shifts. Then 8 bits from four 4-bit multipliers and three 8-bit adders, and so on. This works for unsigned numbers only.
- **Division** was done step by step with shifts and subtractions in older computers; combinational dividers exist but are complex.

<span class="bstage ic">Build with ICs</span>

1. **Half adder:** 74LS86 gate 1 (pins 1, 2 → 3) = SUM, 74LS08 gate 1 (pins 1, 2 → 3) = CARRY.
2. **Full adder:** 74LS86 gates 1 and 2 (A, B → pin 3; pin 3 and Cin → pins 4, 5 → 6 = S), 74LS08 gates 1 and 2 (pin 3 of the XOR with Cin; A with B), 74LS32 gate 1 for Cout. Check all 8 rows.
3. **11001 − 10110:** do it on paper with the borrow table, then with the two's-complement trick in module 8.

<span class="bstage tr">Build with transistors</span>

- Half adder: XOR (8) + AND (3) = **11 transistors**.
- Full adder: nine NANDs = **18 transistors** (the NAND-only full adder: four NANDs make A ⊕ B, four more make (A ⊕ B) ⊕ Cin, and the ninth NANDs the two "carry" NAND outputs together). Build bit 0 first and test all eight rows.

## 8. The 4-bit adder and subtractor {#b-4bit}

<span class="bstage th">Theory</span>

**n-bit adder.** Chain the stages: each Cout feeds the next Cin. Bit 0 could be a half adder, but usually every stage is a full adder with a **carry in** on bit 0. That lets you build big adders from small ones (four 8-bit adders make a 32-bit adder) and use the carry in for other jobs such as the +1 of subtraction. This is the **ripple-through carry** adder: the carry ripples from bit 0 up. Faster designs (look-ahead carry) exist.

@fig images/diagrams/architecture/arch-1-full-adder-and-ripple-adder.svg | Full adders chained into a 4-bit ripple-carry adder

**Serial adder:** if the numbers arrive one bit at a time, least significant first, one full adder is enough. Its carry out goes into a D flip-flop whose output is the next bit's carry in.

**Subtractor:** built exactly like the adder, one full subtractor per bit, the borrow rippling up. Or: invert B and set Cin = 1.

**Add–subtract circuit (the first taste of an ALU):** a 4-bit subtractor and a 4-bit adder both get A, B and Cin. Two multiplexers, controlled by one **Add/Subtract** line, pick the result: S = 0 picks the subtractor (result and borrow), S = 1 picks the adder (sum and carry).

<span class="bstage ic">Build with ICs</span>

1. **74LS283** (4-bit full adder): VCC pin 16, GND pin 8. A1–A4 on pins 5, 3, 14, 12; B1–B4 on pins 6, 2, 15, 11; carry in C0 on pin 7; sums Σ1–Σ4 on pins 4, 1, 13, 10; carry out C4 on pin 9.
2. Test: 0101 + 0011 = 1000.
3. **Add and subtract with one switch:** put a 74LS86 between the B switches and the B inputs. Join one input of each XOR to a SUB switch, and also wire SUB to pin 7 (C0). SUB = 0: A + B. SUB = 1: B is flipped and 1 is added, so the chip computes A − B. Check 5 − 3 = 2 (0101 − 0011 = 0010, carry out 1 means "no borrow").
4. **8 bits:** two 74LS283, pin 9 of the low one to pin 7 of the high one.

<span class="bstage tr">Build with transistors</span>

- 4-bit adder: four full adders = **72 transistors**, Cout of each to Cin of the next.
- Adder–subtractor: add four XOR blocks (32 transistors) on the B inputs.
- Build and test one bit at a time, exactly like the Step by step section.
