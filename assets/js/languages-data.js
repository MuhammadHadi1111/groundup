window.LANGUAGES = (function () {
  var langs = [
    { id: "html", name: "HTML", tagline: "HTML is the set of tags that describe the parts of a web page.", usedFor: "Used for: page structure, text, links, images and forms.", startTip: "Start with: a page with one heading and one paragraph.", group: "web", sample: "<!DOCTYPE html>\n<html>\n  <body><h1>Hello</h1></body>\n</html>" },
    { id: "css", name: "CSS", tagline: "CSS is the language that sets how a web page looks.", usedFor: "Used for: colours, fonts, spacing, layout and small motion.", startTip: "Start with: change the colour of one heading.", group: "web", sample: "p {\n  color: blue;\n  font-size: 16px;\n}" },
    { id: "javascript", name: "JavaScript", tagline: "JavaScript is the language that makes web pages do things.", usedFor: "Used for: buttons, forms, data and talking to servers.", startTip: "Start with: show a message when a button is clicked.", group: "web", sample: "console.log(\"Hello\");\n// Change the value\n// Change the value" },
    { id: "typescript", name: "TypeScript", tagline: "TypeScript is JavaScript with types added.", usedFor: "Used for: bigger web apps where mistakes are caught early.", startTip: "Start with: add a type to one variable.", group: "web", sample: "console.log(\"Hello\");\n// Change the value\n// Change the value" },
    { id: "python", name: "Python", tagline: "Python is a plain and readable language for many jobs.", usedFor: "Used for: scripts, web, data, AI and automation.", startTip: "Start with: print one line of text.", group: "general", sample: "print(\"Hello\")\n# Change the value\n# Change the value" },
    { id: "java", name: "Java", tagline: "Java is a typed language that runs on many devices.", usedFor: "Used for: Android apps, servers and large programs.", startTip: "Start with: print Hello from a main method.", group: "general", sample: "class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello\");\n  }\n}" },
    { id: "c", name: "C", tagline: "C is a small language close to the machine.", usedFor: "Used for: systems, drivers and fast programs.", startTip: "Start with: print Hello with printf.", group: "general", sample: "#include <stdio.h>\nint main() {\n  printf(\"Hello\\n\");\n  return 0;\n}" },
    { id: "cpp", name: "C++", tagline: "C++ adds classes and tools to C.", usedFor: "Used for: games, engines and fast desktop apps.", startTip: "Start with: print Hello with cout.", group: "general", sample: "#include <iostream>\nint main() {\n  std::cout << \"Hello\\n\";\n}" },
    { id: "csharp", name: "C#", tagline: "C# is a typed language for .NET apps.", usedFor: "Used for: Windows apps, games with Unity and web APIs.", startTip: "Start with: print Hello with Console.WriteLine.", group: "general", sample: "using System;\nclass Program {\n  static void Main() { Console.WriteLine(\"Hello\"); }\n}" },
    { id: "go", name: "Go", tagline: "Go is a simple language for network programs.", usedFor: "Used for: servers, tools and cloud software.", startTip: "Start with: print Hello from main.", group: "general", sample: "package main\nimport \"fmt\"\nfunc main() { fmt.Println(\"Hello\") }" },
    { id: "rust", name: "Rust", tagline: "Rust checks memory safety at compile time.", usedFor: "Used for: systems, web tools and safe fast code.", startTip: "Start with: print Hello with println!.", group: "general", sample: "fn main() {\n  println!(\"Hello\");\n  // Change the value\n}" },
    { id: "kotlin", name: "Kotlin", tagline: "Kotlin is a modern language on the JVM and Android.", usedFor: "Used for: Android apps and servers.", startTip: "Start with: print Hello from main.", group: "general", sample: "fun main() {\n  println(\"Hello\")\n  // Change the value\n}" },
    { id: "swift", name: "Swift", tagline: "Swift is a language for Apple apps.", usedFor: "Used for: iPhone, iPad and Mac apps.", startTip: "Start with: print Hello from a Swift file.", group: "general", sample: "print(\"Hello\")\n// Change the value\n// Change the value" },
    { id: "dart", name: "Dart", tagline: "Dart is a language for apps and the web.", usedFor: "Used for: Flutter apps and web code.", startTip: "Start with: print Hello from main.", group: "general", sample: "void main() {\n  print(\"Hello\");\n  // Change the value\n}" },
    { id: "php", name: "PHP", tagline: "PHP is a language for web pages on a server.", usedFor: "Used for: websites, forms and server logic.", startTip: "Start with: print Hello from a PHP file.", group: "web", sample: "<?php echo \"Hello\";\n// Change the value\n// Change the value" },
    { id: "ruby", name: "Ruby", tagline: "Ruby is a friendly language for web and scripts.", usedFor: "Used for: web apps and automation.", startTip: "Start with: print Hello with puts.", group: "general", sample: "puts \"Hello\"\n# Change the value\n# Change the value" },
    { id: "sql", name: "SQL", tagline: "SQL is the language for talking to databases.", usedFor: "Used for: read, add, change and remove data.", startTip: "Start with: select one row from a table.", group: "web", sample: "SELECT 'Hello';\n-- Change the value\n-- Change the value" },
    { id: "bash", name: "Bash", tagline: "Bash is the language for terminal commands.", usedFor: "Used for: scripts, files and automation.", startTip: "Start with: print Hello with echo.", group: "general", sample: "echo \"Hello\"\n# Change the value\n# Change the value" },
    { id: "lua", name: "Lua", tagline: "Lua is a small language often used in games.", usedFor: "Used for: game scripts and small tools.", startTip: "Start with: print Hello with print.", group: "general", sample: "print(\"Hello\")\n-- Change the value\n-- Change the value" },
    { id: "r", name: "R", tagline: "R is a language for data and statistics.", usedFor: "Used for: data analysis and charts.", startTip: "Start with: print Hello.", group: "general", sample: "print(\"Hello\")\n# Change the value\n# Change the value" },
    { id: "scratch", name: "Scratch", tagline: "Scratch is a block-based language for beginners.", usedFor: "Used for: first programs and simple games.", startTip: "Start with: make a sprite say Hello.", group: "general", sample: "say \"Hello\"\n// Change the value\n// Change the value" },
    { id: "assembly", name: "Assembly", tagline: "Assembly is a language very close to the machine.", usedFor: "Used for: low-level control and speed.", startTip: "Start with: move a value into a register.", group: "general", sample: "mov eax, 1\n; Change the value\n; Change the value" },
    { id: "elixir", name: "Elixir", tagline: "Elixir is a language for concurrent systems.", usedFor: "Used for: servers and real-time apps.", startTip: "Start with: print Hello with IO.puts.", group: "general", sample: "IO.puts(\"Hello\")\n# Change the value\n# Change the value" },
    { id: "scala", name: "Scala", tagline: "Scala mixes object and functional styles on the JVM.", usedFor: "Used for: data tools and large systems.", startTip: "Start with: print Hello with println.", group: "general", sample: "println(\"Hello\")\n// Change the value\n// Change the value" }
  ];

  return langs.map(function (lang) {
    var lessons = [];
    for (var i = 1; i <= 12; i++) {
      var ready = i <= 4;
      var stage = i <= 4 ? "Basics" : (i <= 8 ? "Core" : "Advanced");
      var lesson = {
        id: lang.id + "-" + i,
        number: i,
        title: lang.name + " lesson " + i,
        stage: stage,
        summary: ready ? lang.tagline : (i <= 8 ? "Core ideas for " + lang.name + "." : "Advanced ideas for " + lang.name + "."),
        ready: ready
      };
      if (ready) {
        lesson.blocks = [lang.tagline, lang.usedFor, lang.startTip];
        lesson.code = lang.sample;
        lesson.tryIt = "Run the example. Change one value. Run it again.";
        lesson.check = [
          { q: "What is " + lang.name + "?", a: lang.tagline },
          { q: "What is " + lang.name + " used for?", a: lang.usedFor },
          { q: "What should you do after you run the example?", a: "Change one thing and run it again." }
        ];
      }
      lessons.push(lesson);
    }
    return {
      id: lang.id,
      name: lang.name,
      tagline: lang.tagline,
      usedFor: lang.usedFor,
      startTip: lang.startTip,
      group: lang.group,
      lessons: lessons
    };
  });
})();
