/*
 * GroundUp lesson data. Plain text only. No build step.
 *
 * Each lesson has:
 *   id        short id, used in the page address (lesson.html?l=l1)
 *   number    the order shown on the page
 *   title     short title
 *   summary   one line about what you will learn
 *   content   short blocks: { p: "text" }, { list: [...] } or { code: "text" }
 *   tryIt     one simple task at the end
 *   questions three quick check questions, each with { q, a }
 */
window.GROUNDUP_LESSONS = [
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
    id: "l4",
    number: 4,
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
  }
];
