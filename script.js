const themeBtn = document.querySelector(".themeBtn");

 const savedTheme = localStorage.getItem("theme");

  if (savedTheme) {
    document.body.dataset.theme = savedTheme;
  }

themeBtn.addEventListener("click",()=>{
  const currentTheme = document.body.dataset.theme;

  if (currentTheme === "light") {
      document.body.dataset.theme = "dark";
      themeBtn.innerHTML = `<i class="ri-sun-line"></i> light`;
  } else {
     document.body.dataset.theme = "light";
     themeBtn.innerHTML = `<i class="ri-moon-fill"></i> dark`;
  }

  localStorage.setItem("theme", document.body.dataset.theme);

  console.log("theme c:",currentTheme);
})

const currentTime = document.querySelectorAll(".current-time");
const currentDate = document.querySelectorAll(".current-date");
const currentPeriod = document.querySelectorAll(".current-period");

function updateDateTime() {

    const now = new Date();

    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    if (hours >= 5 && hours < 12) {
        document.body.classList.add("morning");
      } else if (hours >= 12 && hours < 17) {
        document.body.classList.add("afternoon");
      } else if (hours >= 17 && hours < 21) {
        document.body.classList.add("evening");
     } else {
        document.body.classList.add("night");
    }

    let period = "AM";

    if (hours >= 12) {
        period = "PM";
    }

    let displayHours = hours % 12;

    if (displayHours === 0) {
        displayHours = 12;
    }

    const formattedMinutes =
        String(minutes).padStart(2, "0");

    const formattedSeconds =
        String(seconds).padStart(2, "0");

    const formattedTime =
        `${String(displayHours).padStart(2, "0")}:${formattedMinutes}:${formattedSeconds} ${period}`;


    const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
    ];

    const months = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
    ];

    const day = days[now.getDay()];
    const month = months[now.getMonth()];
    const date = now.getDate();

    currentTime.forEach((time) => {
    time.textContent = formattedTime;
     });

    currentDate.forEach((dateElm) => {
    dateElm.textContent = `${day}, ${month} ${date}`;
    });

    // currentPeriod.textContent =
    //     `${day} ${period}`;
}

updateDateTime();
setInterval(updateDateTime, 1000);

const dashboardView = document.querySelector("#dashboard-view");
const toolCards = document.querySelectorAll(".tool-card");
const toolPage = document.querySelectorAll(".tool-page");
const backBtn = document.querySelectorAll(".back-btn");

function openTool(toolName) {
  dashboardView.style.display = "none";
  const pageId = "page-" + toolName;
  const page = document.getElementById(pageId);
  if (!page) return;
  page.style.display = "block";
}

toolCards.forEach((card) => {
  card.addEventListener("click", () => {
    const toolName = card.dataset.tool;
    openTool(toolName);
    window.location.hash = toolName;
  });
});

backBtn.forEach((button) => {
  button.addEventListener("click", () => {
    const currentPage = button.closest(".tool-page");
    currentPage.style.display = "none";
    dashboardView.style.display = "block";
    window.location.hash = "";
    updatePendingCount();
  });
});

const currentTool = window.location.hash.substring(1);

if (currentTool) {
  openTool(currentTool);
}

const todoContainer = document.querySelector("#todoContainer");
const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoEmpty = document.querySelector("#todo-empty");
const todoHeadertag = document.querySelector("#todo-header-tag");
const cardCount = document.querySelector("#todo-count");
const filterButtons = document.querySelectorAll(".todo-filter");
const clearCompleteButton = document.querySelector("#todo-clear-completed");

let tasks = JSON.parse(localStorage.getItem("todoTasks")) || [];
let currentFilter = "all";

function renderTasks() {
  todoContainer.innerHTML = "";

  const filteredTasks = getFilteredTasks();

  filteredTasks.forEach((task) => {
    todoContainer.innerHTML += `
        <div class="todo-item
        ${task.completed ? "completed" : ""}
        ${task.important ? "important" : ""}"
        data-id="${task.id}"
        >
            <input 
            type="checkbox"
            class="complete-checkbox"
            ${task.completed ? "checked" : ""}
            >
            <span class="todo-text">${task.text}</span>
            <div class="todo-actions">
                <button class="important-btn">
                    <i class="ri-file-marked-line"></i>
                </button>
                <button class="delete-btn">
                    <i class="ri-delete-bin-2-fill"></i>
                </button>
            </div>
        </div>
    `;
    updatePendingCount();
  });
  if (filteredTasks.length === 0) {
    todoEmpty.style.display = "block";
  } else {
    todoEmpty.style.display = "none";
  }
}

renderTasks();

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const taskText = todoInput.value.trim();
  if (taskText === "") return;

  const newTask = {
    id: Date.now(),
    text: taskText,
    completed: false,
    important: false,
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  todoInput.value = "";
});

todoContainer.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");

  if (!deleteBtn) return;

  const todoItem = event.target.closest(".todo-item");

  const taskId = Number(todoItem.dataset.id);

  tasks = tasks.filter((task) => task.id !== taskId);

  saveTasks();
  renderTasks();
});

todoContainer.addEventListener("change", (event) => {
  if (!event.target.matches(".complete-checkbox")) return;

  const todoItem = event.target.closest(".todo-item");

  const taskId = Number(todoItem.dataset.id);

  const task = tasks.find((task) => task.id === taskId);

  task.completed = event.target.checked;

  saveTasks();
  renderTasks();
  updatePendingCount();
});

todoContainer.addEventListener("click", (event) => {
  const importantBtn = event.target.closest(".important-btn");

  if (!importantBtn) return;

  const todoItem = importantBtn.closest(".todo-item");

  const taskId = Number(todoItem.dataset.id);

  const task = tasks.find((task) => task.id === taskId);

  task.important = !task.important;

  saveTasks();
  renderTasks();
});

function updatePendingCount() {
  const pendingTasks = tasks.filter((task) => !task.completed).length;

  todoHeadertag.textContent = `${pendingTasks} tasks pending`;

  cardCount.textContent = `${pendingTasks} tasks pending`;
}

function getFilteredTasks() {
  if (currentFilter === "active")
    return tasks.filter((task) => !task.completed);

  if (currentFilter === "completed")
    return tasks.filter((task) => task.completed);

  if (currentFilter === "important")
    return tasks.filter((task) => task.important);

  return tasks;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");
    renderTasks();
  });
});

const plannerSlots = [
  "06:00 AM",
  "07:00 AM",
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
  "10:00 PM",
  "11:00 PM",
  "12:00 AM",
];

const plannerList = document.querySelector("#planner-list");

const plannerData = JSON.parse(localStorage.getItem("plannerDataSrc")) || {};

plannerSlots.forEach((slot) => {
  const row = document.createElement("div");
  row.className = "planner-row";

  const time = document.createElement("span");
  time.className = "planner-time-span"
  time.textContent = slot;

  const planInput = document.createElement("input");
  planInput.className = "planInput"
  planInput.type = "text";
  planInput.value = plannerData[slot] || "";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "planner-delete";
  deleteBtn.innerHTML = `<i class="ri-delete-bin-line"></i>`
  
  planInput.addEventListener("input", ()=>{

    if (planInput.value.trim() === "") {
         delete plannerData[slot];
    }else{
         plannerData[slot] = planInput.value;
    }
    localStorage.setItem("plannerDataSrc", JSON.stringify(plannerData));
    updatePlannerCount();
    console.log("plan:",plannerData)
  })

  deleteBtn.addEventListener("click", ()=>{
       delete plannerData[slot];

       localStorage.setItem("plannerData", JSON.stringify(plannerData));

       planInput.value = "";

       updatePlannerCount();
  })

  row.append(time, planInput, deleteBtn);
  plannerList.append(row);
});

const plannerDate = document.querySelector("#planner-date");

const nowDate = new Date();

plannerDate.textContent = nowDate.toLocaleString("en-IN",{
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
});

function updatePlannerCount(){

  const plannedCount = Object.keys(plannerData).length;

  const plannerCountCard = document.querySelector("#planner-count-card");

  const plannerCountHead = document.querySelector("#planner-count-head");

  plannerCountCard.textContent = `${plannedCount} slots planned`;
  plannerCountHead.textContent = `${plannedCount} slots planned`;
};

updatePlannerCount();

const quoteText = document.querySelector("#quote-text");
const quoteAuthor = document.querySelector("#quote-author");
const quoteRefreshBtn = document.querySelector("#quote-refresh-btn");
const quoteBtnLabel = document.querySelector("#quote-btn-label");
const quoteError = document.querySelector("#quote-error");


const quoteApi = "https://dummyjson.com/quotes/random";


function getQuote(){

  quoteText.textContent = "Loading.....";
  quoteAuthor.textContent = "";
  quoteBtnLabel.textContent = "Loading...";
  
    fetch(quoteApi)
      .then((response)=>{

          if (!response.ok) {
            throw new Error("Request Failed");
          }       
          return response.json();
   }).then((data)=>{
          console.log(data)
          quoteText.textContent = data.quote;
          quoteAuthor.textContent = `- ${data.author}`;
          quoteBtnLabel.textContent = "New Quote";
}).catch((error)=>{
    console.log(error);
    quoteText.textContent = "";
    quoteAuthor.textContent = "";
    quoteBtnLabel.textContent = "New Quote";
    quoteError.textContent = "Unable to load a quote. Please try again.";
   })

};

quoteRefreshBtn.addEventListener("click", ()=>{
   getQuote();
});

getQuote();


const pomodoroTime = document.querySelector("#pomodoro-time");
const pomodoroStartBtn = document.querySelector("#pomodoro-start-btn");
const pomodoroResetBtn = document.querySelector("#pomodoro-reset-btn");
const pomodoroMode = document.querySelectorAll(".pomodoro-mode");
const pomodoroSessionLabel = document.querySelector("#pomodoro-session-label");
const pomodoroCardCount = document.querySelector("#pomodoro-card-count");
const pomodoroHeaderCount = document.querySelector("#pomodoro-header-count");

let selectedDuration = 25 * 60;
let timeLeft = selectedDuration;
let timerInterval = null;
let pomodoroSessions = 0;
let currentMode = "work";

function updateTimerDisplay(){
  const minutes = Math.floor(timeLeft/60);
  const seconds = timeLeft % 60;
  
  pomodoroTime.textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

updateTimerDisplay();

  pomodoroStartBtn.addEventListener("click", ()=>{
  
  if(timerInterval !== null){
     clearInterval(timerInterval);
     timerInterval = null;
     pomodoroStartBtn.textContent = "Start";
     return;
  };


  timerInterval = setInterval(()=>{

    timeLeft--;

    if(timeLeft <= 0){

      if(currentMode === "work"){
          pomodoroSessions++;
          updatePomodoroCount();
      }

      timeLeft = selectedDuration;
      
      clearInterval(timerInterval);
      timerInterval = null;

      pomodoroStartBtn.textContent = "Start";

      updateTimerDisplay();
      
      alert("Time Is Up");

      return;
    }
    updateTimerDisplay();
  },1000);
  pomodoroStartBtn.textContent = "Pause";
});



pomodoroResetBtn.addEventListener("click", ()=>{
  clearInterval(timerInterval);
  timerInterval = null;
  timeLeft = selectedDuration;
  updateTimerDisplay();
  pomodoroStartBtn.textContent = "Start";
});


pomodoroMode.forEach((modeBtn)=>{
  modeBtn.addEventListener("click", ()=>{
   
   pomodoroMode.forEach((btn)=>{
       btn.classList.remove("is-active");
   });

   modeBtn.classList.add("is-active");

   const mode = modeBtn.dataset.mode;

   const currentMode = mode;
   
   clearInterval(timerInterval);
   timerInterval = null;
   pomodoroStartBtn.textContent = "Start";

   if(mode === "work"){
    selectedDuration = 25 * 60;
    timeLeft = selectedDuration;
    pomodoroSessionLabel.textContent = "Work Session";
  }
   if(mode === "short"){
    selectedDuration = 5 * 60;
    timeLeft = selectedDuration;
    pomodoroSessionLabel.textContent = "Short Break";
  }
   if(mode === "long"){
    selectedDuration = 15 * 60;
    timeLeft = selectedDuration;
    pomodoroSessionLabel.textContent = "Long Break";
  }
   updateTimerDisplay();
  });
});

function updatePomodoroCount(){
  pomodoroCardCount.textContent = `${pomodoroSessions} Sessions Today`;
  pomodoroHeaderCount.textContent = `${pomodoroSessions} Sessions Today`;

}

const weatherSearchForm = document.querySelector("#weather-search-form");
const weatherSearchInput = document.querySelector("#weather-search-input");
const weatherLocateBtn = document.querySelector("#weather-locate-btn");
const weatherStateIdle = document.querySelector("#weather-state-idle");
const weatherStateLoading = document.querySelector("#weather-state-loading");
const weatherStateError = document.querySelector("#weather-state-error");
const weatherResult = document.querySelector("#weather-result");
const weatherLocation = document.querySelector("#weather-location");
const weatherCondition = document.querySelector("#weather-condition");
const weatherIcon = document.querySelector("#weather-icon");
const weatherTemp = document.querySelector("#weather-temp");
const weatherFeels = document.querySelector("#weather-feels");
const weatherHumidity = document.querySelector("#weather-humidity");
const weatherWind = document.querySelector("#weather-wind");
const weatherErrorText = document.querySelector("#weather-error-text");
const weatherCardLocation = document.querySelector("#weather-card-location");
const weatherHeaderLocation = document.querySelector("#weather-header-location");
const weatherStatus = document.querySelector("#weather-status");

let wLocation;

weatherSearchForm.addEventListener("submit", (event)=>{
   event.preventDefault();
   const city = weatherSearchInput.value.trim();

   if( city === ""){
     return;
   }

  const geoCodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

  weatherStateIdle.style.display = "none";
  weatherResult.style.display = "none";
  weatherStateError.style.display = "none";
  weatherStateLoading.style.display = "block";

  fetch(geoCodingUrl)
  .then((response)=>{
    return response.json();
  })
  .then((data)=>{
    console.log(data);
      wLocation = data.results[0];

      const latitude = wLocation.latitude;
      const longitude = wLocation.longitude;

      getWeather(latitude, longitude);
});
});
function getWeatherCondition(code){
  if( code === 0){
    return {
      text: "clear",
      icon:  "☀️"
    };
  }

  if( code === 1 || code === 2){
    return {
            text: "Partly Cloudy",
            icon: "🌤️"
        };
  }

  if( code === 3){
      return {
            text: "Cloudy",
            icon: "☁️"
        };
  }

  if( code >= 51 && code <= 67 ){
       return {
            text: "Rain",
            icon: "🌧️"
        };
  }

  if( code >= 71 && code <= 82 ){
      return {
            text: "Rain Showers",
            icon: "🌦️"
        };
  }

  if( code >= 95 ){
     return {
            text: "Thunderstorm",
            icon: "⛈️"
        };
  }

  return {
        text: "Unknown",
        icon: "🌍"
    };
}

weatherLocateBtn.addEventListener("click", ()=>{
    weatherStateIdle.style.display = "none";
    weatherResult.style.display = "none";
    weatherStateError.style.display = "none";
    weatherStateLoading.style.display = "block";
  navigator.geolocation.getCurrentPosition(
    (position)=>{
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

     weatherLocation.textContent = "My Location";

    getWeather(latitude, longitude);

    console.log("latitude:",latitude)
    console.log("longitude:",longitude)
  },
  (error)=>{
    console.log("error:",error)
    weatherStateLoading.style.display = "none";
    weatherStateError.style.display = "block";
    weatherErrorText.textContent =
    "Unable to get your location.";
  }
)
})

function getWeather(latitude, longitude){
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code`;

  fetch(weatherUrl)

  .then((response)=>{
    return response.json();
  })
  .then((weatherData)=>{
    console.log("wdata:",weatherData)

    const current = weatherData.current;
    console.log("c:",current.weather_code)
    
    const weatherInfo = getWeatherCondition(current.weather_code);

    weatherLocation.textContent = wLocation.name;
    
    weatherCondition.textContent = weatherInfo.text;
    weatherIcon.textContent = weatherInfo.icon;

    weatherTemp.textContent = `${current.temperature_2m}°`;
    weatherFeels.textContent = `${current.apparent_temperature}°`;
    weatherHumidity.textContent = `${current.relative_humidity_2m}%`;
    weatherWind.textContent = `${current.wind_speed_10m} km/h`;
    weatherStateIdle.style.display = "none";
    weatherResult.style.display = "block";
    weatherStateLoading.style.display = "none";
    weatherStateError.style.display = "none";
    // weatherStatus.textContent = "Updated";
    weatherHeaderLocation.textContent = wLocation
    ? wLocation.name
    : "My Location";

    weatherCardLocation.textContent = wLocation
    ? wLocation.name
    : "My Location";
    weatherSearchInput.value = "";

  })
  .catch((error)=>{
    console.log(error);
    weatherStateLoading.style.display = "none";
    weatherResult.style.display = "none";
    weatherStateIdle.style.display = "none";
    weatherStateError.style.display = "block";
  })  
}

const goalsForm = document.querySelector("#goals-form");
const goalsInput = document.querySelector("#goals-input");
const goalsList = document.querySelector("#goals-list");
const goalsEmpty = document.querySelector("#goals-empty");
const goalsProgressLabel = document.querySelector("#goals-progress-label");
const goalsProgressPct = document.querySelector("#goals-progress-pct");
const goalsProgressFill = document.querySelector("#goals-progress-fill");
const goalsCount = document.querySelector("#goals-count");
const goalsTotal = document.querySelector("#goals-total");
const goalsHeaderTag = document.querySelector("#goals-header-tag");

const goals = JSON.parse(localStorage.getItem("dailyGoals")) || [];

goalsForm.addEventListener("submit", (event)=>{
   event.preventDefault();

   const goalText = goalsInput.value.trim();

   if( goalText === ""){
    return;
   };

   const goal = {
    id: Date.now(),
    text: goalText,
    completed: false
   };

   goals.push(goal);

   saveGoals()

   console.log(goals);

   goalsInput.value = "";

   renderGoals();
   updateGoalsProgress()
   })

  
   function renderGoals(){

    goalsList.innerHTML = "";

    if(goals.length === 0){
      goalsEmpty.style.display = "block";
      return;
    }

    goalsEmpty.style.display = "none";

    goals.forEach((goal)=>{
      const li = document.createElement("li");
      li.className = "goal-item";
      
      if(goal.completed){
        li.classList.add("completed");
      }

      li.innerHTML = `
        <input
        type="checkbox"
        class="goal-checkbox"
        data-id="${goal.id}"
        ${goal.completed ? "checked" : ""}
        >
        <span class="goal-text">${goal.text}</span>
      `
      goalsList.append(li);
    });
   };

   goalsList.addEventListener("change", (event)=>{
    if(!event.target.classList.contains("goal-checkbox")){
      return;
    };
    console.log("data-id:", event.target.dataset.id);
    const goalId = Number(event.target.dataset.id);

    console.log("goalId:", goalId);
    console.log("goals:", goals);

    const goal = goals.find((goal)=>{
      return goal.id === goalId;
    });


    goal.completed = event.target.checked;

    saveGoals();

    console.log("checked:",goals);

    renderGoals();
    updateGoalsProgress()

   });



   function updateGoalsProgress(){

    const totalGoals = goals.length;

    const completedGoals = goals.filter((goal)=>{
        return goal.completed;
    }).length;

    let percentage = 0;

    if( totalGoals > 0){
      percentage = Math.round(
        (completedGoals/totalGoals) * 100
      );
    }

    goalsProgressLabel.textContent = `${completedGoals} of ${totalGoals} completed`;
    
    goalsProgressPct.textContent = `${percentage}%`;
    goalsProgressFill.style.width = `${percentage}%`;

    goalsCount.textContent = completedGoals;
    goalsTotal.textContent = totalGoals;
    goalsHeaderTag.textContent = `${completedGoals} of ${totalGoals} completed`;
   
    console.log("total:", totalGoals);
    console.log("completed:", completedGoals);
   };

   function saveGoals(){
    localStorage.setItem("dailyGoals", JSON.stringify(goals));
   };

   renderGoals();
   updateGoalsProgress();


