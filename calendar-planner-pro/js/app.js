const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");

const eventTitle = document.getElementById("eventTitle");
const eventDate = document.getElementById("eventDate");
const eventCategory = document.getElementById("eventCategory");

const eventList = document.getElementById("eventList");
const todayEventList = document.getElementById("todayEventList");

const totalEvents = document.getElementById("totalEvents");
const upcomingEventsCount = document.getElementById("upcomingEventsCount");
const todayEvents = document.getElementById("todayEvents");
const monthEvents = document.getElementById("monthEvents");

const searchInput = document.getElementById("searchInput");
const themeBtn = document.getElementById("themeBtn");

let currentDate = new Date();

let events =
JSON.parse(
localStorage.getItem("calendarEvents")
) || [];

/* ==========================
   CALENDAR
========================== */

function renderCalendar() {

    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay =
    new Date(year, month, 1).getDay();

    const lastDate =
    new Date(year, month + 1, 0).getDate();

    const monthNames = [
        "January","February","March",
        "April","May","June",
        "July","August","September",
        "October","November","December"
    ];

    monthYear.textContent =
    `${monthNames[month]} ${year}`;

    for(let i = 0; i < firstDay; i++){

        const empty =
        document.createElement("div");

        calendar.appendChild(empty);
    }

    for(let day = 1; day <= lastDate; day++){

        const dayBox =
        document.createElement("div");

        dayBox.classList.add("day");

        const today =
        new Date();

        if(
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ){
            dayBox.classList.add("today");
        }

        const dateString =
        `${year}-${String(month + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;

        const hasEvent =
        events.some(
        e => e.date === dateString
        );

        if(hasEvent){

            dayBox.classList.add(
            "event-day"
            );
        }

        dayBox.innerHTML =
        `<strong>${day}</strong>`;

        calendar.appendChild(dayBox);
    }
}

/* ==========================
   ADD EVENT
========================== */

function addEvent(){

    const title =
    eventTitle.value.trim();

    const date =
    eventDate.value;

    const category =
    eventCategory.value;

    if(!title || !date){

        showToast(
        "Fill All Fields"
        );

        return;
    }

    events.push({

        id: Date.now(),

        title,

        date,

        category

    });

    saveEvents();

    eventTitle.value = "";
    eventDate.value = "";

    showToast(
    "Event Added"
    );
}

/* ==========================
   RENDER EVENTS
========================== */

function renderEvents(){

    eventList.innerHTML = "";
    todayEventList.innerHTML = "";

    const search =
    searchInput.value.toLowerCase();

    const today =
    new Date().toISOString().split("T")[0];

    const sortedEvents =
    [...events].sort(
    (a,b)=>
    new Date(a.date) -
    new Date(b.date)
    );

    sortedEvents.forEach(event => {

        if(
            !event.title.toLowerCase()
            .includes(search)
        ){
            return;
        }

        const categoryClass =
        event.category.toLowerCase();

        const html =

        `
        <div class="event-item">

            <div class="event-info">

                <div class="event-title">
                    ${event.title}
                </div>

                <div class="event-date">
                    📅 ${event.date}
                </div>

                <span class="event-category ${categoryClass}">
                    ${event.category}
                </span>

            </div>

            <div class="event-actions">

                <button
                class="edit-btn"
                onclick="editEvent(${event.id})">

                ✏ Edit

                </button>

                <button
                class="delete-btn"
                onclick="deleteEvent(${event.id})">

                🗑 Delete

                </button>

            </div>

        </div>
        `;

        eventList.innerHTML += html;

        if(event.date === today){

            todayEventList.innerHTML += html;
        }
    });

    updateStats();
}

/* ==========================
   EDIT EVENT
========================== */

function editEvent(id){

    const event =
    events.find(
    e => e.id === id
    );

    if(!event) return;

    const newTitle =
    prompt(
    "Edit Event",
    event.title
    );

    if(!newTitle) return;

    event.title = newTitle;

    saveEvents();

    showToast(
    "Event Updated"
    );
}

/* ==========================
   DELETE EVENT
========================== */

function deleteEvent(id){

    events =
    events.filter(
    e => e.id !== id
    );

    saveEvents();

    showToast(
    "Event Deleted"
    );
}

/* ==========================
   STATS
========================== */

function updateStats(){

    totalEvents.textContent =
    events.length;

    const today =
    new Date().toISOString().split("T")[0];

    const currentMonth =
    new Date().getMonth();

    const currentYear =
    new Date().getFullYear();

    const upcoming =
    events.filter(
    e =>
    new Date(e.date) >= new Date()
    );

    const todayCount =
    events.filter(
    e => e.date === today
    );

    const monthCount =
    events.filter(e => {

        const d =
        new Date(e.date);

        return (
            d.getMonth() === currentMonth &&
            d.getFullYear() === currentYear
        );

    });

    upcomingEventsCount.textContent =
    upcoming.length;

    todayEvents.textContent =
    todayCount.length;

    monthEvents.textContent =
    monthCount.length;
}

/* ==========================
   STORAGE
========================== */

function saveEvents(){

    localStorage.setItem(
    "calendarEvents",
    JSON.stringify(events)
    );

    renderCalendar();
    renderEvents();
}

/* ==========================
   EXPORT
========================== */

function exportEvents(){

    const data =
    JSON.stringify(
    events,
    null,
    2
    );

    const blob =
    new Blob(
    [data],
    {
        type:
        "application/json"
    }
    );

    const link =
    document.createElement("a");

    link.href =
    URL.createObjectURL(blob);

    link.download =
    "calendar-events.json";

    link.click();

    showToast(
    "Events Exported"
    );
}

/* ==========================
   CLEAR ALL
========================== */

function clearAllEvents(){

    if(
        !confirm(
        "Delete All Events?"
        )
    ){
        return;
    }

    events = [];

    saveEvents();

    showToast(
    "All Events Deleted"
    );
}

/* ==========================
   MONTH NAVIGATION
========================== */

document
.getElementById("prevMonth")
.addEventListener(
"click",
() => {

    currentDate.setMonth(
    currentDate.getMonth() - 1
    );

    renderCalendar();
}
);

document
.getElementById("nextMonth")
.addEventListener(
"click",
() => {

    currentDate.setMonth(
    currentDate.getMonth() + 1
    );

    renderCalendar();
}
);

/* ==========================
   SEARCH
========================== */

searchInput.addEventListener(
"input",
renderEvents
);

/* ==========================
   THEME
========================== */

themeBtn.addEventListener(
"click",
() => {

    document.body.classList.toggle(
    "light-mode"
    );

    if(
    document.body.classList.contains(
    "light-mode"
    )
    ){
        themeBtn.textContent =
        "🌙 Dark Mode";
    }
    else{
        themeBtn.textContent =
        "☀ Light Mode";
    }
}
);

/* ==========================
   TOAST
========================== */

function showToast(message){

    const toast =
    document.getElementById(
    "toast"
    );

    toast.textContent =
    message;

    toast.classList.add(
    "show"
    );

    setTimeout(() => {

        toast.classList.remove(
        "show"
        );

    },2000);
}

/* ==========================
   INIT
========================== */

renderCalendar();
renderEvents();