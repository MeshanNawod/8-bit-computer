## Every logic gate {#lab-gates}

Steps 15–19 built NOT, AND, OR, NAND and NOR from transistors. Here are all eight basic gates side by side, with the 74-series chip that contains each one. XOR is the new one to notice: it is the heart of every adder.

@lab-gates

## Potentiometer circuits {#lab-pots}

A potentiometer is a resistor with a knob (Step 25). Turn the knobs below to see what one does in four different circuits from this guide.

@lab-pot555
@lab-pottransistor
@lab-potled
@lab-divider

## Latches and flip-flops {#lab-latches}

Feed a gate's output back into its own input and the circuit can **remember** (Step 1, layer 4). This is the next part of the series. Every type of latch and flip-flop is here to try before we build them: first from transistors and gates, then with chips.

@lab-latches

**From latch to register:** a gated D latch fixes the SR latch's invalid state, and an edge-triggered D flip-flop only listens at the instant the clock rises. Eight D flip-flops sharing one clock make an 8-bit **register**, the memory inside the computer (74LS173).

## Adders {#lab-adders}

After memory comes arithmetic. A half adder adds two bits, a full adder adds a carry too, and four full adders in a row make a 4-bit adder.

@lab-half
@lab-adder4

## What's next: the build plan {#roadmap}

Every module is built **twice**: first with a chip, to see it work, then from transistors, to see how it works inside.

@table Order|Module|Built with|Status
1|Transistor switch|BC547, BC557|**Done**
2|Logic gates: NOT, AND, OR, NAND, NOR|Transistors|**Done**
3|Clock: astable, monostable, bistable, halt|3 × 555, 74LS04/08/32|**Done**
4|Latches and flip-flops: SR, D, JK, T|Transistors and gates, then 74LS00/02, 74LS75, 74LS74, 74LS76|Next
5|4-bit adder|74LS283 chip|Planned
6|4-bit adder|Transistors only|Planned
7|XOR gate and subtraction (two's complement)|74LS86, then transistors|Planned
8|8-bit register|74LS173 × 2, 74LS245|Planned
9|8-bit ALU|74LS283 × 2, 74LS86 × 2|Planned
10|RAM and program counter|74LS189, 74LS161|Planned
11|Output display and control logic|28C16 EEPROMs|Planned
@end

Each new module will be added to the Instructable and to this site, with Tinkercad simulations, photos of the real breadboard and the calculations.
