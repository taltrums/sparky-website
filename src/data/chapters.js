export const chapters = [{
  id: 1,
  title: "What is Electricity? The Foundation",
  icon: "⚛️",
  image: "/img/ch1.jpg",
  lesson: {
    intro: "Before we talk about power stations and pylons, you need to understand what electricity actually IS.",
    content: ["**Everything is made of atoms.** Atoms have a nucleus (the centre) with tiny particles called **electrons** around it.", "Electrons have a negative charge. In metals like copper, some electrons are loose and can drift from atom to atom.", "When those electrons are pushed along a wire, that flow = **electricity.** That's it. Moving charge = power.", "**Voltage** is the 'push' that forces the electrons to move. Think of it like water pressure in a pipe — more pressure, more push.", "**Current** is how much is actually flowing, measured in **amps (A).** Voltage pushes, current flows.", "Electricity needs a **complete loop** to flow. Break the loop (like switching off a light) and the flow stops.", "**Fun fact:** the electrons themselves move slower than a snail! But the *push* travels down the wire at close to the speed of light — that's why the light comes on instantly."],
    comprehensionQuiz: {
      question: "What is electricity?",
      correctAnswer: "Electrons flowing through a wire",
      options: ["Electrons flowing through a wire", "Magic that powers lights", "Heat from a power station", "Water in copper pipes"],
      explanation: "Electricity is the flow of electric charge — in a wire, that's electrons being pushed along."
    },
    learningQuiz: [{
      question: "What do we call the 'push' that forces electrons to move?",
      correctAnswer: "Voltage",
      options: ["Voltage", "Current", "Power", "Resistance"],
      explanation: "Voltage is the electrical pressure — it's what pushes the electrons along the wire."
    }, {
      question: "What is current measured in?",
      correctAnswer: "Amps (A)",
      options: ["Volts (V)", "Amps (A)", "Watts (W)", "Hertz (Hz)"],
      explanation: "Current is the flow, measured in amps. Voltage is measured in volts."
    }, {
      question: "Why does a light go off when you flip the switch?",
      correctAnswer: "The switch breaks the loop, so current can't flow",
      options: ["The switch breaks the loop, so current can't flow", "The switch uses up the electricity", "The bulb runs out of electrons", "The switch sends power back to the station"],
      explanation: "Electricity needs a complete loop. A switch simply opens a gap in it."
    }]
  }
}, {
  id: 2,
  title: "Where Does It Come From? Power Stations",
  icon: "🏭",
  image: "/img/ch2.jpg",
  lesson: {
    intro: "Electricity doesn't just appear. It's made. And there are loads of different ways to make it.",
    content: ["**Gas Power Stations:** burn gas to create heat → heat water → make steam → steam spins turbines → turbines spin generators → electricity.", "**Coal Power Stations:** worked the same way using coal. **The UK closed its last one in 2024** — coal power is now history here.", "**Nuclear Power Stations:** a nuclear reaction creates INTENSE heat (no burning) → heats water → steam → turbines → electricity. Huge output, no carbon emissions while running.", "**Hydroelectric (Water):** water from a dam flows downhill with force → spins turbines → generators → electricity.", "**Wind Power:** wind pushes giant blades → blades spin a generator → electricity. Only works when it's windy.", "**Solar Power:** sunlight hits solar panels → electrons get knocked loose → electricity. No spinning at all.", "**The common link?** Almost all of them use the same trick: **spin a generator.** Different fuel, same result."],
    comprehensionQuiz: {
      question: "What do gas, nuclear, hydro and wind all have in common?",
      correctAnswer: "They all spin a generator to make electricity",
      options: ["They all burn fuel", "They all spin a generator to make electricity", "They all use water", "They all produce carbon"],
      explanation: "The magic behind almost all power generation is the same: spin something. Steam, wind or falling water does the spinning."
    },
    learningQuiz: [{
      question: "What do gas and nuclear power stations use to spin their turbines?",
      correctAnswer: "Steam",
      options: ["Steam", "Wind", "Magnets", "Batteries"],
      explanation: "Both create heat to boil water into high-pressure steam. The steam pushes the turbine round."
    }, {
      question: "Which power source doesn't spin anything at all?",
      correctAnswer: "Solar",
      options: ["Wind", "Hydro", "Solar", "Nuclear"],
      explanation: "Solar panels turn sunlight straight into electricity. No turbine, no generator."
    }, {
      question: "What happened to coal power in the UK in 2024?",
      correctAnswer: "The last coal power station closed",
      options: ["It doubled", "The last coal power station closed", "It became the main source", "It moved offshore"],
      explanation: "Ratcliffe-on-Soar, the UK's last coal power station, shut down in September 2024."
    }]
  }
}, {
  id: 3,
  title: "Inside a Power Station: Heat to Spin",
  icon: "🔥",
  image: "/img/ch3.jpg",
  lesson: {
    intro: "Let's walk through a gas or nuclear power station, step by step, and see how heat becomes movement.",
    content: ["1️⃣ **Fuel:** gas is burned, or a nuclear reaction gives off heat.", "2️⃣ **Boiler:** that heat boils water.", "3️⃣ **Steam:** the water becomes high-pressure steam — like a kettle, but massive.", "4️⃣ **Turbine:** the steam blasts through rows of blades and spins them **thousands of times a minute.**", "5️⃣ **Generator:** the turbine is connected to a generator on the same shaft. Turbine spins = generator spins = electricity. (Chapter 5 explains how.)", "**What about the cooling towers?** The used steam is cooled back into water so it can be used again. That white cloud from a cooling tower is **water vapour, not smoke.**", "**Fun fact:** even good power stations lose a lot of energy as heat. Modern gas stations turn only around **half** the fuel's energy into electricity."],
    comprehensionQuiz: {
      question: "In a gas or nuclear power station, what actually spins the turbine?",
      correctAnswer: "High-pressure steam",
      options: ["The fuel itself", "High-pressure steam", "A big electric motor", "The cooling tower"],
      explanation: "Heat boils water into steam, and the steam pushes the turbine blades round."
    },
    learningQuiz: [{
      question: "Put these in order: steam, fuel, turbine, boiler",
      correctAnswer: "Fuel → boiler → steam → turbine",
      options: ["Steam → fuel → boiler → turbine", "Fuel → boiler → steam → turbine", "Turbine → steam → boiler → fuel", "Boiler → turbine → fuel → steam"],
      explanation: "Fuel makes heat, the boiler uses it to make steam, the steam spins the turbine."
    }, {
      question: "What comes out of a cooling tower?",
      correctAnswer: "Water vapour",
      options: ["Smoke", "Water vapour", "Electricity", "Gas"],
      explanation: "Cooling towers cool the steam back into water. The white cloud is just water vapour."
    }, {
      question: "Roughly how much of the fuel's energy does a modern gas station turn into electricity?",
      correctAnswer: "Around half",
      options: ["All of it", "Around half", "About 1%", "More than it puts in"],
      explanation: "A lot of energy is lost as heat. Around half becoming electricity is good for a power station."
    }]
  }
}, {
  id: 4,
  title: "Wind, Solar & Hydro",
  icon: "🌬️",
  image: "/img/ch4.jpg",
  lesson: {
    intro: "More and more of the UK's electricity now comes from nature. Here's how each one works — and its catch.",
    content: ["**Wind:** the wind pushes the blades, the blades turn a shaft, and the shaft spins a **generator** inside the turbine's head. The UK has some of the biggest offshore wind farms in the world.", "**The catch with wind:** no wind, no power. And in a storm, turbines shut down to protect themselves.", "**Solar:** solar panels turn sunlight straight into electricity. But they make **DC** (one-direction current). A box called an **inverter** turns it into **AC** to match the grid. (Chapter 6 explains AC and DC.)", "**The catch with solar:** nothing at night, and much less on a grey winter day.", "**Hydro:** water falls from a height, spins a turbine, which spins a generator.", "**Pumped storage — a giant battery:** when there's spare power, water is pumped UP into a mountain lake. When power is needed, it's let back DOWN through turbines. It can go from standby to full power in about a minute."],
    comprehensionQuiz: {
      question: "What's the biggest weakness of wind and solar power?",
      correctAnswer: "They only work when the weather allows",
      options: ["They are too loud", "They only work when the weather allows", "They use too much fuel", "They make too much power"],
      explanation: "No wind, no wind power. No sun, no solar power. That's why the grid needs other sources ready to step in."
    },
    learningQuiz: [{
      question: "What does a solar inverter do?",
      correctAnswer: "Turns the panels' DC into AC for the grid",
      options: ["Stores sunlight", "Turns the panels' DC into AC for the grid", "Cools the panels", "Points the panels at the sun"],
      explanation: "Panels make DC. The grid and your home use AC. The inverter converts it."
    }, {
      question: "How does pumped storage work like a battery?",
      correctAnswer: "It pumps water uphill with spare power, then releases it through turbines when needed",
      options: ["It stores electricity in the water", "It pumps water uphill with spare power, then releases it through turbines when needed", "It uses chemical batteries under the lake", "It only works in summer"],
      explanation: "Lifting water stores energy. Letting it fall back through turbines gets that energy back as electricity."
    }, {
      question: "Where is a wind turbine's generator?",
      correctAnswer: "In the head at the top, behind the blades",
      options: ["Underground", "In the head at the top, behind the blades", "In each blade tip", "At the nearest substation"],
      explanation: "The blades turn a shaft into the turbine's head (called the nacelle), where the generator sits."
    }]
  }
}, {
  id: 5,
  title: "Generators: Turning Spin into Electricity",
  icon: "⚙️",
  image: "/img/ch5.jpg",
  lesson: {
    intro: "Okay, so you've got something spinning. Now what? How does spinning actually CREATE electricity?",
    content: ["**This is where generators come in.** A generator is basically a magnet spinning inside coils of wire.", "When a magnet moves past a wire, its invisible **magnetic field** pushes the electrons in the wire. Moving electrons = electricity. This is called **electromagnetic induction.**", "In a simple generator, **faster spin or a stronger magnet = more voltage.**", "**Big power station generators are clever:** they use an **electromagnet** that can be made stronger or weaker. That's how they control the voltage — they don't change the speed.", "**Why not change the speed?** Because the speed sets the **frequency.** UK generators spin at a steady speed (often **3,000 times a minute**) to make exactly **50Hz.**", "**The voltage coming out of a big generator is very high already — tens of thousands of volts.** But wait... we're about to make it WAY higher."],
    comprehensionQuiz: {
      question: "How does a generator create electricity?",
      correctAnswer: "A spinning magnet pushes electrons through coils of wire",
      options: ["A spinning magnet pushes electrons through coils of wire", "It burns fuel inside the wire", "It uses a giant battery", "Heat from steam turns into electricity directly"],
      explanation: "As the magnet spins, its magnetic field pushes electrons along the coils. Moving electrons = electricity."
    },
    learningQuiz: [{
      question: "What is it called when a moving magnet makes electricity in a wire?",
      correctAnswer: "Electromagnetic induction",
      options: ["Electromagnetic induction", "Static electricity", "Combustion", "Radiation"],
      explanation: "Electromagnetic induction — a moving magnetic field pushes electrons in a nearby wire."
    }, {
      question: "How do big power station generators control their voltage?",
      correctAnswer: "By making their electromagnet stronger or weaker",
      options: ["By spinning faster or slower", "By making their electromagnet stronger or weaker", "By adding more steam", "By using thicker cables"],
      explanation: "Speed is kept steady to hold 50Hz. Voltage is controlled by the strength of the electromagnet."
    }, {
      question: "Why do UK grid generators spin at a steady speed?",
      correctAnswer: "To keep the frequency at 50Hz",
      options: ["To save fuel", "To keep the frequency at 50Hz", "To stay quiet", "To keep the voltage at 230V"],
      explanation: "Spin speed sets the frequency. Every generator on the grid spins in step to keep 50Hz."
    }]
  }
}, {
  id: 6,
  title: "AC vs DC: Why the Grid Uses AC",
  icon: "〰️",
  image: "/img/ch6.jpg",
  lesson: {
    intro: "Not all electricity flows the same way. There are two types, and the grid picked one for a very good reason.",
    content: ["**DC (Direct Current):** flows in **one direction only.** Batteries and solar panels make DC.", "**AC (Alternating Current):** keeps **changing direction**, back and forth. This is what a spinning generator makes naturally — as the magnet turns, the push flips one way, then the other.", "**In the UK, mains AC does 50 complete back-and-forth cycles every second.** That's **50Hz (hertz).** The USA uses 60Hz.", "**Why the grid uses AC:** AC works with **transformers**, which can step voltage up or down easily. You'll see in the next chapters why that's a big deal.", "**Fun fact — the War of the Currents:** in the 1880s, Thomas Edison backed DC and Nikola Tesla backed AC. AC won, mainly because of transformers."],
    comprehensionQuiz: {
      question: "What's the difference between AC and DC?",
      correctAnswer: "DC flows one way; AC keeps changing direction",
      options: ["AC is stronger than DC", "DC flows one way; AC keeps changing direction", "DC is only used outdoors", "There is no difference"],
      explanation: "DC = one direction (like a battery). AC = back and forth (like the mains)."
    },
    learningQuiz: [{
      question: "What frequency is UK mains electricity?",
      correctAnswer: "50Hz",
      options: ["50Hz", "60Hz", "100Hz", "230Hz"],
      explanation: "50 cycles every second. The USA uses 60Hz."
    }, {
      question: "Which of these makes DC?",
      correctAnswer: "A battery",
      options: ["A battery", "A power station generator", "A wall socket", "The National Grid"],
      explanation: "Batteries (and solar panels) make DC. The grid and your sockets are AC."
    }, {
      question: "Why does the grid use AC instead of DC?",
      correctAnswer: "AC works with transformers, so voltage can be changed easily",
      options: ["AC is cheaper to make in batteries", "AC works with transformers, so voltage can be changed easily", "DC can't light bulbs", "AC is safer to touch"],
      explanation: "Transformers only work with AC. Being able to change voltage is what makes the whole grid possible."
    }]
  }
}, {
  id: 7,
  title: "Why High Voltage? The Transmission Problem",
  icon: "⚡",
  image: "/img/ch7.jpg",
  lesson: {
    intro: "Electricity has to travel a LONG way from power stations to towns and cities. But there's a catch...",
    content: ["**Power loss:** when current flows through a wire, the wire heats up. That heat is wasted energy.", "**The key:** the loss depends on the **current**. And it's not a fair fight — **double the current = four times the heat loss.**", "**The trick:** the same amount of power can be sent as **high voltage with low current**, or **low voltage with high current.** (Power = voltage × current.)", "**So we crank the voltage up** — and the current drops right down. Less current = much less heat wasted.", "**This is done by a step-up transformer** at the power station. It takes the generator's output and boosts it to **400,000 or 275,000 volts** for the main grid.", "**Think of it like moving people:** you could send 100 cars or 2 coaches. Same people, far fewer vehicles clogging the road. High voltage is the coach."],
    comprehensionQuiz: {
      question: "Why is voltage boosted before sending electricity long distances?",
      correctAnswer: "Higher voltage means lower current, so much less power is lost as heat",
      options: ["Higher voltage means lower current, so much less power is lost as heat", "To make it travel faster", "To make it safer for people", "Because generators can't make low voltage"],
      explanation: "Losses come from current heating the wires. Boost the voltage, the current drops, and far less is wasted."
    },
    learningQuiz: [{
      question: "If you double the current in a wire, what happens to the heat loss?",
      correctAnswer: "It goes up four times",
      options: ["It halves", "It stays the same", "It doubles", "It goes up four times"],
      explanation: "Heat loss rises with the current squared. 2 × 2 = 4 times the loss."
    }, {
      question: "What device boosts the voltage at the power station?",
      correctAnswer: "A step-up transformer",
      options: ["A step-up transformer", "A generator", "A fuse", "A battery"],
      explanation: "A step-up transformer increases voltage (and lowers current) ready for the grid."
    }, {
      question: "What voltages does the main National Grid use?",
      correctAnswer: "400kV and 275kV",
      options: ["400kV and 275kV", "230V", "11kV", "1,000kV"],
      explanation: "400,000 and 275,000 volts — high enough to keep losses low across the country."
    }]
  }
}, {
  id: 8,
  title: "The National Grid: Pylons and Transmission",
  icon: "📡",
  image: "/img/ch8.jpg",
  lesson: {
    intro: "See those massive metal towers in the countryside? Those are pylons. They carry electricity across the entire country.",
    content: ["**Pylons hold up the transmission lines** carrying 400,000 or 275,000 volts. 132,000-volt lines carry power on to regions and big towns.", "**400kV lines** are the motorways of electricity — the biggest, longest routes.", "**The wires on pylons are bare metal — no plastic coating!** The air around them is the insulator. That's why they're kept so high up.", "**Those strings of discs hanging from the arms are insulators** (glass or ceramic). They stop the electricity jumping into the metal tower. **Longer string = higher voltage.**", "**The National Grid** connects power stations, wind farms and solar farms all over the country into **one big network**, so power made anywhere can be used anywhere.", "**Fun fact:** every generator connected to the grid spins in step at 50Hz — the whole country's grid works like one giant machine."],
    comprehensionQuiz: {
      question: "What is the National Grid?",
      correctAnswer: "One big network connecting power stations to the whole country",
      options: ["A single power station", "One big network connecting power stations to the whole country", "A backup battery", "A solar farm"],
      explanation: "The National Grid links all the power sources together, so power made anywhere can be used anywhere."
    },
    learningQuiz: [{
      question: "What insulates the bare wires on a pylon?",
      correctAnswer: "The air around them",
      options: ["A thick plastic coating", "The air around them", "Rubber gloves", "Nothing — they're not insulated"],
      explanation: "Overhead lines are bare metal. Distance through the air keeps them insulated — that's why they're high up."
    }, {
      question: "What are the strings of discs hanging from pylon arms?",
      correctAnswer: "Insulators that stop electricity reaching the tower",
      options: ["Insulators that stop electricity reaching the tower", "Bird scarers", "Batteries", "Weights to keep the wires straight"],
      explanation: "Glass or ceramic insulators hold the wires away from the metal tower. Longer strings for higher voltages."
    }, {
      question: "Which is the highest voltage on the UK grid?",
      correctAnswer: "400kV",
      options: ["400kV", "275kV", "132kV", "230V"],
      explanation: "400kV lines are the main motorways of the grid."
    }]
  }
}, {
  id: 9,
  title: "Keeping the Grid Balanced",
  icon: "⚖️",
  image: "/img/ch9.jpg",
  lesson: {
    intro: "Here's something most people never think about: the grid has to make exactly as much electricity as everyone is using — every single second.",
    content: ["**The grid can't store much electricity.** So supply and demand have to match, second by second.", "**A control room watches the whole country** and tells power stations, wind farms and storage when to ramp up or down. (In Britain this is the **National Energy System Operator**.)", "**Frequency is the warning light.** If demand is higher than supply, generators slow slightly and the frequency drops below 50Hz. Too much supply, it rises. It must stay close to 50Hz.", "**The half-time kettle surge:** at the end of a big TV moment, millions of people put the kettle on at once. Controllers watch the TV schedule and get extra power ready!", "**The record:** after England v West Germany in the 1990 World Cup semi-final, demand jumped by around **2,800 megawatts** in minutes.", "**Fast helpers:** pumped storage and big batteries can react in seconds when demand suddenly jumps."],
    comprehensionQuiz: {
      question: "Why must supply and demand match every second?",
      correctAnswer: "The grid can't store much electricity, so it must be made as it's used",
      options: ["To keep electricity bills the same", "The grid can't store much electricity, so it must be made as it's used", "Because pylons can only carry one amount", "It doesn't matter if they match"],
      explanation: "With little storage, the grid has to make exactly what's being used, all the time."
    },
    learningQuiz: [{
      question: "What happens to the grid frequency if demand is higher than supply?",
      correctAnswer: "It drops below 50Hz",
      options: ["It rises above 50Hz", "It drops below 50Hz", "It stays exactly at 50Hz", "It turns into DC"],
      explanation: "Generators slow slightly under the extra load, so frequency falls. Controllers add supply to bring it back."
    }, {
      question: "What is the 'half-time kettle surge'?",
      correctAnswer: "A sudden jump in demand when millions boil kettles after a big TV event",
      options: ["A faulty kettle design", "A sudden jump in demand when millions boil kettles after a big TV event", "A power cut at half-time", "A type of fuse"],
      explanation: "It's real — controllers plan for it by watching the TV schedule."
    }, {
      question: "Which can react to a sudden jump in demand in seconds?",
      correctAnswer: "Pumped storage and big batteries",
      options: ["A coal power station", "Pumped storage and big batteries", "A new pylon", "The electricity meter"],
      explanation: "Storage can respond almost instantly while slower power stations ramp up."
    }]
  }
}, {
  id: 10,
  title: "Substations: Stepping Down",
  icon: "🔌",
  image: "/img/ch10.jpg",
  lesson: {
    intro: "Okay, so electricity is travelling at 400kV on pylons. But your home needs 230V. How does it come down? Transformers again.",
    content: ["**Transformers** use two coils of wire wrapped round an iron core. They can take voltage **up** or **down** — but only with AC.", "**Step-up transformers** increase voltage and lower current (at the power station).", "**Step-down transformers** decrease voltage (in substations, getting closer to homes).", "Here's the journey down:", "1️⃣ **Main grid:** 400kV / 275kV", "2️⃣ **Grid substation:** stepped down to **132kV** for regional lines", "3️⃣ **Primary substation:** stepped down to **33kV**, then **11kV**", "4️⃣ **Local transformer on your street:** 11kV stepped down to **400V / 230V**", "**Why in stages?** High voltage is efficient for long distances, so it's kept high for as long as possible and only brought down close to where it's used. Each stage feeds a smaller area."],
    comprehensionQuiz: {
      question: "Why is voltage stepped down in several stages?",
      correctAnswer: "It's kept high for as long as possible, then brought down closer to where it's used",
      options: ["It's kept high for as long as possible, then brought down closer to where it's used", "Transformers only work once", "To make the electricity travel faster", "Because each town wants a different frequency"],
      explanation: "High voltage saves energy over distance. Each step down feeds a smaller and smaller area."
    },
    learningQuiz: [{
      question: "What do transformers do?",
      correctAnswer: "Change voltage up or down",
      options: ["Change voltage up or down", "Store electricity", "Generate electricity", "Cool power lines"],
      explanation: "Transformers are voltage converters. Step-up increases voltage. Step-down decreases it."
    }, {
      question: "What voltage does the local transformer on your street step down to?",
      correctAnswer: "400V / 230V",
      options: ["400V / 230V", "132kV", "33kV", "400kV"],
      explanation: "The final transformer delivers 400V between phases and 230V for homes."
    }, {
      question: "Why don't transformers work on DC?",
      correctAnswer: "They need a changing (alternating) current to work",
      options: ["DC is too strong", "They need a changing (alternating) current to work", "DC is only for batteries", "They do work on DC"],
      explanation: "Transformers rely on a constantly changing magnetic field, which only AC creates."
    }]
  }
}, {
  id: 11,
  title: "Three-Phase vs Single-Phase",
  icon: "🔀",
  image: "/img/ch11.jpg",
  lesson: {
    intro: "Here's something most people don't know: the grid actually carries electricity as THREE separate supplies at once.",
    content: ["**Three-phase:** power stations generate three AC supplies, each one a third of a cycle behind the next. Together they deliver smooth, steady power.", "**Why three?** A single AC supply dips to zero 100 times a second. With three overlapping, the total power never drops. Great for big motors and heavy machinery.", "**Single-phase:** just ONE of those three phases, plus a neutral. Simpler — and it's what most UK homes get.", "**The voltages:** between one phase and neutral = **230V** (homes). Between two phases = **400V** (businesses and industry).", "**Sharing out the load:** houses on a street are spread across the three phases — some on phase 1, some on 2, some on 3 — so no phase gets overloaded.", "**In the UK:** homes usually receive 230V single-phase. Factories and big buildings receive 400V three-phase."],
    comprehensionQuiz: {
      question: "Why is three-phase used for big machines and the grid?",
      correctAnswer: "The three supplies overlap, so power is smooth and never drops to zero",
      options: ["The three supplies overlap, so power is smooth and never drops to zero", "Homes need three phases", "It's safer to touch", "It reduces the frequency"],
      explanation: "One phase dips to zero 100 times a second. Three overlapping phases keep the power flowing smoothly."
    },
    learningQuiz: [{
      question: "How many phases does a typical UK home receive?",
      correctAnswer: "One (single-phase)",
      options: ["One (single-phase)", "Three", "Two", "None — it's DC"],
      explanation: "Most UK homes get one phase at 230V."
    }, {
      question: "What's the voltage between two phases?",
      correctAnswer: "400V",
      options: ["230V", "400V", "11kV", "110V"],
      explanation: "Phase to neutral is 230V. Phase to phase is 400V."
    }, {
      question: "Why are houses on a street spread across different phases?",
      correctAnswer: "To balance the load so no phase is overloaded",
      options: ["To make bills cheaper", "To balance the load so no phase is overloaded", "Because houses need different voltages", "It's random"],
      explanation: "Spreading homes evenly across the three phases keeps the local transformer balanced."
    }]
  }
}, {
  id: 12,
  title: "The Final Mile: To Your Street",
  icon: "🏠",
  image: "/img/ch12.jpg",
  lesson: {
    intro: "You're almost there. Electricity has travelled from power station to pylon to substation. Now it comes down your street.",
    content: ["**The local transformer:** in towns it's usually a green metal box or a small brick building. In the countryside it's often on a pole. It takes **11kV** down to **400V / 230V.**", "**One transformer can feed dozens — sometimes hundreds — of homes.**", "**Low-voltage cables** then run under the pavement (or overhead on poles), and each house gets its own **service cable** branching off.", "**Two names to know:** the **line** delivers the supply, and the **neutral** is the return path. **Both carry current** — never treat the neutral as safe.", "**And the earth?** How your house gets its earth depends on the type of supply. That's a big topic — Volume 2 covers it properly.", "**The complete journey:** Power station → Generator → Step-up transformer → Pylons → Substations → Street transformer → **your house.**", "**Next stop: Volume 2.** We follow the service cable into the house — the cut-out, the meter, the tails and the consumer unit."],
    comprehensionQuiz: {
      question: "What does the local street transformer do?",
      correctAnswer: "Steps 11kV down to 400V / 230V for homes",
      options: ["Steps 11kV down to 400V / 230V for homes", "Generates electricity for the street", "Measures how much each house uses", "Boosts voltage to 400kV"],
      explanation: "The street transformer is the last step down — from 11kV to the 230V your home uses."
    },
    learningQuiz: [{
      question: "Does the neutral carry current?",
      correctAnswer: "Yes — it's the return path, so it carries current too",
      options: ["No — it's always safe", "Yes — it's the return path, so it carries current too", "Only at night", "Only in three-phase"],
      explanation: "Current goes out on the line and comes back on the neutral. Always treat both as live."
    }, {
      question: "Roughly how many homes can one street transformer feed?",
      correctAnswer: "Dozens to hundreds",
      options: ["Just one", "Dozens to hundreds", "Millions", "Exactly ten"],
      explanation: "One transformer usually feeds a street or a small estate."
    }, {
      question: "What's the correct order of the journey?",
      correctAnswer: "Power station → step-up → pylons → substations → street transformer → home",
      options: ["Power station → step-up → pylons → substations → street transformer → home", "Home → pylons → power station → substation", "Street transformer → pylons → power station → home", "Power station → home → pylons"],
      explanation: "Made, stepped up, transmitted, stepped down in stages, then delivered."
    }]
  }
}];
