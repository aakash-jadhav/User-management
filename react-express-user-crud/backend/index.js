// ============================================
// EXPRESS SERVER EXPLANATION
// ============================================
// Express is a framework that makes it easy to create a web server
// A server is like a waiter in a restaurant:
//   - It receives requests (orders) from clients (customers)
//   - It processes the request (goes to kitchen)
//   - It sends back responses (serves the food)
// In our case: React frontend sends requests, Express processes them, sends data back

// ============================================
// REQUIRING MODULES (Importing packages)
// ============================================
// require() brings in code from installed packages
const express = require('express');  // Express framework for creating server
const mysql = require('mysql2');     // MySQL database driver (lets us talk to MySQL)
const cors = require('cors');        // CORS = Cross-Origin Resource Sharing
                                     // Allows React app (different port) to talk to this server

// ============================================
// SETTING UP THE SERVER
// ============================================
// Create an Express app (this is our server)
const app = express();
const PORT = 3000;  // Port number - like a door number for the server
                     // Frontend will send requests to http://localhost:3000

// ============================================
// MIDDLEWARE EXPLANATION
// ============================================
// Middleware is code that runs between receiving a request and sending a response
// Think of it like a security guard or receptionist:
//   - Every request must go through middleware first
//   - Middleware can check, modify, or log the request
//   - Then it either passes the request along or stops it
// Middleware runs in the order it's defined (top to bottom)

// CORS Middleware: Allows React app to talk to this server
// Without this, browser blocks requests from different ports (security feature)
// This middleware allows our React app (port 3001) to talk to our backend (port 3000)
app.use(cors());

// JSON Parser Middleware: Lets us read JSON data from requests
// When frontend sends user data as JSON, this converts it to JavaScript object
// Without this, req.body would be undefined
app.use(express.json());

// ============================================
// DATABASE CONNECTION
// ============================================
// MySQL is like a filing cabinet that stores all our data in an organized way
// Tables are like drawers, rows are like files, columns are like file properties
// createConnection() sets up the connection info (doesn't connect yet)
const db = mysql.createConnection({
  host: 'mysql-8b6d20d-user-d665.d.aivencloud.com',  // Where the database server is
  user: 'avnadmin',                                    // Username to log in
  password: 'AVNS_ImdiNdGvbN00xz1ppzm',               // Password to log in
  database: 'defaultdb',                               // Which database to use
  port: 26144                                          // Port number for database connection
});

// ============================================
// TABLE CREATION FUNCTION
// ============================================
// This function creates the users table if it doesn't exist
// It runs automatically when server starts (after connecting to database)
// IF NOT EXISTS means it won't error if the table already exists (safe to run multiple times)
function createUsersTable() {
  // SQL query to create the table
  // SQL (Structured Query Language) is how we talk to databases
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,  -- Auto-incrementing number (1, 2, 3...)
                                           -- PRIMARY KEY means unique identifier
      name VARCHAR(100) NOT NULL,         -- Text up to 100 characters, required
      email VARCHAR(100) NOT NULL,         -- Text up to 100 characters, required
      age INT NOT NULL,                    -- Integer (whole number), required
      phone VARCHAR(20) NOT NULL,          -- Text up to 20 characters, required
      city VARCHAR(100) NOT NULL           -- Text up to 100 characters, required
    )
  `;
  
  // Execute the SQL query
  // db.query() sends the SQL to the database
  // Callback function runs when database responds (error or success)
  db.query(createTableQuery, (error, results) => {
    if (error) {
      console.error('Error creating users table:', error);
      return;  // Stop here if there's an error
    }
    console.log('Users table is ready!');  // Success message
  });
}

// ============================================
// CONNECTING TO DATABASE
// ============================================
// db.connect() actually connects to the MySQL database
// This is separate from createConnection() which just sets up the info
// The callback function runs when connection attempt finishes
db.connect((error) => {
  if (error) {
    // If connection failed, log the error and stop
    console.error('Error connecting to database:', error);
    return;
  }
  // If connection succeeded, log success message
  console.log('Connected to MySQL database!');
  
  // After successfully connecting, create the table if it doesn't exist
  // This ensures the table exists before we try to use it
  createUsersTable();
});

// ============================================
// CUSTOM MIDDLEWARE: Request Logger
// ============================================
// This is our own custom middleware (not from a package)
// It runs before every request to log what's happening
// Middleware is useful for:
//   - Logging requests (like we're doing here)
//   - Authentication (checking if user is logged in)
//   - Validation (checking if data is valid)
//   - Error handling
app.use((req, res, next) => {
  // req = request object (contains info about the incoming request)
  // res = response object (used to send data back)
  // next = function that tells Express to continue to next middleware/route
  
  // Log the request method (GET, POST, PUT, DELETE) and the route path
  // This helps us see what requests are coming in
  console.log(`Middleware hit → ${req.method} ${req.path}`);
  
  // next() tells Express to continue to the next step
  // Without next(), the request would stop here and never reach the routes
  // This is like saying "okay, you can proceed"
  next();
});

// ============================================
// READ OPERATION: Get all users
// ============================================
// app.get() handles GET requests (used for reading/fetching data)
// '/users' is the route path (frontend sends request to http://localhost:3000/users)
// When frontend does fetch('/users'), this code runs
app.get('/users', (req, res) => {
  // Step 1: Prepare SQL query
  // SELECT * means "get all columns"
  // FROM users means "from the users table"
  // * is a wildcard meaning "all columns"
  const query = 'SELECT * FROM users';
  
  // Step 2: Execute the SQL query
  // db.query() sends SQL to database and waits for response
  // Callback function runs when database responds
  db.query(query, (error, results) => {
    if (error) {
      // If database returns an error, send error response to frontend
      console.error('Error fetching users:', error);
      res.status(500).json({ error: 'Failed to fetch users' });  // 500 = server error
      return;  // Stop here
    }
    
    // Step 3: Send results back to frontend
    // results is an array of user objects from the database
    // res.json() converts JavaScript object/array to JSON and sends it
    // Frontend receives this as the response
    res.json(results);
  });
});

// ============================================
// CREATE OPERATION: Add a new user
// ============================================
// app.post() handles POST requests (used for creating new data)
// '/users' is the route path
// When frontend does fetch('/users', { method: 'POST', ... }), this code runs
app.post('/users', (req, res) => {
  // Step 1: Extract data from request body
  // req.body contains the JSON data sent from frontend
  // Destructuring extracts each property into separate variables
  const { name, email, age, phone, city } = req.body;
  
  // Step 2: Prepare SQL INSERT query
  // INSERT INTO adds a new row to the table
  // (name, email, age, phone, city) lists the columns we're filling
  // VALUES (?, ?, ?, ?, ?) are placeholders for the actual values
  // ? prevents SQL injection attacks (malicious code in user input)
  const query = 'INSERT INTO users (name, email, age, phone, city) VALUES (?, ?, ?, ?, ?)';
  const values = [name, email, age, phone, city];  // Array of values to replace ? placeholders
  
  // Step 3: Execute the query
  db.query(query, values, (error, results) => {
    if (error) {
      // If error, send error response
      console.error('Error creating user:', error);
      res.status(500).json({ error: 'Failed to create user' });
      return;
    }
    
    // Step 4: Send success response
    // res.status(201) means "Created" (successful creation)
    // results.insertId is the auto-generated ID of the new user
    res.status(201).json({ 
      message: 'User created successfully',
      id: results.insertId  // Send back the new user's ID
    });
  });
});

// ============================================
// UPDATE OPERATION: Modify an existing user
// ============================================
// app.put() handles PUT requests (used for updating existing data)
// '/users/:id' - :id is a URL parameter (like a variable in the URL)
// Example: /users/5 means id=5 (we're updating user with ID 5)
app.put('/users/:id', (req, res) => {
  // Step 1: Get the user ID from the URL
  // req.params contains URL parameters
  // If URL is /users/5, then req.params.id = "5"
  const userId = req.params.id;
  
  // Step 2: Get updated data from request body
  const { name, email, age, phone, city } = req.body;
  
  // Step 3: Prepare SQL UPDATE query
  // UPDATE users SET ... modifies existing rows
  // name = ?, email = ? means "set name to first value, email to second value"
  // WHERE id = ? means "only update the row where id matches"
  // This ensures we only update ONE specific user
  const query = 'UPDATE users SET name = ?, email = ?, age = ?, phone = ?, city = ? WHERE id = ?';
  const values = [name, email, age, phone, city, userId];  // Last value is the ID to find
  
  // Step 4: Execute the query
  db.query(query, values, (error, results) => {
    if (error) {
      console.error('Error updating user:', error);
      res.status(500).json({ error: 'Failed to update user' });
      return;
    }
    
    // Step 5: Check if user was found
    // affectedRows tells us how many rows were changed
    // If 0, it means no user with that ID exists
    if (results.affectedRows === 0) {
      res.status(404).json({ error: 'User not found' });  // 404 = Not Found
      return;
    }
    
    // Step 6: Send success response
    res.json({ message: 'User updated successfully' });
  });
});

// ============================================
// DELETE OPERATION: Remove a user
// ============================================
// app.delete() handles DELETE requests (used for removing data)
// '/users/:id' - :id tells us which user to delete
// Example: /users/5 means delete user with ID 5
app.delete('/users/:id', (req, res) => {
  // Step 1: Get the user ID from the URL
  const userId = req.params.id;
  
  // Step 2: Prepare SQL DELETE query
  // DELETE FROM users removes rows from the table
  // WHERE id = ? means "only delete the row where id matches"
  // This ensures we only delete ONE specific user
  const query = 'DELETE FROM users WHERE id = ?';
  
  // Step 3: Execute the query
  // [userId] is an array with one value (the ID to delete)
  db.query(query, [userId], (error, results) => {
    if (error) {
      console.error('Error deleting user:', error);
      res.status(500).json({ error: 'Failed to delete user' });
      return;
    }
    
    // Step 4: Check if user was found
    // affectedRows tells us how many rows were deleted
    // If 0, it means no user with that ID exists
    if (results.affectedRows === 0) {
      res.status(404).json({ error: 'User not found' });  // 404 = Not Found
      return;
    }
    
    // Step 5: Send success response
    res.json({ message: 'User deleted successfully' });
  });
});

// ============================================
// STARTING THE SERVER
// ============================================
// app.listen() starts the server and makes it listen for requests
// PORT is the port number (3000)
// Once this runs, the server is "live" and ready to receive requests
// The callback function runs when server successfully starts
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log('Make sure MySQL is running and the database is set up!');
  console.log('You can now send requests to this server from the frontend!');
});
