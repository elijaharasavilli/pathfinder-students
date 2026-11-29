import type { RawSkillTopics } from "./types";

export const WEB: RawSkillTopics = {
  html: [
    ["html-structure", "HTML document structure", 40, "Every web page starts as an HTML document; a clean structure makes pages readable by browsers, search engines and screen readers.", "Write a page with doctype, head, title, a header, a main section with two paragraphs and a footer.", [
      ["Which declaration tells the browser the page uses HTML5?", ["<!DOCTYPE html>", "<html5>", "<meta html>", "<!HTML>"], 0],
      ["Where does the <title> element go?", ["Inside <body>", "Inside <head>", "Inside <footer>", "Anywhere"], 1],
      ["Which element holds the content visible on the page?", ["<head>", "<meta>", "<body>", "<link>"], 2],
      ["Which tag creates the largest heading?", ["<h6>", "<head>", "<header>", "<h1>"], 3],
      ["What does <meta charset=\"UTF-8\"> do?", ["Sets the text encoding", "Adds a style sheet", "Sets the page language", "Loads a font"], 0],
    ]],
    ["html-semantic", "Semantic tags, links and images", 45, "Semantic tags like <nav> and <article> give meaning to content, which helps accessibility and SEO.", "Build a blog post page using <header>, <nav>, <article>, <aside> and <footer>, with one link and one image with alt text.", [
      ["Which tag is meant for site navigation links?", ["<nav>", "<menu>", "<links>", "<section>"], 0],
      ["Which attribute gives an image a text alternative?", ["title", "src", "alt", "name"], 2],
      ["Which attribute sets a link's destination?", ["src", "href", "link", "to"], 1],
      ["Which tag fits a self-contained blog post?", ["<div>", "<span>", "<aside>", "<article>"], 3],
      ["How do you open a link in a new tab?", ["target=\"_blank\"", "rel=\"new\"", "open=\"tab\"", "href=\"_new\""], 0],
    ]],
    ["html-forms", "Forms and inputs", 45, "Forms are how users sign up, log in and pay; correct inputs and labels make them easy and accessible.", "Create a sign-up form with name, email, password, a country select and a submit button, each with a <label>.", [
      ["Which input type validates email format?", ["type=\"text\"", "type=\"email\"", "type=\"mail\"", "type=\"address\""], 1],
      ["How is a <label> linked to an input?", ["for matches the input id", "name matches the label", "label wraps nothing", "class matches"], 0],
      ["Which attribute makes a field mandatory?", ["needed", "validate", "required", "must"], 2],
      ["Which element creates a dropdown list?", ["<list>", "<dropdown>", "<option>", "<select>"], 3],
      ["Which form method sends data in the URL?", ["GET", "POST", "PUT", "SEND"], 0],
    ]],
  ],
  css: [
    ["css-selectors", "Selectors and the box model", 45, "Selectors decide what you style and the box model decides how big things are; most layout bugs come from these two.", "Style a card: 16px padding, 1px border, 12px radius, 24px margin, and make the card's title red with a class selector.", [
      ["Which selector targets class=\"card\"?", [".card", "#card", "card", "*card"], 0],
      ["What is the box model order from inside out?", ["Content, padding, border, margin", "Content, margin, border, padding", "Padding, content, border, margin", "Border, padding, content, margin"], 0],
      ["What does box-sizing: border-box change?", ["Width includes padding and border", "Removes borders", "Adds margin", "Makes the box inline"], 0],
      ["Which selector has the highest specificity?", ["p", ".note", "#main", "*"], 2],
      ["Which property adds space inside the border?", ["margin", "gap", "padding", "outline"], 2],
    ]],
    ["css-flexbox", "Flexbox layout", 50, "Flexbox is the everyday tool for rows, navbars and centering things, used in almost every modern site.", "Build a navbar with a logo on the left and three links on the right using display: flex and justify-content.", [
      ["Which property starts flexbox on a container?", ["display: flex", "flex: 1", "position: flex", "float: flex"], 0],
      ["Which property aligns items along the main axis?", ["align-items", "justify-content", "align-content", "place-self"], 1],
      ["How do you stack flex items vertically?", ["flex-wrap: wrap", "flex-direction: column", "align-items: column", "display: block"], 1],
      ["Which property adds space between flex items?", ["gap", "space", "margin-between", "padding"], 0],
      ["What does flex: 1 do to an item?", ["Lets it grow to fill free space", "Hides it", "Fixes its width to 1px", "Moves it first"], 0],
    ]],
    ["css-responsive", "Grid and responsive design", 50, "Students and users browse on phones first; responsive layouts with grid and media queries make one site work everywhere.", "Make a 3-column card grid on desktop that becomes 1 column below 600px using CSS grid and a media query.", [
      ["Which rule applies styles only on small screens?", ["@media (max-width: 600px)", "@screen small", "@phone", "@media print"], 0],
      ["What does grid-template-columns: repeat(3, 1fr) make?", ["3 equal columns", "3 rows", "1 column of 3fr", "3px columns"], 0],
      ["Which meta tag is needed for responsive pages on phones?", ["viewport", "charset", "robots", "author"], 0],
      ["Which unit is relative to the root font size?", ["px", "em", "rem", "vh"], 2],
      ["What does 1fr mean in grid?", ["One share of free space", "One frame", "1 pixel", "First row"], 0],
    ]],
  ],
  js: [
    ["js-basics", "Variables, types and operators", 45, "Variables and types are the building blocks of every JavaScript program you will write.", "Write a script that stores your name, age and a list of 3 skills, then logs a sentence using a template literal.", [
      ["Which keyword declares a variable that cannot be reassigned?", ["var", "let", "const", "static"], 2],
      ["What does typeof [] return?", ["\"array\"", "\"object\"", "\"list\"", "\"undefined\""], 1],
      ["What is 2 + \"2\" in JavaScript?", ["4", "\"22\"", "NaN", "Error"], 1],
      ["Which operator checks value and type equality?", ["==", "=", "===", "!="], 2],
      ["Which syntax is a template literal?", ["`Hi ${name}`", "'Hi ${name}'", "\"Hi {name}\"", "Hi + name"], 0],
    ]],
    ["js-functions", "Functions, arrays and objects", 50, "Functions and array methods like map and filter are how you transform data in real apps.", "Given an array of 5 products with name and price, use filter to keep prices under 500 and map to get their names.", [
      ["What does array.map() return?", ["A new array", "The same array", "A number", "Nothing"], 0],
      ["Which method keeps only items that pass a test?", ["map", "filter", "reduce", "forEach"], 1],
      ["How do you read the name property of user?", ["user.name", "user->name", "user::name", "user(name)"], 0],
      ["Which is an arrow function?", ["(a) => a * 2", "function => a", "a -> a * 2", "fn a { a }"], 0],
      ["What does [1,2,3].length return?", ["2", "3", "4", "undefined"], 1],
    ]],
    ["js-dom", "DOM, events and fetch", 55, "The DOM and events make pages interactive, and fetch lets your page talk to APIs.", "Build a button that fetches a random joke from a public API and shows it in a <p> on click.", [
      ["Which method selects the first element matching a CSS selector?", ["document.querySelector", "document.find", "document.select", "getElement"], 0],
      ["Which method attaches a click handler?", ["addEventListener", "onEvent", "attach", "listen"], 0],
      ["What does fetch() return?", ["A Promise", "A string", "JSON directly", "An array"], 0],
      ["Which keyword waits for a Promise inside an async function?", ["wait", "await", "then", "yield"], 1],
      ["How do you read JSON from a fetch response?", ["response.json()", "response.text", "JSON(response)", "response.body()"], 0],
    ]],
  ],
  react: [
    ["react-components", "Components, JSX and props", 50, "React apps are built from small reusable components that receive data through props.", "Create a ProfileCard component that takes name and role props and render it three times with different data.", [
      ["What does a React component return?", ["JSX describing UI", "A CSS file", "A database row", "A URL"], 0],
      ["How does a parent pass data to a child?", ["Props", "State", "Refs only", "Cookies"], 0],
      ["Which attribute replaces class in JSX?", ["class", "className", "cssClass", "styleName"], 1],
      ["Component names must start with…", ["A capital letter", "A number", "An underscore", "use"], 0],
      ["Can a component change its own props?", ["No, props are read-only", "Yes, always", "Only in classes", "Only with refs"], 0],
    ]],
    ["react-state", "State and events with useState", 50, "State is what makes a UI react to the user, from counters to forms.", "Build a counter with + and − buttons and a reset button using useState.", [
      ["What does useState return?", ["[value, setter]", "A Promise", "An object of props", "A ref"], 0],
      ["What happens when state changes?", ["The component re-renders", "The page reloads", "Nothing", "Props reset"], 0],
      ["How do you handle a button click in JSX?", ["onClick={handle}", "onclick=\"handle()\"", "click={handle}", "@click=handle"], 0],
      ["Safest way to update count based on the old value?", ["setCount(c => c + 1)", "count++", "count = count + 1", "setCount(count++)"], 0],
      ["Where should hooks be called?", ["Top level of a component", "Inside loops", "Inside if blocks", "In plain functions only"], 0],
    ]],
    ["react-effects", "Lists, effects and fetching data", 55, "Real apps load data from APIs and render lists; useEffect and keys are how you do it correctly.", "Fetch a list of users from a public API in useEffect and render their names with a key prop.", [
      ["Why do list items need a key?", ["To track items between renders", "For styling", "For SEO", "To sort them"], 0],
      ["useEffect with [] runs…", ["Once after the first render", "On every render", "Never", "Before render"], 0],
      ["Which method renders an array into elements?", ["map", "reduce", "push", "join"], 0],
      ["What is a good key for a list item?", ["A stable unique id", "Math.random()", "The array length", "Always the index"], 0],
      ["What does the dependency array control?", ["When the effect re-runs", "The component's props", "CSS order", "Routing"], 0],
    ]],
  ],
  nodejs: [
    ["node-intro", "Node.js runtime and npm", 40, "Node lets you run JavaScript on servers, and npm gives you access to millions of packages.", "Initialise a project with npm init, install one package and run a script that prints the current date.", [
      ["What is Node.js?", ["A JavaScript runtime outside the browser", "A database", "A CSS framework", "A browser"], 0],
      ["Which file lists a project's dependencies?", ["package.json", "node.config", "index.html", "deps.txt"], 0],
      ["Which command installs a package?", ["npm install", "npm get", "node add", "npm fetch"], 0],
      ["Which folder holds installed packages?", ["node_modules", "packages", "lib", "vendor"], 0],
      ["Which engine runs JavaScript in Node?", ["V8", "Gecko", "WebKit", "JVM"], 0],
    ]],
    ["node-modules", "Modules and the file system", 45, "Splitting code into modules and reading files are daily tasks in backend work.", "Write a module that exports a function, import it in another file, and use fs to write its output to a text file.", [
      ["Which syntax imports an ES module?", ["import x from './x.js'", "include x", "using x", "require <x>"], 0],
      ["Which core module works with files?", ["fs", "http", "path", "os"], 0],
      ["Which module helps join folder paths safely?", ["path", "url", "fs", "util"], 0],
      ["What does export default do?", ["Sets the module's main export", "Deletes a module", "Runs the file", "Imports all"], 0],
      ["Node handles many requests mainly through…", ["An event loop with async I/O", "One thread per request", "Blocking calls", "Multiple browsers"], 0],
    ]],
    ["node-express", "Building a server with Express", 55, "Express is the most common way to build APIs in Node and appears in many backend interviews.", "Build an Express server with GET /hello returning JSON and POST /notes that stores a note in memory.", [
      ["Which method defines a GET route in Express?", ["app.get()", "app.route()", "app.fetch()", "app.read()"], 0],
      ["How do you send JSON from a handler?", ["res.json(data)", "req.json(data)", "res.send.json", "return json"], 0],
      ["Which middleware parses JSON bodies?", ["express.json()", "express.body()", "bodyJSON()", "app.parse()"], 0],
      ["Where are URL params like /users/:id read?", ["req.params", "req.query", "res.params", "req.body"], 0],
      ["What starts the server listening?", ["app.listen(port)", "app.start()", "server.open()", "node.run()"], 0],
    ]],
  ],
  apis: [
    ["api-http", "HTTP methods and status codes", 40, "Every app talks over HTTP; knowing methods and status codes lets you read and debug any API.", "Use your browser's Network tab on any site and note 5 requests with their method and status code.", [
      ["Which method usually creates a resource?", ["GET", "POST", "DELETE", "HEAD"], 1],
      ["What does status 404 mean?", ["Not found", "Server error", "Created", "Unauthorized"], 0],
      ["Which status means success with new resource created?", ["200", "201", "301", "500"], 1],
      ["What does a 500 status indicate?", ["Server error", "Client typo", "Redirect", "Success"], 0],
      ["Which method should not change data?", ["GET", "POST", "PUT", "PATCH"], 0],
    ]],
    ["api-rest", "REST design and JSON", 45, "REST conventions make APIs predictable, so other developers can use yours without asking.", "Design the endpoints for a todo API (list, get, create, update, delete) with paths and methods.", [
      ["A RESTful path for one user with id 5 is…", ["/users/5", "/getUser?id=5", "/user-five", "/users/get/5"], 0],
      ["What format do most REST APIs use?", ["JSON", "CSV", "PDF", "XML only"], 0],
      ["Which method replaces a whole resource?", ["PUT", "GET", "OPTIONS", "TRACE"], 0],
      ["REST APIs should be…", ["Stateless between requests", "Session-only", "Single-endpoint", "Browser-only"], 0],
      ["Which is valid JSON?", ["{\"name\": \"Asha\"}", "{name: 'Asha'}", "(name=Asha)", "<name>Asha</name>"], 0],
    ]],
    ["api-postman", "Testing APIs with Postman and auth", 45, "Testing APIs and handling keys or tokens is a daily skill for developers and testers.", "In Postman, call a public API, add a header, save the request in a collection and write one test for status 200.", [
      ["Where is an API token usually sent?", ["Authorization header", "URL fragment", "Cookie name", "HTML meta"], 0],
      ["What does 401 mean?", ["Unauthorized", "Forbidden page", "Not found", "Too many requests"], 0],
      ["What does 429 mean?", ["Too many requests", "Created", "Moved", "Bad gateway"], 0],
      ["What is a query parameter?", ["?key=value in the URL", "A header", "The body", "A cookie"], 0],
      ["Why use a Postman collection?", ["To group and reuse requests", "To host APIs", "To write CSS", "To deploy apps"], 0],
    ]],
  ],
};
