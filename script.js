
/* =====================================
   1. VARIABLES
   ===================================== */

// Get the saved tasks and study plans from Local Storage
// If nothing is saved, start with an empty list.

let tasks = JSON.parse(localStorage.getItem('studyBuddyTasks')) || [];
let plans = JSON.parse(localStorage.getItem('studyBuddyPlans')) || [];

// Set the timer for 25 minutes
let secondsLeft = 25 * 60;

// Store the timer ID
let timerId = null;

// Store the total study time
let studiedMinutes = 0;

// Default daily study goal is 2 hours
let goalHours = 2;


// Get important HTML elements using their IDs
const taskList = document.getElementById('task-list');
const planList = document.getElementById('plan-list');
const timerDisplay = document.getElementById('timer-display');



/* =====================================
   2. SAVE DATA IN LOCAL STORAGE
   ===================================== */

// Save tasks and study plans in the browser
function saveLists() {

    localStorage.setItem('studyBuddyTasks', JSON.stringify(tasks));

    localStorage.setItem('studyBuddyPlans', JSON.stringify(plans));

}



/* =====================================
   3. DISPLAY AND MANAGE TASKS
   ===================================== */

// Display all tasks on the webpage
function showTasks() {

    // Clear the old task list before displaying it again
    taskList.innerHTML = '';

    tasks.forEach(function (task, index) {

        // Create a new list item for each task
        const row = document.createElement('li');

        // If the task is completed, add the done class
        if (task.done) {
            row.classList.add('done');
        }

        // Add a checkbox, task name and delete button
        row.innerHTML = '<input type="checkbox" aria-label="Mark task complete"><span></span><button class="delete-button" type="button">Delete</button>';

        // Show whether the checkbox is checked or not
        row.querySelector('input').checked = task.done;

        // Display the task name
        row.querySelector('span').textContent = task.text;


        // Mark a task as completed when its checkbox is clicked
        row.querySelector('input').addEventListener('change', function () {

            tasks[index].done = this.checked;

            saveLists();
            showTasks();
            updateDashboard();

        });


        // Delete a task when the Delete button is clicked
        row.querySelector('button').addEventListener('click', function () {

            tasks.splice(index, 1);

            saveLists();
            showTasks();
            updateDashboard();

        });


        // Add the task to the webpage
        taskList.appendChild(row);

    });

}



// Add a new task when the form is submitted
document.getElementById('task-form').addEventListener('submit', function (event) {

    // Prevent the page from refreshing
    event.preventDefault();

    const input = document.getElementById('task-input');

    // Add the new task to the tasks array
    tasks.push({
        text: input.value.trim(),
        done: false
    });

    // Clear the input box
    input.value = '';

    saveLists();
    showTasks();
    updateDashboard();

});



/* =====================================
   4. DISPLAY AND MANAGE STUDY PLANS
   ===================================== */

// Display all saved study plans
function showPlans() {

    // Clear the old list
    planList.innerHTML = '';

    plans.forEach(function (plan, index) {

        // Create a new list item
        const row = document.createElement('li');

        // Create a text element to display plan details
        const text = document.createElement('span');

        text.textContent = plan.date + ' · ' + plan.subject + ': ' + plan.topic;


        // Create a Delete button
        const button = document.createElement('button');

        button.className = 'delete-button';
        button.textContent = 'Delete';
        button.type = 'button';


        // Delete the selected study plan
        button.addEventListener('click', function () {

            plans.splice(index, 1);

            saveLists();
            showPlans();

        });


        // Add the text and button to the list item
        row.append(text, button);

        // Display the study plan on the webpage
        planList.appendChild(row);

    });

}



// Add a new study plan when the form is submitted
document.getElementById('plan-form').addEventListener('submit', function (event) {

    // Prevent the page from refreshing
    event.preventDefault();

    // Store the subject, topic and date
    plans.push({

        subject: document.getElementById('subject-input').value.trim(),

        topic: document.getElementById('topic-input').value.trim(),

        date: document.getElementById('date-input').value

    });

    saveLists();
    showPlans();

    // Clear the form after adding the plan
    this.reset();

});



/* =====================================
   5. UPDATE DASHBOARD
   ===================================== */

// Update study time, completed tasks and progress
function updateDashboard() {

    // Count the number of completed tasks
    const done = tasks.filter(function (task) {
        return task.done;
    }).length;


    // Calculate study progress as a percentage
    const percent = Math.min(
        100,
        Math.round((studiedMinutes / (goalHours * 60)) * 100)
    );


    // Display the number of completed tasks
    document.getElementById('task-count').textContent = done;


    // Display study time in minutes or hours
    document.getElementById('study-hours').textContent = studiedMinutes < 60
        ? studiedMinutes + ' min'
        : (studiedMinutes / 60).toFixed(1) + ' hrs';


    // Update the progress percentage
    document.getElementById('daily-label').textContent = percent + '%';


    // Update the width of both progress bars
    document.getElementById('daily-progress').style.width = percent + '%';

    document.getElementById('goal-progress').style.width = percent + '%';


    // Display the current study time and daily goal
    document.getElementById('goal-text').textContent =
        'You\'ve studied ' + studiedMinutes + ' min of ' + goalHours + ' hr today.';

}



/* =====================================
   6. POMODORO TIMER
   ===================================== */

// Display the remaining time on the screen
function showTime() {

    // Convert seconds into minutes and seconds
    const minutes = Math.floor(secondsLeft / 60);

    const seconds = secondsLeft % 60;


    // Display the time in MM:SS format
    timerDisplay.textContent =
        String(minutes).padStart(2, '0') + ':' +
        String(seconds).padStart(2, '0');

}



// Start the timer when the Start button is clicked
document.getElementById('start-timer').addEventListener('click', function () {

    // Prevent the timer from starting multiple times
    if (timerId) return;

    document.getElementById('timer-message').textContent =
        'You are doing great. Keep going!';


    // Run the timer every one second
    timerId = setInterval(function () {

        secondsLeft--;

        showTime();


        // Check if the 25-minute session is complete
        if (secondsLeft <= 0) {

            clearInterval(timerId);

            timerId = null;

            // Add 25 minutes to the total study time
            studiedMinutes += 25;

            // Reset the timer for the next session
            secondsLeft = 25 * 60;

            showTime();

            document.getElementById('timer-message').textContent =
                'Session complete! Take a little break 🌷';

            updateDashboard();

        }

    }, 1000);

});



// Pause the timer
document.getElementById('pause-timer').addEventListener('click', function () {

    clearInterval(timerId);

    timerId = null;

    document.getElementById('timer-message').textContent =
        'Timer paused.';

});



// Reset the timer to 25 minutes
document.getElementById('reset-timer').addEventListener('click', function () {

    clearInterval(timerId);

    timerId = null;

    secondsLeft = 25 * 60;

    showTime();

    document.getElementById('timer-message').textContent =
        'Ready when you are 🌼';

});



/* =====================================
   7. SET DAILY STUDY GOAL
   ===================================== */

// Save the daily goal when the button is clicked
document.getElementById('save-goal').addEventListener('click', function () {

    // Convert the input value into a number
    const value = Number(document.getElementById('goal-input').value);

    // Check that the entered goal is greater than zero
    if (value > 0) {

        goalHours = value;

        updateDashboard();

    }

});



/* =====================================
   8. INITIAL DISPLAY
   ===================================== */

// Display saved information when the website opens
showTasks();

showPlans();

showTime();

updateDashboard();
