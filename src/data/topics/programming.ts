import type { RawSkillTopics } from "./types";

export const PROGRAMMING: RawSkillTopics = {
  python: [
    ["py-basics", "Python syntax, variables and input", 40, "Python is the most common first language for data, AI and automation roles.", "Write a program that asks for two numbers with input(), converts them with int() and prints their sum and average.", [
      ["How does Python mark code blocks?", ["Indentation", "Curly braces", "begin/end", "Semicolons"], 0],
      ["What does input() return?", ["A string", "An int", "A float", "A list"], 0],
      ["Which converts \"5\" to the number 5?", ["int(\"5\")", "num(\"5\")", "\"5\".int()", "parse(5)"], 0],
      ["What is 7 // 2 in Python?", ["3", "3.5", "4", "1"], 0],
      ["Which prints Hello?", ["print(\"Hello\")", "echo Hello", "console.log(\"Hello\")", "printf Hello"], 0],
    ]],
    ["py-control", "Conditions, loops and functions", 45, "Loops and functions let you automate repetitive work, which is the heart of programming.", "Write a function is_prime(n) and print all primes from 1 to 50 with a for loop.", [
      ["Which keyword defines a function?", ["def", "func", "function", "fn"], 0],
      ["What does range(3) produce?", ["0, 1, 2", "1, 2, 3", "0, 1, 2, 3", "3"], 0],
      ["Which is Python's 'else if'?", ["elif", "elseif", "else if", "ifelse"], 0],
      ["Which statement exits a loop early?", ["break", "stop", "exit", "return loop"], 0],
      ["What does a function return without a return statement?", ["None", "0", "False", "Error"], 0],
    ]],
    ["py-data", "Lists, dicts and files", 50, "Lists and dictionaries hold almost all real data you will process in Python.", "Read a small CSV of names and marks, store them in a dict and print the topper.", [
      ["Which creates a dictionary?", ["{\"a\": 1}", "[\"a\", 1]", "(\"a\", 1)", "<a=1>"], 0],
      ["How do you add an item to a list?", ["list.append(x)", "list.add(x)", "list.push(x)", "list.insert x"], 0],
      ["What is the index of the first element?", ["0", "1", "-1", "Any"], 0],
      ["Which safely opens and closes a file?", ["with open(...) as f:", "open.close()", "file.read()", "f = file()"], 0],
      ["Which is immutable?", ["tuple", "list", "dict", "set"], 0],
    ]],
  ],
  java: [
    ["java-basics", "Java syntax, types and main()", 45, "Java runs huge enterprise systems and Android apps, and is common in campus placement tests.", "Write a Java program that declares int, double, boolean and String variables and prints them.", [
      ["Where does a Java program start?", ["public static void main(String[] args)", "start()", "init()", "run()"], 0],
      ["Which type stores true/false?", ["boolean", "bool", "bit", "Boolean only"], 0],
      ["Java source compiles to…", ["Bytecode for the JVM", "Machine code directly", "JavaScript", "Python"], 0],
      ["Which ends a statement?", [";", ":", ".", "newline"], 0],
      ["Is Java statically typed?", ["Yes", "No", "Only in classes", "Only for strings"], 0],
    ]],
    ["java-control", "Loops, arrays and methods", 50, "Loops, arrays and methods are tested in nearly every coding round.", "Write a method that returns the largest number in an int array and test it with 3 arrays.", [
      ["How do you get an array's size?", ["arr.length", "arr.size()", "len(arr)", "arr.count"], 0],
      ["Default value of an int array element?", ["0", "null", "undefined", "-1"], 0],
      ["Which loop always runs at least once?", ["do-while", "for", "while", "for-each"], 0],
      ["Which keyword returns a value from a method?", ["return", "yield", "give", "out"], 0],
      ["How do you compare two Strings' content?", ["a.equals(b)", "a == b", "a.same(b)", "a === b"], 0],
    ]],
    ["java-collections", "Collections: ArrayList and HashMap", 50, "Collections are how Java code stores real data; ArrayList and HashMap appear everywhere.", "Count how many times each word appears in a sentence using a HashMap<String, Integer>.", [
      ["Which grows automatically as you add items?", ["ArrayList", "int[]", "String", "char[]"], 0],
      ["HashMap stores…", ["Key-value pairs", "Only keys", "Sorted lists", "Single values"], 0],
      ["Which method adds to an ArrayList?", ["add()", "push()", "append()", "insert()"], 0],
      ["Which reads a value by key from a HashMap?", ["get(key)", "read(key)", "find(key)", "at(key)"], 0],
      ["Average lookup time in a HashMap is…", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 0],
    ]],
  ],
  c: [
    ["c-basics", "C syntax, types and printf", 40, "C teaches how computers really work and is still used in embedded systems and operating systems.", "Write a C program that reads two integers with scanf and prints their sum, difference and product.", [
      ["Which header provides printf?", ["stdio.h", "stdlib.h", "string.h", "math.h"], 0],
      ["Which format specifier prints an int?", ["%d", "%s", "%f", "%c"], 0],
      ["Where does a C program start?", ["main()", "start()", "begin()", "init()"], 0],
      ["Why does scanf need &x?", ["It needs the variable's address", "For style", "To print x", "To free x"], 0],
      ["Size of char in C is…", ["1 byte", "2 bytes", "4 bytes", "Depends on text"], 0],
    ]],
    ["c-control", "Loops, arrays and functions", 45, "Loops, arrays and functions in C are common in placement aptitude and coding tests.", "Write a function that reverses an int array in place and print the result.", [
      ["Array indexes in C start at…", ["0", "1", "-1", "Any"], 0],
      ["Strings in C end with…", ["'\\0'", "'\\n'", "EOF", "'.'"], 0],
      ["What does a function prototype declare?", ["Its name, return type and parameters", "Its body", "A macro", "A struct"], 0],
      ["Arrays are passed to functions as…", ["A pointer to the first element", "A full copy", "A string", "A struct"], 0],
      ["Which loop suits a known number of iterations?", ["for", "goto", "switch", "if"], 0],
    ]],
    ["c-pointers", "Pointers and memory", 55, "Pointers and memory are the most asked C interview topic and explain bugs in every language.", "Write swap(int *a, int *b) and a program that allocates an array with malloc, fills it and frees it.", [
      ["What does &x give?", ["The address of x", "The value of x", "x squared", "A copy of x"], 0],
      ["What does *p give when p points to x?", ["The value of x", "The address of p", "Null", "Size of x"], 0],
      ["Which function allocates heap memory?", ["malloc", "alloc", "new", "create"], 0],
      ["What must follow every malloc when done?", ["free", "delete", "close", "clear"], 0],
      ["A pointer that points to nothing should be…", ["NULL", "0xFF", "-1", "Random"], 0],
    ]],
  ],
  cpp: [
    ["cpp-basics", "C++ syntax, cin/cout and references", 45, "C++ is the top choice for competitive programming and performance-critical software.", "Write a C++ program that reads 5 numbers with cin into a vector and prints their sum with cout.", [
      ["Which header provides cout?", ["<iostream>", "<stdio>", "<print>", "<output>"], 0],
      ["What does int &r = x; create?", ["A reference to x", "A pointer", "A copy", "An array"], 0],
      ["Which operator outputs with cout?", ["<<", ">>", "->", "::"], 0],
      ["What does 'using namespace std;' allow?", ["Using std names without std::", "Faster code", "Importing files", "Garbage collection"], 0],
      ["Which keyword lets the compiler infer a type?", ["auto", "var", "let", "type"], 0],
    ]],
    ["cpp-stl", "STL: vector, map and sort", 50, "The STL saves you from writing data structures by hand; it is essential for coding rounds.", "Read words, store counts in a std::map, then sort a vector of pairs by count.", [
      ["Which container is a dynamic array?", ["vector", "list", "map", "set"], 0],
      ["std::map keeps keys…", ["Sorted", "Random", "Insertion order", "Hashed only"], 0],
      ["Which algorithm sorts a vector?", ["std::sort", "std::order", "vector.sort()", "qsort only"], 0],
      ["Which container stores unique sorted values?", ["set", "vector", "deque", "stack"], 0],
      ["Average lookup in unordered_map is…", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 0],
    ]],
    ["cpp-classes", "Classes, constructors and memory", 55, "Classes and RAII are how large C++ systems stay safe and organised.", "Write a BankAccount class with a constructor, deposit/withdraw methods and a private balance.", [
      ["What runs when an object is created?", ["Constructor", "Destructor", "Main", "Template"], 0],
      ["What runs when an object goes out of scope?", ["Destructor", "Constructor", "Copy", "Nothing"], 0],
      ["Default access for class members is…", ["private", "public", "protected", "friend"], 0],
      ["Which smart pointer owns an object alone?", ["unique_ptr", "shared_ptr", "weak_ptr", "raw pointer"], 0],
      ["new must be paired with…", ["delete", "free", "drop", "release"], 0],
    ]],
  ],
  oop: [
    ["oop-classes", "Classes and objects", 40, "OOP is how most large codebases are organised and a must-know interview topic.", "Model a Student class with name, roll number and a method that returns a greeting; create 3 objects.", [
      ["A class is…", ["A blueprint for objects", "An object", "A function", "A variable"], 0],
      ["An object is…", ["An instance of a class", "A class definition", "A file", "A loop"], 0],
      ["Data inside an object is called…", ["Attributes / fields", "Loops", "Packages", "Imports"], 0],
      ["Functions inside a class are called…", ["Methods", "Macros", "Modules", "Lambdas only"], 0],
      ["Which keyword usually creates an object in Java?", ["new", "make", "create", "object"], 0],
    ]],
    ["oop-pillars", "Encapsulation and inheritance", 45, "Encapsulation keeps data safe and inheritance reuses code; both appear in every OOP interview.", "Create a Vehicle base class and Car and Bike subclasses that override a describe() method.", [
      ["Encapsulation means…", ["Hiding data behind methods", "Copying classes", "Running in parallel", "Deleting objects"], 0],
      ["Inheritance lets a class…", ["Reuse another class's members", "Hide all methods", "Run faster", "Avoid objects"], 0],
      ["Which access level hides a field from other classes?", ["private", "public", "global", "static"], 0],
      ["A subclass is also called…", ["Child class", "Parent class", "Interface", "Object"], 0],
      ["Getters and setters support…", ["Encapsulation", "Recursion", "Sorting", "Networking"], 0],
    ]],
    ["oop-poly", "Polymorphism and abstraction", 45, "Polymorphism and abstraction let you write flexible code that works with many types.", "Define a Shape interface with area(), implement Circle and Rectangle, and print areas from one list.", [
      ["Method overriding is…", ["Runtime polymorphism", "Compile-time polymorphism", "Encapsulation", "Inheritance only"], 0],
      ["Method overloading means…", ["Same name, different parameters", "Same name in subclass", "Deleting methods", "Private methods"], 0],
      ["An abstract class can…", ["Have abstract and concrete methods", "Be instantiated directly", "Have no methods ever", "Only be final"], 0],
      ["An interface mainly defines…", ["A contract of methods", "Stored data", "A UI", "A database"], 0],
      ["Abstraction means…", ["Showing what, hiding how", "Showing all details", "Copying code", "Only using classes"], 0],
    ]],
  ],
  dsa: [
    ["dsa-complexity", "Time complexity and Big-O", 45, "Big-O lets you judge if code will scale; every coding interview asks about it.", "Write the complexity of 5 small code snippets (single loop, nested loop, binary search, etc.) and justify each.", [
      ["Complexity of one loop over n items?", ["O(n)", "O(1)", "O(n²)", "O(log n)"], 0],
      ["Complexity of two nested loops over n?", ["O(n²)", "O(n)", "O(2n)", "O(log n)"], 0],
      ["Binary search runs in…", ["O(log n)", "O(n)", "O(1)", "O(n log n)"], 0],
      ["Accessing arr[i] costs…", ["O(1)", "O(n)", "O(log n)", "O(i)"], 0],
      ["Big-O describes…", ["Growth as input grows", "Exact seconds", "Memory brand", "Code length"], 0],
    ]],
    ["dsa-arrays", "Arrays, strings and two pointers", 55, "Array and string problems make up most first-round coding questions.", "Solve: check if a string is a palindrome, and find a pair with a given sum in a sorted array using two pointers.", [
      ["Two pointers on a sorted array usually start…", ["At both ends", "Both at 0", "In the middle", "At random"], 0],
      ["Reversing an array in place needs extra space of…", ["O(1)", "O(n)", "O(n²)", "O(log n)"], 0],
      ["A sliding window is useful for…", ["Subarray/substring ranges", "Tree height", "Graph colouring", "Sorting"], 0],
      ["Inserting at the start of an array costs…", ["O(n)", "O(1)", "O(log n)", "Free"], 0],
      ["A hash map helps find duplicates in…", ["O(n)", "O(n²)", "O(n³)", "O(2ⁿ)"], 0],
    ]],
    ["dsa-structures", "Stacks, queues, linked lists and recursion", 60, "These structures and recursion are the base for trees, graphs and dynamic programming.", "Implement a stack with push/pop, use it to check balanced brackets, and write factorial recursively.", [
      ["A stack follows…", ["LIFO", "FIFO", "Random", "Sorted"], 0],
      ["A queue follows…", ["FIFO", "LIFO", "Priority only", "Random"], 0],
      ["Every recursive function needs…", ["A base case", "A loop", "A global", "Two parameters"], 0],
      ["Linked list access by index costs…", ["O(n)", "O(1)", "O(log n)", "O(n²)"], 0],
      ["Which structure checks balanced brackets best?", ["Stack", "Queue", "Heap", "Graph"], 0],
    ]],
  ],
};
