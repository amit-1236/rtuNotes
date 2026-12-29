// Study guides link to selected catalog slugs. A subject's database identity stays year-based.
export const ordinals = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"];
export const yearDescriptions = {
  1: "Find RTU first-year notes for semesters 1 and 2. Check your group for physics and chemistry, then revise engineering maths and programming.",
  2: "Browse RTU second-year CSE subjects for semesters 3 and 4. Revise data structures, digital electronics, databases and computer networks.",
  3: "Find RTU third-year CSE notes and PYQs for semesters 5 and 6. Review operating systems, compiler design, machine learning and cloud computing.",
  4: "Prepare for RTU final-year exams and project discussions in semesters 7 and 8. Explore IoT, big data analytics and electives in your syllabus.",
};

export const semesterGuides = [
  {
    number: 1,
    focus: "Maths I and programming",
    description: "Practise matrices and the basics of programming. Check your first-year timetable for the physics or chemistry group.",
    example: "Trace a loop by hand",
    note: "For a loop that adds the integers from 1 to 4, write two columns for the counter and the running sum. The sums should be 1, 3, 6 and 10. A final sum of 6 means the last iteration was skipped.",
    subjects: [
      ["Engineering Mathematics I", "1-engineering-mathematics-1"],
      ["Programming for Problem Solving", "1-programming-for-problem-solving"],
      ["Engineering Physics", "1-engineering-physics"],
    ],
  },
  {
    number: 2,
    focus: "Maths II and basic engineering",
    description: "Review differential equations and first-year engineering fundamentals. Pick the lab and theory subjects assigned to your group.",
    example: "Check an initial condition",
    note: "For dy/dx = 2x, integration gives y = x² + C. If y(0) = 3, then C = 3. Differentiate the answer and check the initial value separately to catch a missing constant.",
    subjects: [
      ["Engineering Mathematics II", "1-engineering-mathematics-2"],
      ["Engineering Chemistry", "1-engineering-chemistry"],
      ["Basic Electrical Engineering", "1-basic-electrical-engineering"],
    ],
  },
  {
    number: 3,
    focus: "Data structures and digital electronics",
    description: "Trace stack operations, practise logic circuits and work through object-oriented programming questions for RTU CSE.",
    example: "Compare a stack with a queue",
    note: "Insert A, B and C in that order. A stack removes C first because the last item goes out first. A queue removes A first. Draw both states after one removal before solving a longer trace.",
    subjects: [
      ["Data Structures and Algorithms", "2-data-structures-and-algorithms"],
      ["Digital Electronics", "2-digital-electronics"],
      ["Object Oriented Programming", "2-object-oriented-programming"],
    ],
  },
  {
    number: 4,
    focus: "DBMS, networks and computation",
    description: "Revise database keys, network protocols and finite automata. Pair each definition with a small table or state diagram.",
    example: "Choose a key for an enrolment table",
    note: "A student can join several courses and a course can have many students. If each student can enrol in a course only once, the student ID and course ID together identify one row. Neither column does that alone.",
    subjects: [
      ["Database Management System", "2-database-management-system"],
      ["Theory of Computation", "2-theory-of-computation"],
      ["Data Communication and Computer Networks", "2-data-communication-and-computer-networks"],
    ],
  },
  {
    number: 5,
    focus: "Operating systems and compiler design",
    description: "Browse operating systems and compiler design resources. Practise CPU scheduling, parsing and algorithm analysis with past exam questions.",
    example: "Calculate waiting time in FCFS",
    note: "Three processes arrive together in order A, B, C with CPU bursts of 4, 2 and 3 ms. Under first-come, first-served scheduling their waiting times are 0, 4 and 6 ms. The average is 10/3 ms.",
    subjects: [
      ["Operating System", "3-operating-system"],
      ["Compiler Design", "3-compiler-design"],
      ["Analysis of Algorithms", "3-analysis-of-algorithms"],
    ],
  },
  {
    number: 6,
    focus: "Machine learning and cloud computing",
    description: "Work through classification metrics, cloud service models and computer architecture. Connect theory questions to your Python lab exercises.",
    example: "Separate precision from recall",
    note: "A model labels 12 items positive. Nine are correct and it misses six other positives. Precision is 9/12 or 75% of the predicted positives. Recall is 9/15 or 60% of the actual positives.",
    subjects: [
      ["Machine Learning", "3-machine-learning"],
      ["Cloud Computing", "3-cloud-computing"],
      ["Computer Architecture and Organization", "3-computer-architecture-and-organization"],
    ],
  },
  {
    number: 7,
    focus: "Internet of Things and project work",
    description: "Review IoT architecture and prepare for a project viva. Follow a sensor reading from the device to the application.",
    example: "Draw a sensor data path",
    note: "For a classroom temperature monitor, sketch the sensor, controller, gateway and dashboard. Label the data at each step. If the network drops, explain where readings can be buffered and how timestamps preserve their order.",
    subjects: [["Internet of Things", "4-internet-of-things"]],
  },
  {
    number: 8,
    focus: "Big data analytics and final revision",
    description: "Prepare for big data analytics questions and lab discussions. Use a small dataset to explain how distributed processing works.",
    example: "Trace a word count",
    note: "Split “red blue” and “red green” across two workers. Each emits a count of one for every word. Group the results by word, then sum the counts. Red has two occurrences, while blue and green have one each.",
    subjects: [["Big Data Analytics", "4-big-data-analytics"]],
  },
];

export function yearOf(semester) {
  return Math.ceil(semester / 2);
}

export function guidesForYear(year) {
  return semesterGuides.filter(guide => yearOf(guide.number) === year);
}
