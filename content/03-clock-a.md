## Step 20: The Clock: the Heartbeat of the Computer {#step-20}
@img images/diagrams/clock/clock-1-drummer-march-past.svg | The clock is the drummer of a march past

**Level 1: The simple idea (a march past)**

Picture a march past on Independence Day. Hundreds of soldiers march, and every single one puts their left foot down at exactly the same moment. How? **They all follow the drummer.**

- **BOOM:** everyone steps with the LEFT foot.
- **tap:** everyone steps with the RIGHT foot.
- Nobody steps early, and nobody steps late. Nobody even decides *when* to step; the drum decides for them.

A computer works the same way. It has many parts: registers, an adder, memory and a counter. They all have to move together. The part that plays the drum is called the **clock**.

**Level 2: What the clock actually is**

The clock is just a wire that keeps switching between **HIGH (1, about 5 V)** and **LOW (0, about 0 V)**, over and over: LEFT-RIGHT-LEFT-RIGHT. Drawn on paper, it looks like a row of square steps, so it's called a **square wave**.

- **Rising edge (↑):** the instant the clock jumps from LOW to HIGH. This is the **BOOM**, the moment things happen.
- **Falling edge (↓):** the instant it drops from HIGH to LOW. This is the **tap**.
- **One clock cycle (period, T):** the time from one BOOM to the next.
- **Frequency (f):** how many BOOMs per second, measured in **hertz (Hz)**. f = 1 ÷ T.
- 1 Hz = one step per second. You can watch it happen.
- A modern laptop runs at about 3 GHz, which is 3,000,000,000 steps per second.

@clockwave

**Level 3: Why a computer needs a drummer at all**

Logic gates are not instant. When an input changes, it takes a tiny moment for the output to change. This is called the **propagation delay**: a few nanoseconds per transistor or chip.

In an adder, the signal passes through many gates one after another, so the delays add up. While this is happening, the output is **messy**: wrong values flicker on the wires for a moment before the correct answer appears. We call this **settling**.

Without a clock, the next part of the computer would grab the answer while it's still messy. The clock solves this:

- **Between beats:** the logic works out the next answer and settles. This is the soldier lifting their foot and getting it ready.
- **On the beat (rising edge):** every register **grabs** the settled answer at the same instant. The foot comes down.

In the diagram, the program counter only changes on each BOOM: 0, 1, 2, 3, 4. Between beats it holds its value, even while the logic around it is busy.

**Level 4: Who listens to the drum?**

Not everything uses the clock:

- **Logic gates (AND, OR, NOT, the adder)** don't listen to the clock at all. They react straight away to their inputs. This is called **combinational logic**.
- **Memory parts (flip-flops and registers)** only change on the rising edge. This is called **sequential logic**.
- A **D flip-flop** is the simplest one. On every rising edge, it copies its input (D) to its output (Q) and then holds it until the next edge, ignoring all the messiness in between.
- A **register** is just 8 flip-flops side by side, sharing one clock wire.

So the computer is a loop: **registers → logic → registers → logic…**, with the clock saying "now!" at every step.

**Level 5: How fast can the drummer play?**

If the drummer speeds up too much, the soldiers can't get their foot ready in time and they **trip**. In a computer:

- The clock period must be **longer than the slowest path through the logic**. That slowest path is called the **critical path**.
- The input to a flip-flop must also stay steady for a short time **before** the edge (**setup time**) and **after** it (**hold time**). That's the soldier's foot being in position slightly before the BOOM.
- If the clock is too fast, the register grabs a **half-finished, wrong value**. Overclocked computers crash for exactly this reason.

This is also why our breadboard computer runs slowly, from a few hertz up to a few hundred hertz. Long wires and many chips add delay. More importantly, a slow clock lets you **watch every single step with LEDs**.

**Level 6: Deeper details**

- **Clock skew:** in a big parade, soldiers at the back hear the drum a moment later than those at the front. In a chip, the clock reaches some registers slightly later than others because of wire length. Designers spend a lot of effort making it arrive everywhere at the same time.
- **Commands between beats:** a sergeant shouts "Left turn!" **between** beats, so every soldier executes it **on** the next beat. Ben Eater's computer does the same thing. The control logic changes its signals on the **falling edge**, using an inverted clock. Those signals are then stable and ready when the registers act on the **rising edge**.
- **One instruction = several beats:** the computer doesn't run a whole instruction in one step. For example, fetching an instruction takes several clock cycles:
  - **Beat 1:** put the program counter's address into the memory address register.
  - **Beat 2:** read memory into the instruction register, and add 1 to the program counter.
  - **Next beats:** do the actual work (load, add, store…).
  - It's like a drill command broken into counts: "one-two-three-four."

@img images/diagrams/architecture/arch-4-fetch-cycle.svg | The fetch cycle, beat by beat

**Level 7: Our clock circuit**

Following Ben Eater's design, our clock has three modes:

- **Automatic (555 timer, astable mode):** the 555 timer chip makes a continuous square wave. A potentiometer changes the speed, which sets the drummer's tempo.
- **Manual step (555 timer, monostable mode):** each press of a push button gives exactly **one** clean clock pulse. You play the drum yourself, one beat at a time. This is the best way to debug.
- **Selector (555 timer, bistable mode):** a switch chooses between automatic and manual mode. The 555 cleans up the switch's bouncing contacts (see the push-button debounce step).
- **HALT:** a signal from the computer that stops the clock when the program ends. The drummer puts down the sticks and the parade stops.

@img images/diagrams/clock/clock-8-complete-clock-module.svg | The complete clock module

**The one thing to remember**

The clock doesn't do any computing itself. It **decides when** things happen. Between beats, the logic works out the answer. On the beat, every register takes that answer at the same time.

## Step 21: Meet the 555 Timer {#step-21}
@img images/diagrams/clock/clock-3-inside-the-555.svg | Inside the 555 timer
@img images/diagrams/555-internals.svg | 555 internals

The 555 was designed by Hans Camenzind in 1971, and billions have been made since. It's still one of the best chips for learning, because inside it are parts we already know.

**What's inside**

- **Three equal 5 kΩ resistors** in a line between +5 V and GND. They split the voltage into two reference marks, **⅔ Vcc (≈ 3.3 V)** and **⅓ Vcc (≈ 1.7 V)**. These three resistors give the chip its name.
- **Comparator 1** checks: *"Is pin 6 (THR) above ⅔?"* If yes, it sends a pulse to the flip-flop's **R (reset)** input.
- **Comparator 2** checks: *"Is pin 2 (TRIG) below ⅓?"* If yes, it sends a pulse to the flip-flop's **S (set)** input.
- A **comparator** is a simple decision-maker. It compares two voltages and outputs 1 if the + input is higher, or 0 if the − input is higher.
- **A flip-flop:** a 1-bit memory. It remembers whether we are *filling* or *emptying* the capacitor. This matters because between the two marks, neither comparator is saying anything, so something has to remember the direction.
- **An output stage:** it gives pin 3 enough current to drive LEDs and chips.
- **A discharge transistor:** an NPN switch, exactly like the one we built! When the output is LOW, it turns on and connects **pin 7** to GND. This is the "drain plug" that empties the capacitor.

**The 555's three modes (all used in our clock)**

- **Astable** ("no stable state"): it flips by itself forever. This is the **automatic clock**.
- **Monostable** ("one stable state"): each trigger gives **one** pulse of a fixed length. This is the **manual step button**, one clean pulse per press.
- **Bistable** ("two stable states"): it stays HIGH or LOW until told to change, like a light switch. This **selects** auto or manual mode without switch bounce.

@file https://content.instructables.com/FUW/9IXL/MX82PMOG/FUW9IXLMX82PMOG.pdf | na555.pdf (NE555 datasheet)

## Step 22: How R and C Set the Clock Speed {#step-22}
@img images/diagrams/clock/clock-4-rc-and-frequency.png | How R and C set the clock speed

**The idea: a bucket and a pipe**

- The **capacitor (C)** is a **bucket** that stores charge. A bigger capacitor is a bigger bucket and takes longer to fill.
- The **resistor (R)** is a **narrow pipe** feeding the bucket. A bigger resistor is a narrower pipe, so charge flows in more slowly.
- The 555 just watches the water level, and flips at the ⅔ mark and the ⅓ mark.

So: **bigger R or bigger C → slower filling → slower clock.**

**Step 1: How a capacitor charges**

When a capacitor charges through a resistor toward a voltage Vs, it doesn't rise in a straight line. It rises fast at first, then slower and slower (left graph above):

@math V(t) = V<sub>s</sub> − (V<sub>s</sub> − V<sub>0</sub>) × e<sup>−t / RC</sup>

- **V₀** = the starting voltage.
- **RC** is called the **time constant (τ, "tau")**. With R in ohms and C in farads, RC is in **seconds**. For example, 100 kΩ × 1 µF = 0.1 s.

**Step 2: How long from ⅓ to ⅔?**

Charging starts at V₀ = ⅓ Vs and stops at ⅔ Vs:

@math ⅔ V<sub>s</sub> = V<sub>s</sub> − (V<sub>s</sub> − ⅓ V<sub>s</sub>) × e<sup>−t / RC</sup><br>⅔ = 1 − ⅔ × e<sup>−t / RC</sup><br>e<sup>−t / RC</sup> = ½<br>**t = RC × ln 2 ≈ 0.693 × RC**

Discharging from ⅔ down to ⅓ works out to exactly the same: **t = 0.693 × RC**.

This is the beautiful part of the 555: the time **doesn't depend on the supply voltage at all**. Whether you use 5 V or 9 V, the clock speed stays the same, because the ⅓ and ⅔ marks scale with it.

**Step 3: Put in the real resistors**

- **Filling (OUT HIGH):** current flows through **R1 + R2**, so t<sub>high</sub> = 0.693 × (R1 + R2) × C
- **Emptying (OUT LOW):** current drains through **R2 only**, into pin 7, so t<sub>low</sub> = 0.693 × R2 × C
- **One full beat:** T = t<sub>high</sub> + t<sub>low</sub> = 0.693 × (R1 + 2 × R2) × C
- **Frequency:** f = 1 / T = **1.44 ÷ ((R1 + 2 × R2) × C)**
- **Duty cycle** (how much of the time it is HIGH): D = (R1 + R2) ÷ (R1 + 2 × R2)

**Step 4: Worked examples (R1 = 1 kΩ)**

- R2 = 100 kΩ, C = 1 µF → f = 1.44 ÷ (201,000 × 0.000001) ≈ **7.2 Hz** (Ben Eater's values)
- R2 = 100 kΩ, C = **10 µF** → ≈ **0.72 Hz**. The bucket is 10× bigger, so the clock is 10× slower.
- R2 = 100 kΩ, C = **0.1 µF** → ≈ **72 Hz**. The bucket is 10× smaller, so the clock is 10× faster.
- R2 = **10 kΩ**, C = 1 µF → 1.44 ÷ (21,000 × 0.000001) ≈ **69 Hz**. The pipe is 10× wider, so the clock is about 10× faster.
- Duty cycle with Ben's values: (1k + 100k) ÷ (1k + 200k) ≈ **50.2%**. That's an almost perfectly even LEFT-RIGHT beat.

@calc 555

**The rules to remember**

- **f is inversely proportional to C.** Double the capacitor and the clock runs at half speed.
- **f is (almost) inversely proportional to R2.** Double R2 and the clock runs at about half speed.
- **Keep R1 small** compared with R2, to get an even beat. Never make it 0 Ω: R1 protects pin 7 from a direct short to +5 V.
- **For a speed knob**, replace R2 with a potentiometer (for example 1 MΩ) plus a small fixed resistor in series, so it never reaches zero.
- Real parts have tolerance (electrolytic capacitors are often ±20%), so expect your measured speed to be a little different from the maths.

## Step 23: Why the Extra Capacitors, and Why Pin 4 Goes to +5 V {#step-23}
@img images/diagrams/clock/clock-12-decoupling-pin5-pin4.svg | Decoupling capacitors, the pin 5 capacitor and pin 4

If you look closely at the clock circuits, you'll see small blue capacitors at the ends of the power rails, a tiny capacitor on pin 5 of every 555, and pin 4 always wired to +5 V. None of these change *what* the circuit does. They make sure it does it **reliably**. Here's why each one is there.

**1. Capacitors where long wires arrive (decoupling)**

- **The problem:** a wire isn't perfect. A long wire has a little **resistance** and also **inductance**, which means it resists sudden changes in current. Every time a chip switches (especially a 555, which flips its output hard), it gulps a short **burst of current**. The long wire can't deliver that burst instantly, so the +5 V rail **dips** for a moment, and the ground **bounces**. Other chips on the same rail see those dips as noise. A dip at the wrong moment can make a counter skip or a register load a wrong value.
- **The fix:** put a capacitor between +5 V and GND **close to where the current is needed**. It acts like a **small water tank next to the tap**. When the chip suddenly needs current, the capacitor supplies it straight away, and the long wire refills it slowly afterwards. The rail stays smooth.
- **Which values: 0.1 µF ceramic** (marked 104) next to **every chip**, across VCC and GND. Small ceramic capacitors react very fast.
- **10–100 µF electrolytic** where the power **enters** the breadboard, and at the far end of long rails. Big capacitors store more charge for longer dips.
- A long wire also acts like a small **antenna**, picking up noise from motors, chargers and your hands. The capacitor shorts that high-frequency noise to GND too.
- In the Tinkercad builds, these are the blue ceramic capacitors at the **ends of the power rails**. They sit exactly where the long supply wires arrive and at the far end of the board.

**2. The 0.01 µF capacitor on pin 5 (CTRL)**

- **What pin 5 is:** inside the 555, three 5 kΩ resistors make the ⅓ and ⅔ reference marks (see the "Meet the 555" step). **Pin 5 is connected directly to the ⅔ point**, the "bucket full" mark that the threshold comparator checks against.
- **The problem:** that point sits behind the internal resistors (about 3.3 kΩ as seen from outside). That's a fairly "weak" connection, so **noise can easily push the voltage up and down**. If the ⅔ mark wobbles, the 555 flips at slightly different moments each cycle. The clock becomes **uneven (jitter)**, and a strong noise spike can cause a **false flip**.
- **The fix:** a **0.01 µF capacitor from pin 5 to GND**. Together with the internal resistance, it forms a **low-pass filter**:
  - f ≈ 1 ÷ (2π × 3.3 kΩ × 0.01 µF) ≈ **5 kHz**
  - Noise faster than about 5 kHz is shorted to GND, so the ⅔ mark stays rock-steady. Our clock is only a few hertz, so the filter doesn't affect it at all.
- **Bonus:** pin 5 exists so you *can* change the reference on purpose, for example to vary the timing with a voltage (used in tone generators and PWM). We don't need that, so we simply hold it steady. The 555 datasheet recommends exactly this: *if pin 5 isn't used, connect it to GND through 0.01 µF.*

**3. Pin 4 (RESET) tied to +5 V**

- **What RESET does:** pin 4 is **active LOW**. The bar drawn over its name (R̅E̅S̅E̅T̅) means **"this does its job when it is 0."** When pin 4 is pulled LOW, the 555 immediately:
  - forces the **output to 0**
  - turns **on** the discharge transistor
  - **ignores** pins 2 and 6.
  - It overrides everything.
- **Astable and monostable modes:** we never want the timer to stop, so pin 4 is connected **straight to +5 V**. RESET is then never active, and the chip always runs.
- **Why not leave it unconnected?** That would be a **floating input** again, as in the pull-down step. A floating pin 4 can pick up noise, dip below its threshold and **reset the timer at random**. Never leave it floating.
- **Bistable mode is the exception:** there we *do* use RESET. The slide switch pulls pin 4 to GND to turn the output **off**, and a 1 kΩ pull-up holds it HIGH the rest of the time.

**The rule behind all three**

Every pin of a chip must be at a **known, steady voltage**:

- **power pins** steadied with decoupling capacitors
- **reference pins** steadied with filter capacitors
- **control inputs** tied firmly to +5 V or GND, or driven by a proper signal.

Nothing floats, and nothing wobbles.

## Step 24: Clock Part 1A: the Astable 555 Timer (Automatic Clock) {#step-24}
@img images/part1a-astable.png | Part 1A in Tinkercad
@img images/diagrams/clock/clock-2-astable-555.svg | Astable 555 schematic
@img images/diagrams/555-astable.svg | Astable 555, redrawn from Ben Eater's whiteboard

This is our drummer. The **555 timer** is one of the most popular chips ever made. In **astable mode** ("not stable") it never settles in one state. It keeps flipping its output HIGH, LOW, HIGH, LOW forever, which gives us a steady square wave: the computer's clock. The circuit follows Ben Eater's 8-bit computer clock design.

@tinkercad https://www.tinkercad.com/things/l30rW27OBnZ-astable-555-timer-8-bit-computer-clock-part-1-a | Part 1A: Astable 555

**Parts**

- 1 × NE555 timer chip
- R1 = 1 kΩ (brown-black-red)
- R2 = 100 kΩ (brown-black-yellow)
- C1 = 1 µF electrolytic capacitor, the timing capacitor (mind the + leg!)
- C2 = 0.01 µF ceramic capacitor (marked 103)
- 0.1 µF ceramic capacitor (marked 104) for decoupling
- 220 Ω resistor and an LED to show the clock

**The 555's eight pins**

Hold the chip with the notch (or dot) on the left. Pin 1 is at the bottom left, and the numbers go **anticlockwise**: 1-4 along the bottom, 5-8 back along the top.

- **Pin 1 (GND):** ground.
- **Pin 2 (TRIG, trigger):** when this drops below ⅓ of the supply, the output goes HIGH.
- **Pin 3 (OUT):** the clock output.
- **Pin 4 (RESET):** pulling this LOW stops the chip. We tie it to +5 V so it always runs.
- **Pin 5 (CTRL, control):** sets the internal ⅔ and ⅓ levels. A 0.01 µF capacitor to GND keeps it steady against noise.
- **Pin 6 (THR, threshold):** when this rises above ⅔ of the supply, the output goes LOW.
- **Pin 7 (DIS, discharge):** a switch inside the chip that connects this pin to GND while the output is LOW. It empties the capacitor.
- **Pin 8 (VCC):** +5 V.

**How it's connected**

- **Pins 4 and 8** go to +5 V. **Pin 1** goes to GND.
- **R1** (1 kΩ) goes from +5 V to **pin 7**.
- **R2** (100 kΩ) goes from **pin 7** to **pins 6 and 2**, which are joined together.
- **C1** (1 µF) goes from **pins 6 and 2** to GND, with the + leg toward the pins.
- **C2** (0.01 µF) goes from **pin 5** to GND.
- **Pin 3** goes through 220 Ω to the LED, then to GND. Pin 3 is also the **CLK** line that will later go to every register in the computer.
- The **0.1 µF** capacitor goes across the +5 V and GND rails, close to the chip.

**How it works: a bucket that fills and empties**

Think of C1 as a bucket of water and the 555 as a person watching the water level.

- **Filling:** current flows from +5 V through R1 and R2 into C1, and the voltage across C1 slowly rises. While it fills, **OUT is HIGH** and the LED is on.
- **Full mark (⅔ of 5 V ≈ 3.3 V):** pin 6 sees the level reach the top mark. The 555 flips: **OUT goes LOW**, and pin 7 opens the "drain" to GND.
- **Emptying:** C1 now drains through **R2 only**, into pin 7. The LED is off.
- **Empty mark (⅓ of 5 V ≈ 1.7 V):** pin 2 sees the level reach the bottom mark. The 555 flips back: **OUT goes HIGH** and the drain closes.
- **Repeat forever.**

The lower graph in the image shows this: C1's voltage moves up and down between the two marks, and the output is a square wave.

@chart astable

**Inside the chip**

The 555 contains:

- **Two comparators**: one checks for "above ⅔," the other checks for "below ⅓." Three equal 5 kΩ resistors inside make the ⅔ and ⅓ levels, which is where the name "555" comes from.
- **A flip-flop** that remembers which way to go: filling or emptying.
- **A discharge transistor** on pin 7. That's an NPN switch exactly like the one we built earlier!

**How fast? The maths**

- Time HIGH (filling through R1 + R2): t<sub>high</sub> ≈ 0.693 × (R1 + R2) × C1 = 0.693 × 101 kΩ × 1 µF ≈ **70 ms**
- Time LOW (emptying through R2 only): t<sub>low</sub> ≈ 0.693 × R2 × C1 = 0.693 × 100 kΩ × 1 µF ≈ **69 ms**
- Frequency: f ≈ 1.44 ÷ ((R1 + 2 × R2) × C1) = 1.44 ÷ (201 kΩ × 1 µF) ≈ **7 Hz**, about 7 beats per second.

@results 7.18 Hz=blinks per second; 70 ms=on time; 69 ms=off time; 50.2 %=duty cycle

**Why is R1 so small and R2 so big?**

Filling uses R1 + R2, but emptying uses only R2. If R1 is tiny compared with R2, the HIGH time and LOW time are almost equal. That gives a nearly perfect 50% duty cycle, so the drummer plays an even LEFT-RIGHT. R1 can't be zero, though. When pin 7 opens the drain, R1 is the only thing stopping +5 V from shorting straight into the chip.

**Changing the speed**

- **Bigger C1 or bigger R2 = slower drummer.** For example, C1 = 10 µF gives about 0.7 Hz, slow enough to count every beat.
- Replace R2 with a **1 MΩ potentiometer** (with a small fixed resistor in series so it never reaches 0 Ω). Turning the knob then changes the tempo, which is what Ben Eater does.

**Tips for the real breadboard**

- The electrolytic capacitor has polarity. The **long leg (+)** goes toward pins 6/2, and the stripe (−) goes to GND.
- Keep the 0.1 µF decoupling capacitor close to pin 8. The 555 draws a sudden spike of current every time it flips, and the capacitor smooths that spike so it doesn't disturb the rest of the computer.
- If the LED stays on or off, check that **pin 4 (RESET) is connected to +5 V**. A floating RESET is a very common mistake.

@more docs/clock/01-astable.md | Full write-up with the Tinkercad connection list
