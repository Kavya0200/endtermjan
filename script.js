let allHabits = JSON.parse(localStorage.getItem('myHabits')) || [];
let myStreak = parseInt(localStorage.getItem('streakDays')) || 0;
let lastDayUsed = localStorage.getItem('lastDay');
let todayDate = new Date().toDateString();

const habitNameBox = document.getElementById('habitInput');
const goalNumberBox = document.getElementById('goalInput');
const habitsContainer = document.getElementById('habitsArea');
const noHabitsText = document.getElementById('noHabits');
const dateDisplay = document.getElementById('todayDate');
const streakContainer = document.getElementById('streakArea');
const streakNumber = document.getElementById('streakNum');
const habitForm = document.getElementById('newHabitForm');


dateDisplay.textContent = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
});

function checkMyStreak() {
    if (lastDayUsed !== todayDate) {
        let yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (lastDayUsed === yesterday.toDateString()) {
            myStreak = myStreak + 1;  
        } else if (lastDayUsed) {
            myStreak = 0;  
        }
        
        localStorage.setItem('streakDays', myStreak);
        localStorage.setItem('lastDay', todayDate);
    }
    showStreak();
}

function showStreak() {
    if (myStreak > 0) {
        streakContainer.style.display = 'block';
        streakNumber.textContent = myStreak;
    }
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    let habitName = habitNameBox.value.trim();
    let habitGoal = parseInt(goalNumberBox.value);
    

    if (!habitName) {
        alert('Please enter a habit name!');
        habitNameBox.focus();
        return;
    }
    

    let alreadyExists = allHabits.some(function(habit) {
        return habit.name.toLowerCase() === habitName.toLowerCase();
    });
    
    if (alreadyExists) {
        alert('You already have this habit!');
        habitNameBox.focus();
        return;
    }
    
    if (!habitGoal || habitGoal < 1 || habitGoal > 50) {
        alert('Goal must be between 1 and 50');
        goalNumberBox.focus();
        return;
    }
    

    let newHabit = {
        id: Date.now(),
        name: habitName,
        goal: habitGoal,
        progress: 0,
        doneToday: false
    };
    
    allHabits.unshift(newHabit);  
    
    habitNameBox.value = '';
    goalNumberBox.value = '';
    habitNameBox.focus();
    
    saveAllHabits();
    showAllHabits();
    localStorage.setItem('lastDay', todayDate);
}


function saveAllHabits() {
    localStorage.setItem('myHabits', JSON.stringify(allHabits));
}


function showAllHabits() {
    if (allHabits.length === 0) {
        noHabitsText.style.display = 'block';
        habitsContainer.innerHTML = '';
        return;
    }
    
    noHabitsText.style.display = 'none';
    
    let htmlContent = '';
    
    allHabits.forEach(function(habit) {
        let progressPercent = (habit.progress / habit.goal) * 100;
        let isDone = habit.progress >= habit.goal;
        
        htmlContent += `
            <div class="habit-box ${isDone ? 'done' : ''}" data-habit-id="${habit.id}">
                <div class="habit-text">${habit.name}</div>
                <div class="progress-circle" style="--progress: ${progressPercent};">
                    ${habit.progress}/${habit.goal}
                </div>
                <div class="habit-buttons">
                    <button class="btn-plus ${isDone ? 'disabled' : ''}" 
                            onclick="addOne(${habit.id})">
                        ${isDone ? 'Done ✓' : '+1'}
                    </button>
                    <button class="btn-reset" onclick="resetProgress(${habit.id})">
                        Reset
                    </button>
                    <button class="btn-delete" onclick="deleteThisHabit(${habit.id})">
                        Delete
                    </button>
                </div>
            </div>
        `;
    });
    
    habitsContainer.innerHTML = htmlContent;  
}

function addOne(habitId) {
    let habit = allHabits.find(function(h) {
        return h.id === habitId;
    });
    

    if (habit && habit.progress < habit.goal) {
        habit.progress++;
        if (habit.progress >= habit.goal) {
            habit.doneToday = true;  
        }
        saveAllHabits();
        showAllHabits();
        localStorage.setItem('lastDay', todayDate);
    }
}

function resetProgress(habitId) {
    let habit = allHabits.find(function(h) {
        return h.id === habitId;
    });
    
    if (habit) {
        habit.progress = 0;
        habit.doneToday = false;
        saveAllHabits();
        showAllHabits();
    }
}


function deleteThisHabit(habitId) {
    if (confirm('Are you sure you want to delete this habit?')) {
        allHabits = allHabits.filter(function(habit) {
            return habit.id !== habitId;
        });
        saveAllHabits();
        showAllHabits();
    }
}


habitForm.addEventListener('submit', handleFormSubmit);

document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        handleFormSubmit({preventDefault: function(){}});
    }
    if (e.key === 'Escape') {
        habitNameBox.value = '';
        goalNumberBox.value = '';
        habitNameBox.focus();
    }
});


checkMyStreak();
showAllHabits();
