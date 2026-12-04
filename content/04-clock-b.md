## Step 25: Clock Part 1B: Adding a Speed Knob {#step-25}
@img images/part1b-astable-pot.png | Part 1B in Tinkercad, with the speed knob
@img images/diagrams/clock/clock-5-astable-555-speed-knob.svg | Astable 555 with a speed knob

In Part 1A the clock always ran at the same speed, about 7 Hz. That's too fast to follow with your eyes and too slow for running real programs. Now we give the drummer a **tempo knob**: we replace the fixed 100 kΩ R2 with a **potentiometer**.

@tinkercad https://www.tinkercad.com/things/5Rx0vSOaq2a-astable-555-timer-8-bit-computer-clock-part-1b- | Part 1B: Astable with speed knob

**What's a potentiometer?**

A potentiometer ("pot") is a resistor with a **sliding contact**, called the **wiper**, that you move with a knob. It has three legs:

- **The two outer legs:** the full resistance is always between them, for example 1 MΩ.
- **The middle leg (wiper):** it slides along the resistor track. Turning the knob changes how much resistance sits between the wiper and each outer leg.

We use only **one outer leg and the wiper**. That turns the pot into a simple **variable resistor**, adjustable from about 0 Ω up to 1 MΩ. In schematics it's drawn as a resistor with an **arrow through it**.

**What changes in the circuit**

- R1 (1 kΩ) stays the same, from +5 V to pin 7.
- **R2 is now two parts in series** between pin 7 and pins 6/2:
  - **R2a = 1 kΩ fixed "safety" resistor** (brown-black-red)
  - **R2b = 1 MΩ potentiometer** (the knob)
- Everything else stays the same: C1 = 1 µF, C2 = 0.01 µF on pin 5, pins 4 and 8 to +5 V, pin 1 to GND, and the LED on pin 3.

**Why the extra 1 kΩ safety resistor?**

If you turn the knob all the way down, the pot becomes **0 Ω**. Without R2a:

- The capacitor would be connected **directly to pin 7**. When the discharge transistor turns on, C1 would dump its charge into pin 7 with almost nothing to limit the current.
- The discharge time 0.693 × R2 × C1 would become **zero**, so the output's LOW part would almost vanish.

The 1 kΩ makes sure R2 can **never be less than 1 kΩ**, whatever the knob position.

**How fast can it go? The maths**

Using f = 1.44 ÷ ((R1 + 2 × R2) × C1), with R1 = 1 kΩ and C1 = 1 µF:

- **Knob at minimum (R2 = 1 kΩ + 0 = 1 kΩ):** f = 1.44 ÷ ((1 kΩ + 2 kΩ) × 1 µF) = 1.44 ÷ 0.003 ≈ **480 Hz**.
  - That's 480 beats per second. The LED just looks dimly on, because your eye can't see flicker that fast.
- **Knob in the middle (R2 ≈ 1 kΩ + 500 kΩ = 501 kΩ):** f ≈ 1.44 ÷ (1,003 kΩ × 1 µF) ≈ **1.4 Hz**.
- **Knob at maximum (R2 = 1 kΩ + 1 MΩ ≈ 1 MΩ):** f ≈ 1.44 ÷ (2,003 kΩ × 1 µF) ≈ **0.7 Hz**.
  - That's one blink about every 1.4 seconds, slow enough to count each beat and watch the computer think.

So one knob covers a range of about **700 to 1**, from very slow to fast.

Notice that the speed doesn't change evenly. Most of the change happens near the low end of the knob, because the frequency follows **1 ÷ R**, not R. Going from 1 kΩ to 10 kΩ changes the speed much more than going from 500 kΩ to 510 kΩ.

@chart pot

**The duty cycle changes too**

@math D = (R1 + R2) ÷ (R1 + 2 × R2)

- **At maximum:** D = (1k + 1M) ÷ (1k + 2M) ≈ **50%**, an even LEFT-RIGHT.
- **At minimum:** D = (1k + 1k) ÷ (1k + 2k) ≈ **67%**. The output is HIGH twice as long as it is LOW.

This happens because R1 is now not small compared with R2. It doesn't matter for our computer, because the registers only care about the **rising edge**, not how long the clock stays HIGH.

**Tips for the real breadboard**

- Pots don't fit perfectly in breadboards. Bend the legs gently, or solder short wires onto them.
- If turning the knob makes the clock slower when you expected it to go faster, use the **other** outer leg instead. That reverses the knob's direction.

## Step 26: Clock Part 2: the Monostable 555 (Manual Step Button) {#step-26}
@img images/part2a-monostable.png | Part 2A in Tinkercad
@img images/diagrams/clock/clock-6-monostable-555.svg | Monostable 555 schematic
@img images/diagrams/555-monostable.svg | Monostable 555, redrawn from Ben Eater's whiteboard

The automatic clock is great for running programs. But when something goes wrong, you want to **move the computer forward one beat at a time** and check every LED. That calls for a **step button**: press once, get exactly one clock pulse.

@tinkercad https://www.tinkercad.com/things/hLZbnoHB4L6-monostable-555-timer-8-bit-computer-clock-part-2a | Part 2A: Monostable 555

**Why not just use a push button as the clock?**

Because push buttons **bounce**. When the metal contacts inside close, they don't close once. They hit, spring apart and hit again several times in a few milliseconds, as you saw in the push-button debounce step. The computer would see this as **several clock pulses** and jump ahead several steps from one press.

In the march past, this would be like the drummer accidentally hitting the drum three times very fast: everyone would stumble forward three steps.

**The fix: a monostable 555**

**Monostable** means "one stable state." The output normally sits **LOW**. A trigger makes it go **HIGH for a fixed time** and then return LOW on its own. It doesn't matter how messy the trigger is: you get **one clean pulse of the same length every time**.

**Parts**

- 1 × NE555 timer
- R1 = 1 MΩ (brown-black-green), the timing resistor
- C1 = 0.1 µF ceramic (marked 104), the timing capacitor
- R2 = 1 kΩ (brown-black-red), the pull-up for the button
- C2 = 0.01 µF ceramic (marked 103) on pin 5
- 1 × push button, plus a 220 Ω resistor and an LED to show the output

**How it's connected**

- **Pins 4 and 8** go to +5 V, and **pin 1** goes to GND, the same as before.
- **R1** (1 MΩ) goes from +5 V to **pins 6 and 7**, which are joined together.
- **C1** (0.1 µF) goes from **pins 6 and 7** to GND.
- **R2** (1 kΩ) goes from +5 V to **pin 2**. This is a **pull-up**, so pin 2 normally sits HIGH.
- The **push button** goes from **pin 2** to GND. Pressing it pulls pin 2 LOW.
- **C2** (0.01 µF) goes from **pin 5** to GND.
- **Pin 3** goes through 220 Ω to the LED, then to GND. This is also the **CLK** line.

Notice two differences from astable mode:

- **Pins 6 and 7 are joined directly.** There's no R2 between them.
- **Pin 2 is not connected to the capacitor.** It goes to the button instead.

**How it works, step by step**

1. **Waiting (output LOW):** the discharge transistor inside is ON, so pin 7 holds C1 **empty at 0 V**. The output is LOW and the LED is off.
2. **You press the button:** pin 2 drops below ⅓ Vcc. Comparator 2 tells the flip-flop to **set**:
   - the **output goes HIGH**
   - the discharge transistor turns **OFF**
   - C1 starts filling through R1.
3. **The bouncing doesn't matter:** while the contacts bounce, pin 2 flickers up and down. But the output is **already HIGH**, and the flip-flop has already been set. Setting it again changes nothing.
4. **Time's up:** C1 reaches **⅔ Vcc**. Comparator 1 tells the flip-flop to **reset**:
   - the **output goes LOW**
   - the discharge transistor turns **ON** and empties C1 at once.
5. **Ready for the next press.**

Result: **one press = one clean rising edge = the computer takes one step.**

@chart mono

**How long is the pulse? The maths**

This time C1 starts **empty (0 V)** and fills toward Vcc until it reaches ⅔ Vcc. Using the charging equation from the "How R and C set the clock speed" step:

@math ⅔ V<sub>cc</sub> = V<sub>cc</sub> × (1 − e<sup>−t / RC</sup>)<br>e<sup>−t / RC</sup> = ⅓<br>t = RC × ln 3 ≈ **1.1 × R1 × C1**

With our values: T = 1.1 × 1,000,000 Ω × 0.0000001 F ≈ **0.11 s (110 ms)**.

@results 110 ms=pulse length; ≈ 10 ms=typical bounce; 1=pulse per press

Why 1.1 here and 0.693 in astable mode? In astable mode the capacitor only travels from ⅓ to ⅔ (ln 2). Here it travels the **whole way from 0 to ⅔** (ln 3), so it takes longer.

**Choosing the pulse length**

- It must be **longer than the bounce**. Button bounce lasts about 1–20 ms, so 110 ms covers it comfortably.
- It shouldn't be **so long** that the button feels slow. Over about half a second, quick presses start getting missed.
- **Bigger R1 or C1 = longer pulse.** For example, 1 µF instead of 0.1 µF gives about 1.1 s.

**Tips for the real breadboard**

- Don't forget the **pull-up on pin 2**. Without it, pin 2 floats and the 555 may trigger by itself. That's the floating-input problem again, from the pull-down step.
- Keep the button pressed for a shorter time than T. If pin 2 is still LOW when the time runs out, the output stays HIGH until you let go.

@more docs/clock/02-monostable.md | Full write-up with the Tinkercad connection list

## Step 27: Clock Part 3: the Bistable 555 (Bounce-Free Mode Switch) {#step-27}
@img images/part3c-bistable.png | Part 3C in Tinkercad
@img images/diagrams/clock/clock-7-bistable-555.svg | Bistable 555 schematic

We now have two clocks: the **automatic** clock (astable 555) and the **manual step** clock (monostable 555). We need a switch to choose between them. A slide switch bounces too, though, and a bouncy switch could slip in extra clock pulses at the moment you flip it. So we use a third 555 in **bistable** mode to clean it up.

@tinkercad https://www.tinkercad.com/things/8nKWwN5A36f-monostable-555-timer-8-bit-computer-clock-part-3c | Part 3C: Bistable 555

**What does bistable mean?**

**Bistable** means "two stable states." The output stays **HIGH** or stays **LOW** until it's told to change, like a light switch on the wall. There's no timing at all, so there's **no timing resistor and no timing capacitor**.

**Parts**

- 1 × NE555 timer
- 1 × slide switch (SPDT: single-pole, double-throw, 3 pins)
- 2 × 1 kΩ resistors (brown-black-red) as pull-ups
- 1 × 0.01 µF ceramic capacitor (marked 103) on pin 5
- 220 Ω resistor and an LED to show the output

**How it's connected**

- **Pin 8** goes to +5 V, and **pin 1** goes to GND.
- **Pin 4 (RESET)** is pulled up to +5 V through **1 kΩ**.
- **Pin 2 (TRIG)** is pulled up to +5 V through **1 kΩ**.
- **Pin 6 (THR)** goes to **GND**. It's tied down so it can never reset the chip by itself.
- **Pin 7 (DIS)** is not connected.
- **Pin 5** goes to GND through 0.01 µF.
- **The slide switch:**
  - the **middle pin (common)** goes to **GND**
  - one side goes to **pin 4 (RESET)**
  - the other side goes to **pin 2 (TRIG)**
- **Pin 3** goes through 220 Ω to the LED, then to GND. This is the **SELECT** signal.

**How it works**

Both pins 2 and 4 are normally held HIGH by their pull-up resistors. The switch connects **one of them to GND** at a time.

- **Switch toward TRIG:** pin 2 is pulled LOW, below ⅓ Vcc. The flip-flop inside is **set**, so **OUT goes HIGH** and the LED is on.
- **Switch toward RESET:** pin 4 is pulled LOW. RESET overrides everything: the flip-flop is **cleared**, so **OUT goes LOW** and the LED is off.

@table Switch grounds|TRIG|RESET|Output
TRIG|LOW|HIGH|**HIGH**
RESET|HIGH|LOW|**LOW**
Nothing (bouncing)|HIGH|HIGH|keeps last value
@end

**Why the bouncing doesn't matter**

When you slide the switch toward TRIG, the contact bounces: LOW, HIGH, LOW, HIGH…

- The **first** LOW sets the flip-flop, and OUT goes HIGH.
- Each extra bounce just says "set" again to a flip-flop that's **already set**. Nothing changes.
- During the bounce, the switch **never touches the RESET side**, because that contact is on the other end. So nothing can pull OUT back down.

The output changes **exactly once** per flip. Notice there's no waiting time like in the monostable. This works instantly, because the flip-flop **remembers** the last position. This kind of circuit is called an **SR latch debouncer**, and the 555 just happens to contain one.

**The three 555 modes compared**

- **Astable (Part 1):** no stable state. It flips forever. → **automatic clock**. Speed: f ≈ 1.44 ÷ ((R1 + 2·R2) × C).
- **Monostable (Part 2):** one stable state. Each trigger gives one pulse. → **manual step button**. Pulse length: T ≈ 1.1 × R × C.
- **Bistable (Part 3):** two stable states. It stays wherever you put it. → **mode select switch**. No R or C timing at all.

**What comes next**

The SELECT signal from this 555 chooses which clock reaches the computer:

- **SELECT HIGH:** use the manual step pulses.
- **SELECT LOW:** use the automatic clock.

Combining them takes a few **AND, OR and NOT gates**, the same gates we built from transistors at the start of this series. We also add a **HLT (halt)** input so the computer can stop its own clock when a program finishes.

**Tips for the real breadboard**

- Check the slide switch pins with a multimeter in continuity mode. The **middle pin** connects to whichever outer pin the slider is pointing at.
- Don't leave **pin 6** floating. If it drifts above ⅔ Vcc, it could reset the output on its own.

@more docs/clock/03-bistable.md | Full write-up with the Tinkercad connection list

## Step 28: Clock Part 4A: Putting the Clocks Together {#step-28}
@img images/part3-select-switch.png | Both clocks and the select switch on one board in Tinkercad
@img images/diagrams/clock-logic.svg | Logic diagram: selecting the clock and adding HLT

Now both clocks sit on one breadboard:

- **Left:** the **astable 555** with its speed knob. This is the **automatic** clock (AUTO).
- **Middle:** the **monostable 555** with its push button. This is the **manual step** clock (MANUAL).
- **Right:** the **slide switch**, which chooses between them, with an LED that shows which mode is selected.

@tinkercad https://www.tinkercad.com/things/8pzGGpFieEt-bistable-555-timer-8-bit-computer-clock-part-3b | Part 3: Plain select switch

**Why the switch needs its own 555**

A slide switch bounces just like a push button. If its signal went straight into the logic, flipping it could slip one or two extra clock pulses into the computer at the moment you change mode. So the switch goes through a **bistable 555** (Part 3), which turns every flip into **one** clean change of the **SELECT** signal.

**Choosing a clock with logic gates**

We need a circuit that says: *"If SELECT is 0, pass the automatic clock. If SELECT is 1, pass the manual clock."* This is called a **multiplexer** (a selector), and it's built from the gates we've already learned:

- **AND gate 1:** AUTO AND (NOT SELECT). It lets the automatic clock through only when SELECT = 0.
- **AND gate 2:** MANUAL AND SELECT. It lets the button pulses through only when SELECT = 1.
- **OR gate:** combines the two. Only one of them can ever be active, so the OR simply passes whichever one is.

Walking through it:

- **SELECT = 0:** NOT SELECT = 1, so AND gate 1 copies AUTO.
  - AND gate 2 is blocked (output 0), whatever the button does.
  - OR output = **AUTO**. The computer runs by itself.
- **SELECT = 1:** AND gate 1 is blocked.
  - AND gate 2 copies MANUAL.
  - OR output = **MANUAL**. The computer only moves when you press the button.

**Adding the HALT (HLT) signal**

When a program finishes, the computer needs a way to stop its own clock. The HLT instruction sets a control line called **HLT** to 1. One more **AND gate** handles it:

- **HLT = 0:** NOT HLT = 1, so the clock passes through normally.
- **HLT = 1:** NOT HLT = 0, so the final AND gate outputs 0 forever. **The drummer stops**, and the computer freezes on its final answer.

**The full equation**

@math CLK = ((AUTO · <span class="ov">SELECT</span>) + (MANUAL · SELECT)) · <span class="ov">HLT</span>

Here "·" means AND, "+" means OR, and a bar on top (NOT) flips a signal.

@clocksim

**One more output: the inverted clock**

A final NOT gate makes **CLK̄** ("CLK bar"), the opposite of CLK. Remember the sergeant shouting commands **between** beats in the clock step? The control logic uses this inverted clock to change its signals on the falling edge. They're then steady and ready when the registers act on the next **rising edge**.

**Chips used**

In Ben Eater's design, these gates come from three small chips:

- **74LS04**: six NOT gates
- **74LS08**: four AND gates
- **74LS32**: four OR gates

Inside, they work just like the transistor gates you built at the start of this series. For a challenge, build the selector entirely from BC547 transistors!

## Step 29: All Three 555s on One Board {#step-29}
@img images/photos/part3b_annotated.png | All three 555 timers on one board, labelled
@img images/part3b-three-555.png | Part 3B in Tinkercad

Now all three 555 circuits sit side by side on the same breadboard, sharing the same +5 V and GND rails. Each one has its own LED, so you can watch all three outputs at once.

@tinkercad https://www.tinkercad.com/things/2x38PAtikeI-bistable-555-timer-8-bit-computer-clock-part-3b | Part 3B: All three 555 timers

**The three blocks (left to right)**

- **Astable 555: the automatic clock (AUTO).** It blinks by itself, forever.
  - Turn the knob to change the speed, from about 0.7 Hz up to a few hundred hertz.
- **Monostable 555: the step button (MANUAL).** Each press gives exactly **one** clean pulse of about 0.1 s, however much the button bounces.
- **Bistable 555: the mode switch (SELECT).** Slide the switch one way and its LED stays **on**. Slide it back and it stays **off**.
  - Bouncing can't cause extra changes.

**What to try in the simulation**

- **Turn the knob:** only LED 1 changes speed. The other two don't care.
- **Press the button:** LED 2 flashes **once** per press, even if you tap quickly.
- **Flip the slide switch:** LED 3 changes **once** and stays there.
- Do all three at the same time. Each block works completely on its own, which makes the circuit easy to test and debug.

**Why the three blocks are kept separate**

Each 555 does one job and produces one clean digital signal: AUTO, MANUAL or SELECT. Keeping them separate means:

- **Each block can be tested by itself.** If something goes wrong later, you can check each LED and know straight away which block is at fault.
- **The outputs are "clean" 0s and 1s,** with no bounce and no slow edges. That's exactly what logic gates need.

**What's still missing?**

Right now the three signals just light LEDs. Nothing chooses **which clock** actually goes to the computer. In the next step (**Part 4A: Clock Logic**), we connect AUTO, MANUAL and SELECT to three logic chips (74LS04, 74LS08 and 74LS32). They:

- choose between the automatic and manual clock using SELECT
- add the **HLT** (halt) input
- produce the final **CLK** and **CLK̄** signals.

**Tips for the real breadboard**

- Three 555s draw sudden current spikes each time they switch. Keep a **0.1 µF decoupling capacitor** near each chip, and a larger one (10–100 µF) where the power comes into the board.
- Build and test **one block at a time**, left to right, before adding the next.
