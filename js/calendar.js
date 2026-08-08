/* =========================================================
   CIPI DIGITAL CALENDAR
   JAVASCRIPT
   ========================================================= */


/* =========================================================
   01. DATA & KONFIGURASI
   ========================================================= */

const MONTHS = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember"
];

const DAYS = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu"
];

const STORAGE_KEY = "cipiCalendarEvents";

const THEME_KEY = "cipiCalendarTheme";


/* =========================================================
   02. ELEMENT DOM
   ========================================================= */

const calendarGrid =
    document.getElementById("calendarGrid");

const monthTitle =
    document.getElementById("monthTitle");

const monthSubtitle =
    document.getElementById("monthSubtitle");

const todayNumber =
    document.getElementById("todayNumber");

const todayDate =
    document.getElementById("todayDate");

const todayDay =
    document.getElementById("todayDay");

const eventList =
    document.getElementById("eventList");

const eventCount =
    document.getElementById("eventCount");

const searchEvent =
    document.getElementById("searchEvent");


/* Buttons */

const btnAddEvent =
    document.getElementById("btnAddEvent");

const btnToday =
    document.getElementById("btnToday");

const btnTheme =
    document.getElementById("btnTheme");

const btnPreviousMonth =
    document.getElementById("btnPreviousMonth");

const btnNextMonth =
    document.getElementById("btnNextMonth");

const btnCloseModal =
    document.getElementById("btnCloseModal");

const btnCancel =
    document.getElementById("btnCancel");


/* Modal */

const eventModal =
    document.getElementById("eventModal");

const eventForm =
    document.getElementById("eventForm");

const modalTitle =
    document.getElementById("modalTitle");

const eventDate =
    document.getElementById("eventDate");

const eventTitle =
    document.getElementById("eventTitle");

const eventCategory =
    document.getElementById("eventCategory");

const eventDescription =
    document.getElementById("eventDescription");

const eventLocation =
    document.getElementById("eventLocation");

const eventStart =
    document.getElementById("eventStart");

const eventEnd =
    document.getElementById("eventEnd");


/* View buttons */

const viewButtons =
    document.querySelectorAll(".view-button");


/* =========================================================
   03. STATE
   ========================================================= */

let currentDate = new Date();

let selectedEventId = null;

let currentView = "month";


/* =========================================================
   04. EVENT DATA
   ========================================================= */

let events = loadEvents();


/* =========================================================
   05. DATE HELPERS
   ========================================================= */

function pad(number) {

    return String(number).padStart(2, "0");

}


function formatDate(date) {

    const year =
        date.getFullYear();

    const month =
        pad(date.getMonth() + 1);

    const day =
        pad(date.getDate());

    return `${year}-${month}-${day}`;

}


function parseDate(dateString) {

    const parts =
        dateString.split("-");

    return new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

}


function isToday(dateString) {

    const today =
        new Date();

    return (
        dateString ===
        formatDate(today)
    );

}


/* =========================================================
   06. STORAGE
   ========================================================= */

function loadEvents() {

    try {

        const saved =
            localStorage.getItem(STORAGE_KEY);

        if (!saved) {

            return [];

        }

        const parsed =
            JSON.parse(saved);

        return Array.isArray(parsed)
            ? parsed
            : [];

    } catch (error) {

        console.error(
            "Gagal membaca event:",
            error
        );

        return [];

    }

}


function saveEvents() {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(events)
    );

}


/* =========================================================
   07. TODAY INFORMATION
   ========================================================= */

function renderTodayInfo() {

    const today =
        new Date();

    todayNumber.textContent =
        today.getDate();

    todayDate.textContent =
        `${MONTHS[today.getMonth()]} ${today.getFullYear()}`;

    todayDay.textContent =
        DAYS[today.getDay()];

}


/* =========================================================
   08. MONTH HEADER
   ========================================================= */

function renderMonthHeader() {

    const month =
        currentDate.getMonth();

    const year =
        currentDate.getFullYear();

    monthTitle.textContent =
        `${MONTHS[month]} ${year}`;

    monthSubtitle.textContent =
        "Kalender kegiatan CIPI";

}


/* =========================================================
   09. CALENDAR
   ========================================================= */

function renderCalendar() {

    renderMonthHeader();

    calendarGrid.innerHTML = "";

    const year =
        currentDate.getFullYear();

    const month =
        currentDate.getMonth();


    /*
        Hari pertama bulan
    */

    const firstDay =
        new Date(
            year,
            month,
            1
        );


    /*
        Hari terakhir bulan
    */

    const lastDay =
        new Date(
            year,
            month + 1,
            0
        );


    /*
        Minggu mulai dari 0
        Senin 1
        ...
        Sabtu 6
    */

    const firstDayIndex =
        firstDay.getDay();


    const daysInMonth =
        lastDay.getDate();


    /*
        Tanggal bulan sebelumnya
    */

    const previousMonthLastDay =
        new Date(
            year,
            month,
            0
        ).getDate();


    /*
        Selalu membuat 42 kotak
        agar kalender konsisten
        6 baris x 7 kolom
    */

    for (let i = 0; i < 42; i++) {

        let dayNumber;

        let cellDate;

        let isOtherMonth = false;


        /*
            BULAN SEBELUMNYA
        */

        if (i < firstDayIndex) {

            dayNumber =
                previousMonthLastDay -
                firstDayIndex +
                i +
                1;

            cellDate =
                new Date(
                    year,
                    month - 1,
                    dayNumber
                );

            isOtherMonth = true;

        }


        /*
            BULAN SEKARANG
        */

        else if (
            i <
            firstDayIndex +
            daysInMonth
        ) {

            dayNumber =
                i -
                firstDayIndex +
                1;

            cellDate =
                new Date(
                    year,
                    month,
                    dayNumber
                );

        }


        /*
            BULAN BERIKUTNYA
        */

        else {

            dayNumber =
                i -
                firstDayIndex -
                daysInMonth +
                1;

            cellDate =
                new Date(
                    year,
                    month + 1,
                    dayNumber
                );

            isOtherMonth = true;

        }


        const dateString =
            formatDate(cellDate);


        createCalendarDay(
            cellDate,
            dateString,
            dayNumber,
            isOtherMonth
        );

    }

}


/* =========================================================
   10. CREATE CALENDAR DAY
   ========================================================= */

function createCalendarDay(
    cellDate,
    dateString,
    dayNumber,
    isOtherMonth
) {

    const day =
        document.createElement("div");

    day.classList.add(
        "calendar-day"
    );


    if (isOtherMonth) {

        day.classList.add(
            "other-month"
        );

    }


    if (isToday(dateString)) {

        day.classList.add(
            "today"
        );

    }


    /*
        DAY NUMBER
    */

    const number =
        document.createElement("div");

    number.classList.add(
        "day-number"
    );

    number.textContent =
        dayNumber;


    /*
        EVENT CONTAINER
    */

    const eventsContainer =
        document.createElement("div");

    eventsContainer.classList.add(
        "day-events"
    );


    /*
        Ambil event berdasarkan tanggal
    */

    const dayEvents =
        getEventsForDate(
            dateString
        );


    /*
        Maksimal 3 event
        supaya tampilan kalender
        tetap rapi
    */

    dayEvents
        .slice(0, 3)
        .forEach(event => {

            const badge =
                createEventBadge(
                    event
                );

            eventsContainer.appendChild(
                badge
            );

        });


    /*
        Jika event lebih dari 3
    */

    if (dayEvents.length > 3) {

        const more =
            document.createElement("div");

        more.classList.add(
            "event-badge"
        );

        more.textContent =
            `+${dayEvents.length - 3} event`;

        more.style.background =
            "#eef1f6";

        more.style.color =
            "#68748a";

        eventsContainer.appendChild(
            more
        );

    }


    day.appendChild(number);

    day.appendChild(
        eventsContainer
    );


    /*
        Klik tanggal
    */

    day.addEventListener(
        "click",
        function () {

            openAddEventModal(
                dateString
            );

        }
    );


    calendarGrid.appendChild(day);

}


/* =========================================================
   11. CREATE EVENT BADGE
   ========================================================= */

function createEventBadge(event) {

    const badge =
        document.createElement("div");

    badge.classList.add(
        "event-badge"
    );

    badge.dataset.eventId = event.id;

badge.addEventListener("click", function(e) {

    e.stopPropagation();

    showEventDetail(event.id);

});


    /*
        Tambahkan kategori
    */

    const category =
        event.category ||
        "innovation";

    badge.classList.add(
        category
    );


    badge.textContent =
        event.title;


    /*
        Klik event
    */



    return badge;

}


/* =========================================================
   12. GET EVENTS BY DATE
   ========================================================= */

function getEventsForDate(date) {

    return events.filter(
        event =>
            event.date === date
    );

}


/* =========================================================
   13. EVENT LIST SIDEBAR
   ========================================================= */

function renderEventList() {

    eventList.innerHTML = "";

    const keyword =
        searchEvent.value
            .trim()
            .toLowerCase();


    // ==========================================
    // FILTER EVENT
    // ==========================================

    let filteredEvents = [...events];

    if (keyword) {

    filteredEvents =
        filteredEvents.filter(
            event => {

                return event.title
                    .toLowerCase()
                    .includes(keyword);

            }
        );

}


    // ==========================================
    // URUTKAN BERDASARKAN TANGGAL
    // ==========================================

    filteredEvents.sort((a, b) => {

        const dateA =
            new Date(
                `${a.date}T${a.start || "00:00"}`
            );

        const dateB =
            new Date(
                `${b.date}T${b.start || "00:00"}`
            );

        return dateA - dateB;

    });


    // ==========================================
    // UPDATE JUMLAH EVENT
    // ==========================================

    eventCount.textContent =
        filteredEvents.length;


    // ==========================================
    // JIKA TIDAK ADA HASIL
    // ==========================================

    if (filteredEvents.length === 0) {

        const empty =
            document.createElement("div");

        empty.classList.add(
            "empty-event"
        );

        empty.innerHTML = `

            <i class="fa-regular fa-calendar-xmark"></i>

            <p>
                ${
                    keyword
                        ? "Event tidak ditemukan"
                        : "Belum ada event"
                }
            </p>

            <span>
                ${
                    keyword
                        ? "Coba gunakan kata kunci lain."
                        : "Event CIPI akan muncul di sini."
                }
            </span>

        `;

        eventList.appendChild(empty);

        return;

    }


    // ==========================================
    // TAMPILKAN EVENT YANG SUDAH DIFILTER
    // ==========================================

    filteredEvents.forEach(event => {

        const item =
            createEventListItem(event);

        eventList.appendChild(item);

    });

}


/* =========================================================
   14. EVENT LIST ITEM
   ========================================================= */

function createEventListItem(event) {

    const item =
        document.createElement("div");

    item.classList.add(
        "sidebar-event-item"
    );

    item.dataset.eventId = event.id;

item.addEventListener("click", function(e) {

    e.stopPropagation();

    showEventDetail(event.id);

});


    /*
        Style tambahan
        melalui JavaScript
    */

    item.style.display =
        "flex";

    item.style.gap =
        "10px";

    item.style.padding =
        "10px 0";

    item.style.borderBottom =
        "1px solid var(--border)";

    item.style.cursor =
        "pointer";


    /*
        Dot
    */

    const dot =
        document.createElement("div");

    dot.style.width =
        "8px";

    dot.style.height =
        "8px";

    dot.style.minWidth =
        "8px";

    dot.style.borderRadius =
        "50%";

    dot.style.marginTop =
        "5px";

    dot.style.background =
        getCategoryColor(
            event.category
        );


    /*
        Content
    */

    const content =
        document.createElement("div");

    content.style.minWidth =
        "0";


    const title =
        document.createElement("strong");

    title.textContent =
        event.title;

    title.style.display =
        "block";

    title.style.color =
        "var(--text-primary)";

    title.style.fontSize =
        "12px";

    title.style.fontWeight =
        "600";

    title.style.whiteSpace =
        "nowrap";

    title.style.overflow =
        "hidden";

    title.style.textOverflow =
        "ellipsis";


    /*
        Date
    */

    const date =
        document.createElement("small");

    date.textContent =
        formatReadableDate(
            event.date
        );

    date.style.display =
        "block";

    date.style.marginTop =
        "3px";

    date.style.color =
        "var(--text-muted)";

    date.style.fontSize =
        "10px";


    /*
        Location
    */

    if (event.location) {

        const location =
            document.createElement("small");

        location.innerHTML = `
            <i class="fa-solid fa-location-dot"></i>
            ${escapeHTML(event.location)}
        `;

        location.style.display =
            "block";

        location.style.marginTop =
            "3px";

        location.style.color =
            "var(--text-muted)";

        location.style.fontSize =
            "9px";

        content.appendChild(
            location
        );

    }


    content.prepend(
        date
    );

    content.prepend(
        title
    );


    item.appendChild(
        dot
    );

    item.appendChild(
        content
    );


    return item;

}


/* =========================================================
   15. CATEGORY COLOR
   ========================================================= */

function getCategoryColor(category) {

    const colors = {

        innovation:
            "#d7a51d",

        productivity:
            "#174a8a",

        education:
            "#2e9d68",

        organization:
            "#75418d"

    };


    return (
        colors[category]
        ||
        colors.innovation
    );

}


/* =========================================================
   16. READABLE DATE
   ========================================================= */

function formatReadableDate(
    dateString
) {

    const date =
        parseDate(dateString);

    return date.toLocaleDateString(
        "id-ID",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================================
   17. MODAL - ADD EVENT
   ========================================================= */

function openAddEventModal(
    selectedDate = null
) {

    selectedEventId = null;


    modalTitle.textContent =
        "Tambah Event";


    eventForm.reset();


    /*
        Jika klik tanggal
        gunakan tanggal tersebut.
    */

    eventDate.value =
        selectedDate
        ||
        formatDate(
            new Date()
        );


    /*
        Default category
    */

    eventCategory.value =
        "innovation";


    eventModal.classList.add(
        "active"
    );


    setTimeout(
        () => eventTitle.focus(),
        100
    );

}


/* =========================================================
   18. MODAL - EDIT EVENT
   ========================================================= */

function openEditEventModal(
    eventId
) {

    const event =
        events.find(
            item =>
                item.id === eventId
        );


    if (!event) {

        return;

    }


    selectedEventId =
        eventId;


    modalTitle.textContent =
        "Edit Event";


    eventDate.value =
        event.date || "";


    eventTitle.value =
        event.title || "";


    eventCategory.value =
        event.category ||
        "innovation";


    eventDescription.value =
        event.description ||
        "";


    eventLocation.value =
        event.location ||
        "";


    eventStart.value =
        event.start ||
        "";


    eventEnd.value =
        event.end ||
        "";


    eventModal.classList.add(
        "active"
    );


    setTimeout(
        () => eventTitle.focus(),
        100
    );

}


/* =========================================================
   19. CLOSE MODAL
   ========================================================= */

function closeModal() {

    eventModal.classList.remove(
        "active"
    );

    selectedEventId = null;

    eventForm.reset();

}


/* =========================================================
   20. SAVE EVENT
   ========================================================= */

function saveEvent(
    submitEvent
) {

    submitEvent.preventDefault();


    /*
        Ambil data
    */

    const date =
        eventDate.value;

    const title =
        eventTitle.value.trim();

    const category =
        eventCategory.value;

    const description =
        eventDescription.value.trim();

    const location =
        eventLocation.value.trim();

    const start =
        eventStart.value;

    const end =
        eventEnd.value;


    /*
        Validasi
    */

    if (!date) {

        alert(
            "Silakan pilih tanggal event."
        );

        return;

    }


    if (!title) {

        alert(
            "Silakan masukkan nama event."
        );

        eventTitle.focus();

        return;

    }


    /*
        Validasi waktu
    */

    if (
        start &&
        end &&
        end < start
    ) {

        alert(
            "Waktu selesai tidak boleh lebih awal dari waktu mulai."
        );

        return;

    }


    /*
        MODE EDIT
    */

    if (selectedEventId) {

        const index =
            events.findIndex(
                event =>
                    event.id ===
                    selectedEventId
            );


        if (index !== -1) {

            events[index] = {

                ...events[index],

                date,
                title,
                category,
                description,
                location,
                start,
                end

            };

        }

    }


    /*
        MODE TAMBAH
    */

    else {

        const newEvent = {

            id:
                generateId(),

            date,

            title,

            category,

            description,

            location,

            start,

            end,

            createdAt:
                new Date().toISOString()

        };


        events.push(
            newEvent
        );

    }


    /*
        Simpan
    */

    saveEvents();


    /*
        Tutup
    */

    closeModal();


    /*
        Render ulang
    */

    renderAll();

}


/* =========================================================
   21. GENERATE ID
   ========================================================= */

function generateId() {

    return (
        Date.now().toString() +
        Math.random()
            .toString(36)
            .substring(2, 8)
    );

}


/* =========================================================
   22. DELETE EVENT
   ========================================================= */

function deleteEvent(
    eventId
) {

    const event =
        events.find(
            item =>
                item.id === eventId
        );


    if (!event) {

        return;

    }


    const confirmed =
        confirm(
            `Hapus event "${event.title}"?`
        );


    if (!confirmed) {

        return;

    }


    events =
        events.filter(
            item =>
                item.id !== eventId
        );


    saveEvents();


    closeModal();


    renderAll();

}


/* =========================================================
   23. ADD DELETE BUTTON
   ========================================================= */

function createDeleteButton() {

    /*
        Tombol hapus dibuat hanya
        saat sedang edit event.
    */

    const existing =
        document.getElementById(
            "btnDeleteEvent"
        );


    if (existing) {

        existing.remove();

    }


    if (!selectedEventId) {

        return;

    }


    const deleteButton =
        document.createElement("button");


    deleteButton.id =
        "btnDeleteEvent";


    deleteButton.type =
        "button";


    deleteButton.className =
        "btn-cancel";


    deleteButton.textContent =
        "Hapus";


    deleteButton.style.color =
        "#d9535f";


    deleteButton.addEventListener(
        "click",
        () => {

            deleteEvent(
                selectedEventId
            );

        }
    );


    const cancelButton =
        document.getElementById(
            "btnCancel"
        );


    cancelButton.parentNode.insertBefore(
        deleteButton,
        cancelButton
    );

}


/* =========================================================
   24. MONTH NAVIGATION
   ========================================================= */

function goToPreviousMonth() {

    currentDate.setDate(1);

    currentDate.setMonth(
        currentDate.getMonth() - 1
    );

    renderAll();

}


function goToNextMonth() {

    currentDate.setDate(1);

    currentDate.setMonth(
        currentDate.getMonth() + 1
    );

    renderAll();

}


function goToToday() {

    currentDate = new Date();

    renderAll();

}

/* =========================================================
   26. SEARCH
   ========================================================= */

function handleSearch() {

    /*
    ==========================================
    SEARCH SIDEBAR
    ==========================================
    */

    renderEventList();


    /*
    ==========================================
    JIKA SEDANG DI AGENDA
    ==========================================
    */

    if (currentView === "list") {

        showAgendaView();

        return;
    }


    /*
    ==========================================
    SEARCH KALENDER BULANAN
    ==========================================
    */

    const keyword =
        searchEvent.value
            .trim()
            .toLowerCase();


    const days =
        document.querySelectorAll(
            ".calendar-day"
        );


    days.forEach(day => {

        const badges =
            day.querySelectorAll(
                ".event-badge"
            );


        badges.forEach(badge => {

            const text =
                badge.textContent
                    .toLowerCase();


            if (
                !keyword ||
                text.includes(keyword)
            ) {

                badge.style.display = "";

            } else {

                badge.style.display =
                    "none";

            }

        });

    });

}

/* =========================================================
   27. THEME
   ========================================================= */

function loadTheme() {

    const theme =
        localStorage.getItem(
            THEME_KEY
        );


    if (theme === "dark") {

        document.body.classList.add(
            "dark"
        );

        updateThemeIcon(
            true
        );

    } else {

        updateThemeIcon(
            false
        );

    }

}


function toggleTheme() {

    const isDark =
        document.body.classList.toggle(
            "dark"
        );


    localStorage.setItem(
        THEME_KEY,
        isDark
            ? "dark"
            : "light"
    );


    updateThemeIcon(
        isDark
    );

}


function updateThemeIcon(
    isDark
) {

    if (isDark) {

        btnTheme.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

        btnTheme.title =
            "Gunakan mode terang";

    } else {

        btnTheme.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

        btnTheme.title =
            "Gunakan mode gelap";

    }

}


function changeView(view) {

    currentView = view;


    /*
        Update tombol aktif
    */

    viewButtons.forEach(
        button => {

            button.classList.toggle(
                "active",
                button.dataset.view === view
            );

        }
    );


    /*
        MODE BULAN
    */

    if (view === "month") {

        const wrapper =
            document.querySelector(
                ".calendar-wrapper"
            );

        /*
            Kembalikan layout kalender
            setelah sebelumnya dipakai
            untuk Agenda.
        */

        wrapper.style.display =
            "flex";

        calendarGrid.style.display =
            "grid";


        /*
            Render ulang kalender
            sesuai currentDate.
        */

        renderCalendar();

    }


    /*
        MODE AGENDA
    */

    if (view === "list") {

        showAgendaView();

    }

}

/* =========================================================
   29. AGENDA VIEW
   ========================================================= */

function showAgendaView() {
    renderMonthHeader();

    const wrapper =
        document.querySelector(
            ".calendar-wrapper"
        );


    wrapper.style.display =
        "block";


    calendarGrid.style.display =
        "block";


    calendarGrid.innerHTML =
        "";


    /*
        Ambil event bulan aktif
    */

    const year =
        currentDate.getFullYear();

    const month =
        currentDate.getMonth();


    const keyword =
    searchEvent.value
        .trim()
        .toLowerCase();

let agendaEvents =
    events.filter(
        event => {

            const date =
                parseDate(
                    event.date
                );

            const sameMonth =
                date.getFullYear() === year &&
                date.getMonth() === month;

            const matchesSearch =
                !keyword ||
                event.title
                    .toLowerCase()
                    .includes(keyword);

            return (
                sameMonth &&
                matchesSearch
            );

        }
    );


    agendaEvents.sort(
        (a, b) =>
            a.date.localeCompare(
                b.date
            )
    );


    /*
        Jika tidak ada event
    */

    if (
        agendaEvents.length === 0
    ) {

        calendarGrid.innerHTML = `

            <div style="
                grid-column:1 / -1;
                padding:60px 20px;
                text-align:center;
                background:white;
                color:#68748a;
            ">

                <i
                    class="fa-regular fa-calendar-xmark"
                    style="
                        font-size:30px;
                        margin-bottom:15px;
                    "
                ></i>

                <p
    style="
        font-size:13px;
        font-weight:600;
    "
>
    ${
        keyword
            ? "Event tidak ditemukan"
            : "Belum ada event pada bulan ini."
    }
</p>

            </div>

        `;

        return;

    }


    /*
        Buat agenda
    */

    agendaEvents.forEach(
        event => {

            const item =
                document.createElement(
                    "div"
                );


            item.style.padding =
                "18px";

            item.style.background =
                "white";

            item.style.borderBottom =
                "1px solid var(--border)";

            item.style.cursor =
                "pointer";


            item.innerHTML = `

                <div
                    style="
                        display:flex;
                        align-items:center;
                        gap:15px;
                    "
                >

                    <div
                        style="
                            width:45px;
                            height:45px;
                            display:flex;
                            flex-direction:column;
                            align-items:center;
                            justify-content:center;
                            border-radius:12px;
                            background:#f8f9fc;
                        "
                    >

                        <strong
                            style="
                                color:#0b2856;
                                font-size:16px;
                            "
                        >
                            ${parseDate(event.date).getDate()}
                        </strong>

                        <small
                            style="
                                color:#9aa4b5;
                                font-size:8px;
                            "
                        >
                            ${MONTHS[
                                parseDate(event.date)
                                    .getMonth()
                            ].substring(0,3)}
                        </small>

                    </div>


                    <div style="flex:1;">

                        <strong
                            style="
                                display:block;
                                color:#14213d;
                                font-size:13px;
                            "
                        >
                            ${escapeHTML(event.title)}
                        </strong>

                        <span
                            style="
                                display:block;
                                margin-top:4px;
                                color:#68748a;
                                font-size:10px;
                            "
                        >
                            ${
                                event.start
                                    ? event.start
                                    : "Sepanjang hari"
                            }

                            ${
                                event.location
                                    ? " • " +
                                      escapeHTML(event.location)
                                    : ""
                            }

                        </span>

                    </div>

                </div>

            `;


            item.addEventListener(
    "click",
    () => {

        showEventDetail(
            event.id
        );

    }
);


            calendarGrid.appendChild(
                item
            );

        }
    );

}


/* =========================================================
   30. ESCAPE HTML
   ========================================================= */

function escapeHTML(
    value
) {

    if (!value) {

        return "";

    }


    return value.replace(
        /[&<>"']/g,
        character => {

            const entities = {

                "&": "&amp;",

                "<": "&lt;",

                ">": "&gt;",

                '"': "&quot;",

                "'": "&#039;"

            };


            return entities[
                character
            ];

        }
    );

}


/* =========================================================
   31. EVENT LISTENERS
   ========================================================= */


/*
    Tambah event
*/

btnAddEvent.addEventListener(
    "click",
    () => {

        openAddEventModal();

    }
);


/*
    Hari ini
*/

btnToday.addEventListener(
    "click",
    () => {

        goToToday();

    }
);


/*
    Bulan sebelumnya
*/

btnPreviousMonth.addEventListener(
    "click",
    () => {

        goToPreviousMonth();

    }
);


/*
    Bulan berikutnya
*/

btnNextMonth.addEventListener(
    "click",
    () => {

        goToNextMonth();

    }
);


/*
    Theme
*/

btnTheme.addEventListener(
    "click",
    () => {

        toggleTheme();

    }
);


/*
    Search
*/

searchEvent.addEventListener(
    "input",
    () => {

        handleSearch();

    }
);


/*
    Form submit
*/

eventForm.addEventListener(
    "submit",
    saveEvent
);


/*
    Close modal
*/

btnCloseModal.addEventListener(
    "click",
    () => {

        closeModal();

    }
);


/*
    Cancel
*/

btnCancel.addEventListener(
    "click",
    () => {

        closeModal();

    }
);


/*
    Klik luar modal
*/

eventModal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            eventModal
        ) {

            closeModal();

        }

    }
);


/*
    Escape untuk tutup modal
*/

document.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Escape" &&
            eventModal.classList.contains(
                "active"
            )
        ) {

            closeModal();

        }

    }
);


/*
    View buttons
*/

viewButtons.forEach(
    button => {

        button.addEventListener(
            "click",
            () => {

                changeView(
                    button.dataset.view
                );

            }
        );

    }
);


/* =========================================================
   32. PATCH MODAL EDIT
   ========================================================= */

const originalOpenEdit =
    openEditEventModal;


/*
    Kita bungkus fungsi edit
    supaya tombol Hapus muncul.
*/

openEditEventModal =
    function(eventId) {

        originalOpenEdit(
            eventId
        );

        createDeleteButton();

    };


/*
    Saat tambah event,
    hapus tombol Hapus jika ada.
*/

btnAddEvent.addEventListener(
    "click",
    () => {

        const deleteButton =
            document.getElementById(
                "btnDeleteEvent"
            );

        if (deleteButton) {

            deleteButton.remove();

        }

    }
);


/* =========================================================
   33. RENDER ALL
   ========================================================= */

function renderAll() {

    renderTodayInfo();

    if (
        currentView === "month"
    ) {

        renderCalendar();

    } else {

        showAgendaView();

    }

    renderEventList();

}


/* =========================================================
   34. INITIALIZE
   ========================================================= */

function initializeCalendar() {

    loadTheme();

    renderAll();

}


/* =========================================================
   START APPLICATION
   ========================================================= */

initializeCalendar();

/* =========================================================
   PART 4C - EVENT DETAIL
   ========================================================= */

let selectedDetailEventId = null;


/* =========================================================
   ELEMENT
   ========================================================= */

const detailModal =
    document.getElementById("eventDetailModal");

const closeDetailBtn =
    document.getElementById("closeDetailModal");

const detailTitle =
    document.getElementById("detailEventTitle");

const detailCategory =
    document.getElementById("detailEventCategory");

const detailDate =
    document.getElementById("detailEventDate");

const detailTime =
    document.getElementById("detailEventTime");

const detailLocation =
    document.getElementById("detailEventLocation");

const detailDescription =
    document.getElementById("detailEventDescription");

const detailEditBtn =
    document.getElementById("detailEditEvent");

const detailDeleteBtn =
    document.getElementById("detailDeleteEvent");


/* =========================================================
   FORMAT DATE
   ========================================================= */

function detailFormatDate(dateString) {

    if (!dateString) {
        return "-";
    }

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString(
        "id-ID",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

}


/* =========================================================
   OPEN DETAIL
   ========================================================= */

function showEventDetail(eventId) {

    const event = events.find(
        item => String(item.id) === String(eventId)
    );

    if (!event) {
        console.log("Event tidak ditemukan:", eventId);
        return;
    }


    selectedDetailEventId = event.id;


    detailTitle.textContent =
        event.title || "Tanpa Judul";


    detailCategory.textContent =
        event.category || "Event";


    detailDate.textContent =
        detailFormatDate(event.date);


    if (event.start && event.end) {

        detailTime.textContent =
            `${event.start} - ${event.end}`;

    } else if (event.start) {

        detailTime.textContent =
            event.start;

    } else {

        detailTime.textContent =
            "Sepanjang hari";

    }


    detailLocation.textContent =
        event.location || "Tidak ada lokasi";


    detailDescription.textContent =
        event.description ||
        "Belum ada deskripsi event.";


    detailModal.classList.add("active");

}


/* =========================================================
   CLOSE DETAIL
   ========================================================= */

function hideEventDetail() {

    detailModal.classList.remove("active");

    selectedDetailEventId = null;

}


/* =========================================================
   CLOSE BUTTON
   ========================================================= */

if (closeDetailBtn) {

    closeDetailBtn.onclick = () => {

        hideEventDetail();

    };

}


/* =========================================================
   CLICK BACKGROUND
   ========================================================= */

if (detailModal) {

    detailModal.onclick = (e) => {

        if (e.target === detailModal) {

            hideEventDetail();

        }

    };

}


/* =========================================================
   ESC
   ========================================================= */

document.addEventListener(
    "keydown",
    (e) => {

        if (
            e.key === "Escape" &&
            detailModal &&
            detailModal.classList.contains("active")
        ) {

            hideEventDetail();

        }

    }
);


/* =========================================================
   EDIT EVENT
   ========================================================= */

if (detailEditBtn) {

    detailEditBtn.onclick = () => {

        if (!selectedDetailEventId) {
            return;
        }

        const id =
            selectedDetailEventId;

        hideEventDetail();


        setTimeout(() => {

            if (
                typeof openEditEventModal ===
                "function"
            ) {

                openEditEventModal(id);

            } else {

                console.error(
                    "openEditEventModal tidak ditemukan."
                );

            }

        }, 100);

    };

}


/* =========================================================
   DELETE EVENT
   ========================================================= */

if (detailDeleteBtn) {

    detailDeleteBtn.onclick = () => {

        if (!selectedDetailEventId) {
            return;
        }


        const event =
            events.find(
                item =>
                    String(item.id) ===
                    String(selectedDetailEventId)
            );


        if (!event) {
            return;
        }


        const confirmDelete =
            confirm(
                `Hapus event "${event.title}"?`
            );


        if (!confirmDelete) {
            return;
        }


        events = events.filter(
            item =>
                String(item.id) !==
                String(selectedDetailEventId)
        );


        if (
            typeof saveEvents ===
            "function"
        ) {

            saveEvents();

        }


        hideEventDetail();


        if (
            typeof renderAll ===
            "function"
        ) {

            renderAll();

        }

    };

}


/* =========================================================
   EVENT CLICK DETECTOR
   ========================================================= */

document.addEventListener(
    "click",
    function (e) {

        /*
         * Cari elemen event yang diklik.
         * Kita menggunakan data-event-id
         * supaya tidak tergantung class tertentu.
         */

        const eventElement =
            e.target.closest(
                "[data-event-id]"
            );


        if (!eventElement) {
            return;
        }


        const eventId =
            eventElement.dataset.eventId;


        if (!eventId) {
            return;
        }


        /*
         * Hentikan event lama
         * supaya tidak langsung membuka Edit.
         */

        e.preventDefault();

        e.stopPropagation();

        e.stopImmediatePropagation();


        showEventDetail(eventId);

    },
    true
);