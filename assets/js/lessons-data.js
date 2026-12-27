/* GroundUp lesson data. Plain text only. No build step.

   Lessons are grouped into two tracks: Hardware and Software.
   Each track has a name, a one-line description, an accent colour,
   and an ordered list of lessons.

   Each lesson has:
     id        short id, used in the page address (lesson.html?l=l1)
     number    the order shown inside its track
     title     short title
     summary   one line about what you will learn
     content   short blocks: { p: "text" }, { list: [...] } or { code: "text" }
     tryIt     one simple task at the end
     questions three quick check questions, each with { q, a }
*/
window.GROUNDUP_TRACKS = [
  {
    id: "hardware",
    name: "Hardware",
    description: "Start with electricity and circuits. Then parts, boards and simple builds.",
    accent: "#fbbf24",
    lessons: [
      {
        id: "l1",
        number: 1,
        title: "What is electricity?",
        summary: "What charge is, and how a battery, a wire and a lamp work together.",
        content: [
          { p: "Everything around you is made of tiny parts called atoms." },
          { p: "An atom has even smaller parts inside it. Some of these parts carry a tiny push called electric charge." },
          { p: "There are two kinds of charge: positive and negative. Opposite charges pull each other. The same charges push each other away." },
          { p: "In some materials, such as copper, negative charges can move from atom to atom. Moving charges make an electric current." },
          { p: "A battery has two ends, marked + and -. It pushes charges around a loop. That push is called voltage." },
          { list: [
            "A battery gives the push.",
            "A wire is a road for the charges.",
            "A lamp turns the moving charges into light."
          ] },
          { p: "Connect them in one loop and the charges flow. The lamp lights up." },
          { p: "Charges do not get used up. They go round and round. The battery gets used up because it slowly changes inside." }
        ],
        tryIt: "Look around your home for three things that use a battery. A torch, a remote and a clock are good examples. Find the + and - ends on one battery.",
        questions: [
          { q: "What are the two kinds of electric charge?", a: "Positive and negative." },
          { q: "What pushes charges through a wire?", a: "A battery. That push is called voltage." },
          { q: "What is an electric current?", a: "Charges that move through a material, such as a wire." }
        ]
      },
      {
        id: "l2",
        number: 2,
        title: "What is a circuit?",
        summary: "How a closed loop carries current, and what a switch does.",
        content: [
          { p: "A circuit is a path that charges can travel around." },
          { p: "The path must be a closed loop. It starts at one end of the power source and comes back to the other end." },
          { p: "A simple circuit needs three things: a power source, wires, and something that uses the power, such as a lamp or a motor." },
          { p: "When the loop is closed, current flows and the lamp lights." },
          { p: "A switch is a gap that you can open and close on purpose." },
          { list: [
            "Switch open: there is a gap. Current stops. The lamp is off.",
            "Switch closed: the loop is complete. Current flows. The lamp is on."
          ] },
          { p: "If the loop breaks anywhere, for example at a loose wire or a broken lamp, current stops in the whole loop. Then every lamp in that loop goes out." },
          { p: "Never join a wire straight from + to - with no lamp in the loop. This is a short circuit. Too much current flows and the wire gets hot. That is why circuits have a fuse." }
        ],
        tryIt: "Find a lamp or a torch with a switch. Press the switch on and off. You are closing and opening a loop. Ask an adult before you touch any switch or wire.",
        questions: [
          { q: "What is a circuit?", a: "A closed loop that charges can flow around." },
          { q: "What happens when a switch is open?", a: "It makes a gap in the loop, so current stops and the lamp goes out." },
          { q: "One wire in a loop comes loose. What happens to the lamp?", a: "The loop is broken, so no current flows and the lamp goes out." }
        ]
      },
      {
        id: "l3",
        number: 3,
        title: "Voltage, current and resistance",
        summary: "What V, A and ohm mean, with a water pipe picture.",
        content: [
          { p: "Voltage is the push that moves charge. It is measured in volts, written V." },
          { p: "Current is how much charge flows past a point. It is measured in amps, written A." },
          { p: "Resistance is how much a part slows the flow. It is measured in ohms." },
          { p: "Think of a water pipe. Voltage is the water pressure. Current is how much water flows. Resistance is a narrow part of the pipe." },
          { list: [
            "More pressure means more water flows.",
            "A narrow pipe means less water flows.",
            "A wider pipe means more water flows."
          ] },
          { p: "In a circuit, more voltage means more current. More resistance means less current." },
          { p: "A battery gives voltage. A lamp gives resistance. The current is what flows through both." },
          { p: "You do not need to feel the numbers. You only need the idea: push, flow, and drag." }
        ],
        tryIt: "Say the three words out loud: push, flow, drag. Match them to voltage, current and resistance. Find the V and A marks on one charger or battery.",
        questions: [
          { q: "What is voltage?", a: "The push that moves charge, measured in volts." },
          { q: "What is current?", a: "How much charge flows past a point, measured in amps." },
          { q: "In the water pipe picture, what is resistance?", a: "A narrow part of the pipe that slows the flow." }
        ]
      },
      {
        id: "l4",
        number: 4,
        title: "Batteries and power",
        summary: "Cells, the positive and negative side, and safe use.",
        content: [
          { p: "A battery is one cell, or several cells in one case." },
          { p: "Each cell has two ends. One end is marked +. The other is marked -." },
          { p: "Charges flow out of the + end, through the circuit, and back into the - end." },
          { p: "Never join + to - with a wire and nothing else. That is a short circuit. The wire gets hot and the battery can be damaged." },
          { p: "Use a battery with the voltage the device asks for. A 9 volt battery in a 3 volt toy can break it." },
          { list: [
            "Keep batteries dry.",
            "Do not heat, crush or open a battery.",
            "Put batteries in the right way round, + to +.",
            "Take batteries out if a device will not be used for a long time."
          ] },
          { p: "Small cells like AA and AAA are common. A 9 volt battery has six small cells inside." },
          { p: "When a battery is flat, its voltage drops. The device slows down or stops." }
        ],
        tryIt: "Find three battery types at home, such as AA, AAA and 9V. Read the voltage printed on each one. Check that the + and - ends match the device.",
        questions: [
          { q: "What are the two ends of a cell called?", a: "Positive (+) and negative (-)." },
          { q: "Why is a short circuit dangerous?", a: "Too much current flows and the wire gets hot." },
          { q: "What should you do with batteries in a device you will not use for a long time?", a: "Take them out." }
        ]
      },
      {
        id: "l5",
        number: 5,
        title: "Switches, wires and breadboards",
        summary: "How a breadboard holds parts, and one simple LED circuit.",
        content: [
          { p: "A switch opens or closes a gap in a circuit. Open means off. Closed means on." },
          { p: "Wires carry current from one part to another. Keep wires short and tidy." },
          { p: "A breadboard is a plastic board with many holes. Metal strips inside connect some holes together." },
          { p: "In the middle, each short row of holes is connected. The two long rails on the sides are for power." },
          { p: "You can push parts and wires into the holes. No soldering is needed." },
          { list: [
            "Put the battery on the side rails: + to the top rail, - to the bottom rail.",
            "Put a resistor between the top rail and a middle row.",
            "Put an LED from that row to the bottom rail, long leg toward the resistor.",
            "Add a switch between the battery and the top rail."
          ] },
          { p: "Close the switch and the LED lights. Open the switch and it goes dark." },
          { p: "If the LED does not light, turn it the other way. An LED works in one direction only." }
        ],
        tryIt: "Draw the LED circuit on paper: battery, switch, resistor, LED, back to battery. Label + and -. Point to where each part sits on a breadboard.",
        questions: [
          { q: "What does a switch do?", a: "It opens or closes a gap in a circuit." },
          { q: "How are the holes in a breadboard connected?", a: "Metal strips inside connect short rows, and the side rails run the full length." },
          { q: "Why might an LED not light the first time?", a: "It may be the wrong way round. An LED works in one direction only." }
        ]
      },
      {
        id: "l6",
        number: 6,
        title: "Resistors and LEDs",
        summary: "Why an LED needs a resistor, and how to pick one with Ohm's law.",
        content: [
          { p: "An LED is a tiny lamp. It lights up when current flows through it." },
          { p: "An LED has very low resistance. If you connect it straight to a battery, too much current flows and it burns out." },
          { p: "A resistor limits the current. It protects the LED." },
          { p: "Ohm's law links the three ideas: voltage = current x resistance." },
          { p: "In one line: current = voltage / resistance." },
          { list: [
            "A 9 volt battery and a 330 ohm resistor give about 0.027 amp.",
            "That is about 27 milliamps, a safe level for a small LED.",
            "A bigger resistor gives less current. A smaller resistor gives more."
          ] },
          { p: "Pick a resistor that keeps the current small, around 20 milliamps for a small LED." },
          { p: "The coloured bands on a resistor show its value. You can read them with a chart or an app." }
        ],
        tryIt: "Use the one-line formula. A 5 volt supply and a 250 ohm resistor: what is the current? Write the answer, then check it with a calculator.",
        questions: [
          { q: "Why does an LED need a resistor?", a: "The LED has low resistance, so a resistor limits the current and protects it." },
          { q: "What is Ohm's law in one line?", a: "Current = voltage / resistance." },
          { q: "What happens if the resistor is too small?", a: "Too much current flows and the LED can burn out." }
        ]
      }
    ]
  },
  {
    id: "software",
    name: "Software",
    description: "What programs and code are. Then variables, choices, loops and functions.",
    accent: "#a78bfa",
    lessons: [
      {
        id: "s1",
        number: 1,
        title: "What is a program?",
        summary: "How a list of steps tells a machine what to do, like a recipe.",
        content: [
          { p: "A program is a list of steps that tells a machine what to do." },
          { p: "A machine cannot guess. It does only the steps you give it, in the order you give them." },
          { p: "Think of a recipe for tea: Boil water. Put tea in the cup. Add the hot water. Wait three minutes. Take the bag out." },
          { p: "A recipe is a program for a person. A program is a recipe for a machine." },
          { p: "The order matters. If you add the tea after you drink, you get a very different result." },
          { list: [
            "Repeat a step: stir ten times.",
            "Make a choice: if the water is hot, stop heating.",
            "Pick one of two things: if the tea is ready, pour it. If not, wait."
          ] },
          { p: "Your phone runs many programs at the same time. The clock, the camera, a game and the browser are all programs." },
          { p: "Programs are also called software. The parts you can touch, such as the screen and the buttons, are called hardware." }
        ],
        tryIt: "Write the steps for a glass of juice on paper. Do not skip a step. Count the steps. That list is a program for a person.",
        questions: [
          { q: "What is a program?", a: "A list of steps that a machine follows." },
          { q: "How is a recipe like a program?", a: "Both are steps to follow, in the right order." },
          { q: "What do we call programs and other computer instructions?", a: "Software." }
        ]
      },
      {
        id: "s2",
        number: 2,
        title: "What is code?",
        summary: "How people write instructions in a language a computer can run.",
        content: [
          { p: "Code is the way we write a program so that a computer can run it." },
          { p: "A computer understands only very simple steps. Add. Subtract. Compare two numbers. Jump to another step. Store a value." },
          { p: "Code lets a person write an idea in a language that people can read. A tool then turns it into the simple steps the computer needs." },
          { p: "There are many languages for code. JavaScript, Python and C are common ones. Each has its own words and rules." },
          { p: "Here is a very small example in JavaScript:" },
          { code: "let name = \"Ari\";\nalert(\"Hello, \" + name + \"!\");" },
          { p: "The first line stores the text Ari under the name name. The second line shows the greeting Hello, Ari! on the screen." },
          { p: "Small marks matter. Text in quotes, like \"Hello\", is a value. A word without quotes, like name, is a name the computer looks up." },
          { p: "When code has a mistake, we call it a bug. You read the steps, find the line that is wrong, and fix it. That is normal work, not a failure." }
        ],
        tryIt: "Read the example again. Say the greeting out loud with your own name in place of Ari. Then find the two quote marks in the first line.",
        questions: [
          { q: "What is code?", a: "A way to write a program in a language that a computer can run." },
          { q: "What do we call a mistake in code?", a: "A bug." },
          { q: "In the example, why does \"Hello\" have quote marks?", a: "The quotes show that it is text, not a name to look up." }
        ]
      },
      {
        id: "s3",
        number: 3,
        title: "Variables and values",
        summary: "A box with a name, and a tiny JavaScript example.",
        content: [
          { p: "A variable is a box with a name. It holds a value." },
          { p: "You can put a value in the box, and change it later." },
          { p: "In JavaScript, you make a variable with the word let." },
          { code: "let score = 0;\nscore = score + 1;\nconsole.log(score);" },
          { p: "The first line makes a box called score and puts 0 in it." },
          { p: "The second line takes the old value, adds 1, and puts the new value back." },
          { p: "The third line shows the value. It prints 1." },
          { list: [
            "Text values use quotes: let name = \"Ari\";",
            "Number values use no quotes: let age = 12;",
            "You can add text with + : \"Hi, \" + name"
          ] },
          { p: "Pick clear names. score is better than x. The name should say what the box holds." }
        ],
        tryIt: "Type the three lines into a browser console or a phone editor. Change 0 to 5 and run it again. What prints?",
        questions: [
          { q: "What is a variable?", a: "A named box that holds a value." },
          { q: "Which word makes a variable in JavaScript?", a: "let" },
          { q: "What does score = score + 1 do?", a: "It adds 1 to the old value and stores the new value." }
        ]
      },
      {
        id: "s4",
        number: 4,
        title: "If and else",
        summary: "True and false, a real-life choice, and a tiny JavaScript example.",
        content: [
          { p: "A program can choose between two paths. It uses if and else." },
          { p: "A condition is either true or false. The program checks it, then picks a path." },
          { p: "Real life: if it is raining, take an umbrella. Else, go as you are." },
          { code: "let isRaining = true;\nif (isRaining) {\n  console.log(\"Take an umbrella\");\n} else {\n  console.log(\"No umbrella needed\");\n}" },
          { p: "Here the condition is isRaining. It is true, so the first message prints." },
          { p: "Change true to false and run it again. The second message prints." },
          { list: [
            "true and false are the two possible answers.",
            "The part in ( ) is the condition.",
            "The part in { } is the block that runs."
          ] },
          { p: "You can chain choices: if ... else if ... else. Keep it short and clear." }
        ],
        tryIt: "Change isRaining to false and run the code. Then add a third case with else if for \"maybe rain\".",
        questions: [
          { q: "What are the two possible values of a condition?", a: "True and false." },
          { q: "Which keyword runs the other path?", a: "else" },
          { q: "In the example, what prints when isRaining is true?", a: "Take an umbrella" }
        ]
      },
      {
        id: "s5",
        number: 5,
        title: "Loops",
        summary: "Repeat work, with a tiny JavaScript for loop.",
        content: [
          { p: "A loop repeats a block of code. Use it when you do the same work many times." },
          { p: "A for loop has three parts: start, condition, and step." },
          { code: "for (let i = 0; i !== 3; i = i + 1) {\n  console.log(i);\n}" },
          { p: "Start: let i = 0. Condition: i !== 3. Step: i = i + 1." },
          { p: "The block runs three times. It prints 0, then 1, then 2." },
          { p: "When the condition becomes false, the loop stops." },
          { list: [
            "Start sets the counter.",
            "Condition keeps it going.",
            "Step moves the counter forward."
          ] },
          { p: "Be careful: if the condition never becomes false, the loop never stops. That is an infinite loop." },
          { p: "You can also use a while loop when you do not know how many times to repeat." }
        ],
        tryIt: "Change 3 to 5 in the loop. How many numbers print? Change the step to i = i + 2 and see what happens.",
        questions: [
          { q: "What does a loop do?", a: "It repeats a block of code." },
          { q: "What are the three parts of a for loop?", a: "Start, condition, and step." },
          { q: "What is an infinite loop?", a: "A loop whose condition never becomes false, so it never stops." }
        ]
      },
      {
        id: "s6",
        number: 6,
        title: "Functions",
        summary: "A named block of steps you call again, with a tiny JavaScript example.",
        content: [
          { p: "A function is a named block of steps. You write it once and call it many times." },
          { p: "A function can take inputs, called parameters, and give back a result." },
          { code: "function greet(name) {\n  return \"Hello, \" + name;\n}\nconsole.log(greet(\"Ari\"));" },
          { p: "The first line names the function greet and says it takes one input called name." },
          { p: "The second line builds the text and gives it back with return." },
          { p: "The last line calls greet with \"Ari\" and prints Hello, Ari." },
          { list: [
            "function names the block.",
            "The ( ) holds the inputs.",
            "return sends a value back.",
            "You call it by writing its name and ( )."
          ] },
          { p: "Small functions make code easy to read and easy to fix." },
          { p: "Give each function one job. A function that does one thing is easy to test." }
        ],
        tryIt: "Add a second function called shout that returns name in upper case text. Call it with your name.",
        questions: [
          { q: "What is a function?", a: "A named block of steps you can call again." },
          { q: "What does return do?", a: "It sends a value back from the function." },
          { q: "How do you call a function named greet?", a: "Write greet() with the inputs inside the brackets." }
        ]
      }
    ]
  }
];

window.GROUNDUP_LESSONS = [];
window.GROUNDUP_TRACKS.forEach(function (track) {
  track.lessons.forEach(function (lesson) {
    var copy = {};
    Object.keys(lesson).forEach(function (key) {
      copy[key] = lesson[key];
    });
    copy.track = track.id;
    copy.trackName = track.name;
    copy.accent = track.accent;
    window.GROUNDUP_LESSONS.push(copy);
  });
});