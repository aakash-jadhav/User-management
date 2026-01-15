// ============================================
// CRUD EXPLANATION
// ============================================
// CRUD stands for Create, Read, Update, Delete
// This is what we're doing:
// - CREATE: Add a new user to the list
// - READ: Display all users in the table
// - UPDATE: Edit an existing user's information
// - DELETE: Remove a user from the list

// ============================================
// LOCALSTORAGE EXPLANATION
// ============================================
// localStorage is like a small database in your browser
// It stores data as key-value pairs (like a dictionary or phone book)
// - Key: 'users' (the name we use to find our data)
// - Value: A string containing our array of users
// Data stays even after you close the browser (persistent storage)
// Each website has its own localStorage (data doesn't mix between sites)
// Note: localStorage only stores strings, so we convert objects to strings using JSON

// ============================================
// GETTING HTML ELEMENTS
// ============================================
// document.getElementById() finds an HTML element by its id attribute
// We store these in variables so we can use them later
// Think of it like getting a remote control for each part of the page
const userForm = document.getElementById('user-form');        // The entire form
const userIdInput = document.getElementById('user-id');      // Hidden field for user ID
const nameInput = document.getElementById('name');          // Name input field
const emailInput = document.getElementById('email');        // Email input field
const ageInput = document.getElementById('age');            // Age input field
const phoneInput = document.getElementById('phone');        // Phone input field
const cityInput = document.getElementById('city');         // City input field
const submitBtn = document.getElementById('submit-btn');     // Submit button
const cancelBtn = document.getElementById('cancel-btn');     // Cancel button
const formTitle = document.getElementById('form-title');   // Form title (h2 element)
const usersTableBody = document.getElementById('users-tbody'); // Table body where rows go

// ============================================
// TRACKING STATE
// ============================================
// This variable tracks if we're editing a user or adding a new one
// false = adding new user, true = editing existing user
// We use this to decide what happens when form is submitted
let isEditing = false;

// ============================================
// EVENT LISTENERS
// ============================================
// Event listeners "listen" for things to happen (like clicks, form submissions)
// When the event happens, the function runs

// When page loads, automatically show all users from localStorage
// window.addEventListener waits for the page to fully load before running code
window.addEventListener('load', function() {
    displayUsers(); // Call function to show all users
});

// When form is submitted (user clicks "Add User" or "Update User")
// addEventListener attaches a function that runs when the event happens
userForm.addEventListener('submit', function(event) {
    // preventDefault() stops the form from doing its default action
    // Default action = refresh page and send data to server
    // We don't want that - we want to handle it with JavaScript instead
    event.preventDefault();
    
    // Check if we're editing or adding
    // If isEditing is true, update existing user; otherwise, add new user
    if (isEditing) {
        updateUser();
    } else {
        addUser();
    }
});

// When cancel button is clicked, reset form back to "add mode"
cancelBtn.addEventListener('click', function() {
    resetForm(); // Clear form and switch back to adding mode
});

// ============================================
// CREATE OPERATION
// ============================================
// This function adds a new user to localStorage
function addUser() {
    // Step 1: Get all existing users from localStorage
    // This returns an array of user objects (or empty array if none exist)
    const users = getUsersFromStorage();
    
    // Step 2: Create a new user object with form data
    // Date.now() gives current time in milliseconds (guaranteed unique number)
    // .value gets the text the user typed into each input field
    // parseInt() converts age from string "25" to number 25
    const newUser = {
        id: Date.now(),                    // Unique ID (timestamp)
        name: nameInput.value,             // Get value from name input
        email: emailInput.value,          // Get value from email input
        age: parseInt(ageInput.value),    // Convert age string to number
        phone: phoneInput.value,          // Get value from phone input
        city: cityInput.value             // Get value from city input
    };
    
    // Step 3: Add the new user to the end of the users array
    // push() adds an item to the end of an array
    users.push(newUser);
    
    // Step 4: Save the updated array back to localStorage
    // localStorage.setItem() saves data (like saving a file)
    // JSON.stringify() converts JavaScript object/array to a string
    // We need this because localStorage only stores strings, not objects
    localStorage.setItem('users', JSON.stringify(users));
    
    // Step 5: Clear the form and refresh the table display
    resetForm();      // Clear all input fields
    displayUsers();   // Show updated list with new user
}

// ============================================
// READ OPERATION
// ============================================
// This function gets all users from localStorage and displays them in the table
function displayUsers() {
    // Step 1: Get all users from localStorage
    const users = getUsersFromStorage();
    
    // Step 2: Clear the table first (remove any old rows)
    // innerHTML = the HTML content inside an element
    // Setting it to '' (empty string) clears everything
    usersTableBody.innerHTML = '';
    
    // Step 3: If no users exist, show a friendly message
    // .length tells us how many items are in the array
    if (users.length === 0) {
        // colspan="7" makes this cell span all 7 columns
        usersTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No users found. Add your first user above!</td></tr>';
        return; // Stop here, don't continue with the loop
    }
    
    // Step 4: Loop through each user and create a table row
    // forEach() runs a function once for each item in the array
    // It's like saying "for each user, do this..."
    users.forEach(function(user) {
        // Create a new table row element (<tr>)
        // document.createElement() builds a new HTML element
        const row = document.createElement('tr');
        
        // Step 5: Fill the row with user data
        // Template literals (backticks) let us insert variables into strings
        // ${user.name} inserts the user's name into the HTML
        // onclick="editUser(123)" runs editUser() when button is clicked
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.age}</td>
            <td>${user.phone}</td>
            <td>${user.city}</td>
            <td>
                <button class="edit-btn" onclick="editUser(${user.id})">Edit</button>
                <button class="delete-btn" onclick="deleteUser(${user.id})">Delete</button>
            </td>
        `;
        
        // Step 6: Add the row to the table
        // appendChild() adds the row as a child of the table body
        // This makes it appear on the page
        usersTableBody.appendChild(row);
    });
}

// ============================================
// UPDATE OPERATION (Part 1: Load user into form)
// ============================================
// This function fills the form with a user's data so we can edit it
// It's called when user clicks the "Edit" button
function editUser(id) {
    // Step 1: Get all users from localStorage
    const users = getUsersFromStorage();
    
    // Step 2: Find the user with matching ID
    // find() loops through array and returns the FIRST user where id matches
    // It stops as soon as it finds a match
    const userToEdit = users.find(function(user) {
        return user.id === id; // Return true if IDs match
    });
    
    // Step 3: If user was found, fill the form with their data
    if (userToEdit) {
        // Fill each input field with the user's data
        // .value sets the text inside an input field
        userIdInput.value = userToEdit.id;      // Store ID (hidden field)
        nameInput.value = userToEdit.name;      // Put name in name field
        emailInput.value = userToEdit.email;    // Put email in email field
        ageInput.value = userToEdit.age;        // Put age in age field
        phoneInput.value = userToEdit.phone;    // Put phone in phone field
        cityInput.value = userToEdit.city;      // Put city in city field
        
        // Step 4: Switch form to "edit mode"
        isEditing = true;                                    // Mark that we're editing
        submitBtn.textContent = 'Update User';              // Change button text
        formTitle.textContent = 'Edit User';                // Change form title
        cancelBtn.style.display = 'inline-block';           // Show cancel button
    }
}

// ============================================
// UPDATE OPERATION (Part 2: Save changes)
// ============================================
// This function saves the edited user data back to localStorage
// It's called when user clicks "Update User" button
function updateUser() {
    // Step 1: Get all users and the ID of the user we're editing
    const users = getUsersFromStorage();
    const userId = parseInt(userIdInput.value); // Convert string to number
    
    // Step 2: Create a new array with updated user data
    // map() loops through array and creates a new array
    // For each user, it either updates them (if ID matches) or keeps them the same
    const updatedUsers = users.map(function(user) {
        // If this is the user we're editing, return updated data
        if (user.id === userId) {
            return {
                id: userId,                        // Keep same ID
                name: nameInput.value,             // New name from form
                email: emailInput.value,          // New email from form
                age: parseInt(ageInput.value),    // New age from form (convert to number)
                phone: phoneInput.value,          // New phone from form
                city: cityInput.value             // New city from form
            };
        }
        // If this is NOT the user we're editing, return unchanged
        return user; // Keep other users exactly as they were
    });
    
    // Step 3: Save the updated array back to localStorage
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    
    // Step 4: Reset form and refresh the display
    resetForm();      // Clear form, switch back to "add mode"
    displayUsers();   // Show updated list with changes
}

// ============================================
// DELETE OPERATION
// ============================================
// This function removes a user from localStorage
// It's called when user clicks the "Delete" button
function deleteUser(id) {
    // Step 1: Ask user to confirm before deleting (safety check)
    // confirm() shows a popup with OK/Cancel buttons
    // Returns true if user clicks OK, false if Cancel
    if (confirm('Are you sure you want to delete this user?')) {
        // Step 2: Get all users from localStorage
        const users = getUsersFromStorage();
        
        // Step 3: Create new array WITHOUT the user we want to delete
        // filter() creates a new array by keeping only items that pass a test
        // We keep users where id !== id (id does NOT equal the one to delete)
        // This effectively removes the user from the array
        const filteredUsers = users.filter(function(user) {
            return user.id !== id; // Keep user if ID doesn't match (not the one to delete)
        });
        
        // Step 4: Save the filtered array back to localStorage
        // This overwrites the old array with the new one (without deleted user)
        localStorage.setItem('users', JSON.stringify(filteredUsers));
        
        // Step 5: Refresh the table to show updated list
        displayUsers();
    }
    // If user clicked Cancel, nothing happens (function just ends)
}

// ============================================
// HELPER FUNCTIONS
// ============================================
// Helper functions are reusable functions used by other functions
// They help us avoid repeating the same code

// Get users from localStorage and convert them back to JavaScript array
// This is used in multiple places, so we make it a function to avoid repeating code
function getUsersFromStorage() {
    // Step 1: Get the string from localStorage
    // localStorage.getItem() retrieves data using the key 'users'
    // Returns null if nothing exists with that key
    const usersString = localStorage.getItem('users');
    
    // Step 2: If nothing exists, return empty array
    // !usersString means "if usersString is null or empty"
    if (!usersString) {
        return []; // Return empty array so we can still use array methods
    }
    
    // Step 3: Convert string back to JavaScript array/object
    // JSON.parse() does the opposite of JSON.stringify()
    // It converts a string back into a JavaScript object or array
    return JSON.parse(usersString);
}

// Reset form back to "add new user" mode
// This clears all fields and changes the form back to adding mode
function resetForm() {
    userForm.reset();                    // Clears all input fields in the form
    userIdInput.value = '';             // Clear hidden ID field
    isEditing = false;                   // Switch back to "add mode"
    submitBtn.textContent = 'Add User'; // Change button text back
    formTitle.textContent = 'Add New User'; // Change title back
    cancelBtn.style.display = 'none';   // Hide cancel button
}
