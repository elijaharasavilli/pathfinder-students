import type { RawSkillTopics } from "./types";

export const DATA: RawSkillTopics = {
  sql: [
    ["sql-select", "SELECT, WHERE and ORDER BY", 40, "SQL is how almost every company reads its data; SELECT queries are the first thing interviews test.", "On a students table, select names with marks above 75, ordered from highest to lowest, top 5 only.", [
      ["Which clause filters rows?", ["WHERE", "ORDER BY", "GROUP BY", "FROM"], 0],
      ["Which sorts results descending?", ["ORDER BY marks DESC", "SORT marks DOWN", "ORDER marks -1", "GROUP BY DESC"], 0],
      ["Which returns every column?", ["SELECT *", "SELECT ALL COLUMNS", "SELECT #", "GET *"], 0],
      ["How do you match names starting with A?", ["LIKE 'A%'", "= 'A*'", "LIKE '%A'", "STARTS 'A'"], 0],
      ["Which removes duplicate rows from results?", ["DISTINCT", "UNIQUE ROWS", "DEDUPE", "ONLY"], 0],
    ]],
    ["sql-group", "Aggregates and GROUP BY", 45, "Reports like 'sales per city' are aggregates; this is daily work for analysts.", "Find the average marks per department, and only show departments with average above 70 using HAVING.", [
      ["Which function counts rows?", ["COUNT()", "SUM()", "TOTAL()", "NUM()"], 0],
      ["Which filters groups after GROUP BY?", ["HAVING", "WHERE", "FILTER", "LIMIT"], 0],
      ["AVG(price) returns…", ["The mean price", "The highest price", "The count", "The median"], 0],
      ["Columns in SELECT with GROUP BY must be…", ["Grouped or aggregated", "Numeric only", "Primary keys", "Indexed"], 0],
      ["Which gives the largest value?", ["MAX()", "TOP()", "HIGH()", "UPPER()"], 0],
    ]],
    ["sql-joins", "JOINs across tables", 55, "Real data lives in many tables; JOINs bring them together and are a top interview topic.", "Join orders and customers to list each order with the customer's name, then find customers with no orders using LEFT JOIN.", [
      ["INNER JOIN returns…", ["Only matching rows in both tables", "All rows of both", "Left rows only", "No rows"], 0],
      ["LEFT JOIN keeps…", ["All rows from the left table", "Only matches", "All rows from the right", "Nothing unmatched"], 0],
      ["Unmatched columns in a LEFT JOIN show…", ["NULL", "0", "Empty string", "Error"], 0],
      ["Tables are usually joined on…", ["A key column like customer_id", "Row number", "Column order", "Table name"], 0],
      ["Which finds rows with no match after LEFT JOIN?", ["WHERE right.id IS NULL", "WHERE right.id = 0", "HAVING NULL", "NOT JOIN"], 0],
    ]],
  ],
  excel: [
    ["excel-basics", "Formulas, references and formatting", 40, "Excel is used in every office; formulas save hours of manual work.", "Build a marks sheet with SUM, AVERAGE and a percentage column using an absolute reference for total marks.", [
      ["Every Excel formula starts with…", ["=", "+", "#", "@"], 0],
      ["What does $A$1 mean?", ["An absolute reference", "A currency value", "A named range", "An error"], 0],
      ["Which adds a range?", ["=SUM(A1:A10)", "=ADD(A1:A10)", "=TOTAL A1-A10", "=PLUS(A1,A10)"], 0],
      ["Which counts non-empty cells?", ["COUNTA", "COUNT", "SUM", "LEN"], 0],
      ["What does #DIV/0! mean?", ["Division by zero", "Missing sheet", "Wrong text", "Circular link"], 0],
    ]],
    ["excel-lookup", "IF, VLOOKUP and XLOOKUP", 45, "Lookups join data across sheets; this is the most asked Excel skill in analyst interviews.", "Use IF to mark Pass/Fail at 40 marks and XLOOKUP to fetch each student's department from another sheet.", [
      ["IF(A1>=40, \"Pass\", \"Fail\") returns Pass when…", ["A1 is 40 or more", "A1 is under 40", "A1 is text", "Always"], 0],
      ["VLOOKUP searches the lookup value in…", ["The first column of the range", "Any row", "The last column", "Headers only"], 0],
      ["For an exact match VLOOKUP's last argument is…", ["FALSE", "TRUE", "1", "Blank"], 0],
      ["An advantage of XLOOKUP is…", ["It can look left", "It is slower", "It needs sorting", "It returns errors only"], 0],
      ["Which hides errors with a fallback?", ["IFERROR", "ISERROR", "NOERROR", "CATCH"], 0],
    ]],
    ["excel-pivot", "Pivot tables and charts", 45, "Pivot tables summarise thousands of rows in seconds and are a favourite for reporting.", "Create a pivot table of sales by region and month, then a column chart from it.", [
      ["A pivot table is used to…", ["Summarise data", "Write macros", "Protect sheets", "Import fonts"], 0],
      ["Pivot 'Values' area usually holds…", ["Sums or counts", "Row labels", "Filters", "Sheet names"], 0],
      ["After source data changes, a pivot needs…", ["Refresh", "Recreate always", "Save as CSV", "Nothing ever"], 0],
      ["Which chart suits trends over time?", ["Line chart", "Pie chart", "Doughnut", "Radar"], 0],
      ["Data should be stored as … before pivoting", ["A clean table with headers", "Merged cells", "Images", "Colours only"], 0],
    ]],
  ],
  stats: [
    ["stats-central", "Mean, median, mode and spread", 40, "Summaries like mean and spread are how you describe any dataset in one line.", "For the marks 45, 60, 60, 72, 90 compute mean, median, mode, range and standard deviation.", [
      ["Median of 3, 7, 9 is…", ["7", "6.3", "9", "3"], 0],
      ["Which is least affected by outliers?", ["Median", "Mean", "Range", "Sum"], 0],
      ["Mode is…", ["The most frequent value", "The middle value", "The average", "The largest value"], 0],
      ["Standard deviation measures…", ["Spread around the mean", "The centre", "Sample size", "Skew only"], 0],
      ["Mean of 2, 4, 6 is…", ["4", "6", "12", "3"], 0],
    ]],
    ["stats-prob", "Probability and distributions", 45, "Probability underlies A/B tests, risk and machine learning.", "Simulate 100 coin flips in Excel or Python and compare the share of heads with 0.5.", [
      ["Probability of heads on a fair coin?", ["0.5", "1", "0.25", "0"], 0],
      ["Probabilities always lie between…", ["0 and 1", "-1 and 1", "0 and 100", "1 and 10"], 0],
      ["A normal distribution is…", ["Bell-shaped and symmetric", "Flat", "Always skewed", "Only positive"], 0],
      ["In a normal distribution about 68% of data is within…", ["1 standard deviation", "2 standard deviations", "3 means", "The median only"], 0],
      ["Independent events A and B: P(A and B) =", ["P(A) × P(B)", "P(A) + P(B)", "P(A) − P(B)", "1"], 0],
    ]],
    ["stats-inference", "Sampling, correlation and hypothesis tests", 50, "Inference lets you draw honest conclusions from samples instead of guesses.", "Collect height and weight of 10 friends, compute correlation, and explain whether it proves causation.", [
      ["Correlation of +1 means…", ["Perfect positive linear relation", "No relation", "Negative relation", "Causation"], 0],
      ["Correlation implies causation?", ["No", "Yes", "Only above 0.5", "Only in samples"], 0],
      ["A p-value below 0.05 usually means…", ["Reject the null hypothesis", "Accept the null for sure", "Data is wrong", "Sample is too big"], 0],
      ["A random sample helps avoid…", ["Bias", "Variance", "Mean", "Charts"], 0],
      ["The null hypothesis usually states…", ["No effect or difference", "A big effect", "The result you want", "A correlation"], 0],
    ]],
  ],
  powerbi: [
    ["bi-load", "Loading and cleaning data", 45, "Dashboards are only as good as their data; cleaning takes most of a BI analyst's time.", "Load a sales CSV into Power BI or Tableau, fix data types, remove blank rows and rename columns.", [
      ["Power BI's tool for cleaning data is…", ["Power Query", "DAX Studio", "Power Pivot only", "Excel macros"], 0],
      ["Dates stored as text should be…", ["Converted to a date type", "Deleted", "Kept as text", "Merged"], 0],
      ["Removing duplicates helps avoid…", ["Double-counting", "Slow fonts", "Colour errors", "Security issues"], 0],
      ["In Tableau, numbers are usually…", ["Measures", "Dimensions", "Filters", "Sheets"], 0],
      ["Categories like 'City' are usually…", ["Dimensions", "Measures", "Parameters", "Totals"], 0],
    ]],
    ["bi-model", "Relationships and measures", 50, "A good data model with measures makes every chart correct and fast.", "Build a star schema with a Sales fact table and Date and Product tables, then write a Total Sales measure.", [
      ["A star schema has…", ["One fact table linked to dimension tables", "Only one table", "Tables in a chain", "No keys"], 0],
      ["Power BI's formula language is…", ["DAX", "SQL", "M only", "VBA"], 0],
      ["A typical relationship from dimension to fact is…", ["One-to-many", "Many-to-many always", "One-to-one always", "None"], 0],
      ["Which DAX adds a column of values?", ["SUM", "ADD", "TOTAL", "PLUS"], 0],
      ["Fact tables store…", ["Events like sales", "Only names", "Images", "Settings"], 0],
    ]],
    ["bi-dashboard", "Designing dashboards", 50, "A clear dashboard helps managers decide in seconds; that is the value you deliver.", "Design a one-page sales dashboard with 3 KPIs, a trend line, a bar by region and a date slicer.", [
      ["A KPI card shows…", ["One key number", "A full table", "Raw data", "Code"], 0],
      ["A slicer is used to…", ["Filter visuals interactively", "Delete data", "Write DAX", "Export PDFs"], 0],
      ["Too many colours on a dashboard…", ["Reduce clarity", "Always help", "Speed it up", "Are required"], 0],
      ["Which visual best compares categories?", ["Bar chart", "Line chart", "Map only", "Gauge"], 0],
      ["The most important info should be placed…", ["Top-left", "Bottom-right", "Hidden", "On page 2"], 0],
    ]],
  ],
  ml: [
    ["ml-intro", "What is machine learning", 40, "Knowing the types of ML helps you pick the right approach for each problem.", "List 3 real apps you use and say whether each uses supervised, unsupervised or reinforcement learning.", [
      ["Supervised learning uses…", ["Labelled data", "No data", "Only rewards", "Unlabelled data only"], 0],
      ["Clustering customers is…", ["Unsupervised learning", "Supervised learning", "Reinforcement learning", "Not ML"], 0],
      ["Predicting house price is…", ["Regression", "Classification", "Clustering", "Reduction"], 0],
      ["Spam vs not spam is…", ["Classification", "Regression", "Clustering", "Ranking only"], 0],
      ["Features are…", ["Input variables", "Predictions", "Errors", "Labels only"], 0],
    ]],
    ["ml-regression", "Train/test split and linear regression", 50, "Your first model teaches the full ML workflow: split, train, predict, evaluate.", "Use scikit-learn to train a linear regression on a small housing dataset and report the test R² score.", [
      ["Why split into train and test?", ["To measure performance on unseen data", "To save memory", "To add labels", "To speed training"], 0],
      ["Linear regression fits…", ["A straight line", "A tree", "Clusters", "Rules"], 0],
      ["Which scikit-learn method trains a model?", ["fit()", "train()", "learn()", "run()"], 0],
      ["MSE stands for…", ["Mean squared error", "Max sample estimate", "Model score error", "Mean sum entropy"], 0],
      ["A common split is…", ["80% train, 20% test", "10% train, 90% test", "50/0", "100% test"], 0],
    ]],
    ["ml-classification", "Classification and evaluation", 55, "Accuracy alone can lie; precision and recall tell you if a model is really useful.", "Train a logistic regression on the Iris or Titanic dataset and print accuracy and a confusion matrix.", [
      ["Overfitting means…", ["Great on training, poor on new data", "Poor on everything", "Too little data", "Fast training"], 0],
      ["Precision measures…", ["Correct positives among predicted positives", "All correct predictions", "Missed positives", "Speed"], 0],
      ["Recall measures…", ["Found positives among actual positives", "Wrong predictions", "Model size", "Training time"], 0],
      ["Despite its name, logistic regression is used for…", ["Classification", "Regression only", "Clustering", "Images only"], 0],
      ["A confusion matrix shows…", ["True/false positives and negatives", "Learning rate", "Feature names", "Loss curve"], 0],
    ]],
  ],
  dbms: [
    ["dbms-model", "Tables, keys and ER models", 40, "Keys and ER diagrams are the base of database design and a common viva and interview topic.", "Draw an ER diagram for a library with Books, Members and Loans, marking primary and foreign keys.", [
      ["A primary key must be…", ["Unique and not null", "Text only", "Repeated", "Optional"], 0],
      ["A foreign key…", ["References a key in another table", "Is always unique", "Stores passwords", "Indexes text"], 0],
      ["In an ER diagram, a rectangle is…", ["An entity", "An attribute", "A relationship", "A key"], 0],
      ["Student–Course is usually…", ["Many-to-many", "One-to-one", "None", "One-to-zero"], 0],
      ["A many-to-many relationship needs…", ["A junction table", "No keys", "One table", "A view"], 0],
    ]],
    ["dbms-normal", "Normalization (1NF to 3NF)", 50, "Normalization removes duplicate data and update bugs; it is asked in almost every DBMS interview.", "Take a table with repeated customer details per order and normalise it to 3NF.", [
      ["1NF requires…", ["Atomic values in each cell", "No primary key", "Only numbers", "One table"], 0],
      ["2NF removes…", ["Partial dependency on a composite key", "All keys", "Transitive dependency", "Indexes"], 0],
      ["3NF removes…", ["Transitive dependency", "Atomic values", "Primary keys", "Joins"], 0],
      ["Normalization mainly reduces…", ["Redundancy", "Security", "Speed of reads always", "Tables"], 0],
      ["Denormalization is sometimes done for…", ["Faster reads", "Less storage", "Fewer reads", "Better keys"], 0],
    ]],
    ["dbms-acid", "Transactions, ACID and indexes", 50, "Transactions keep money and orders correct; indexes keep queries fast.", "Write a bank transfer as a transaction with COMMIT and ROLLBACK, and add an index on account_id.", [
      ["A in ACID stands for…", ["Atomicity", "Availability", "Accuracy", "Access"], 0],
      ["ROLLBACK…", ["Undoes the transaction", "Saves it", "Deletes the table", "Adds an index"], 0],
      ["Isolation means…", ["Transactions don't interfere", "Data is encrypted", "Servers are separate", "Tables are split"], 0],
      ["An index mainly speeds up…", ["Reads/lookups", "Inserts always", "Backups", "Deletes always"], 0],
      ["Durability means committed data…", ["Survives crashes", "Can be undone later", "Is cached only", "Expires"], 0],
    ]],
  ],
};
