const monthLabel = document.getElementById("monthLabel");
const heroMonth = document.getElementById("heroMonth");
const heroYear = document.getElementById("heroYear");
const dateGrid = document.getElementById("dateGrid");
const weekdayRow = document.getElementById("weekdayRow");
const rangeSummary = document.getElementById("rangeSummary");
const noteInput = document.getElementById("noteInput");
const noteScope = document.getElementById("noteScope");
const noteStatus = document.getElementById("noteStatus");

const state = {
  viewDate: new Date(),
  rangeStart: null,
  rangeEnd: null
};

const weekdayNames = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const heroImages = [
  // January - snowy winter mountains
  "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1200&q=80",
  // February - frosty winter forest
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80",
  // March - early spring meadow
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80",
  // April - fresh spring valley
  "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?auto=format&fit=crop&w=1200&q=80",
  // May - bright late spring greens
  "https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1200&q=80",
  // June - sunny summer lake
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
  // July - warm summer hills
  "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1200&q=80",
  // August - monsoon rain over mountains
  "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80",
  // September - post-rain lush landscape
  "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1200&q=80",
  // October - autumn colors in forest
  "https://images.unsplash.com/photo-1476820865390-c52aeebb9891?auto=format&fit=crop&w=1200&q=80",
  // November - misty late autumn mountains
  "https://images.unsplash.com/photo-1476041800959-2f6bb412c8ce?auto=format&fit=crop&w=1200&q=80",
  // December - snowy winter pines
  "https://images.unsplash.com/photo-1453306458620-5bbef13a5bca?auto=format&fit=crop&w=1200&q=80"
];

function dateOnly(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function dateKey(date) {
  return dateOnly(date).toISOString().slice(0, 10);
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function rangeKey(start, end) {
  return `range:${dateKey(start)}_${dateKey(end)}`;
}

function compareDate(a, b) {
  return dateOnly(a).getTime() - dateOnly(b).getTime();
}

function inRange(checkDate, start, end) {
  const value = dateOnly(checkDate).getTime();
  return value >= dateOnly(start).getTime() && value <= dateOnly(end).getTime();
}

function getMonthStorageKey() {
  return `calendar-note:${monthKey(state.viewDate)}`;
}

function getRangeStorageKey() {
  if (!state.rangeStart || !state.rangeEnd) {
    return null;
  }
  return `calendar-note:${rangeKey(state.rangeStart, state.rangeEnd)}`;
}

function renderWeekdays() {
  weekdayRow.innerHTML = "";
  weekdayNames.forEach((name) => {
    const cell = document.createElement("div");
    cell.className = "weekday-cell";
    cell.textContent = name;
    weekdayRow.appendChild(cell);
  });
}

function renderCalendar() {
  const year = state.viewDate.getFullYear();
  const month = state.viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const totalCells = 42;

  monthLabel.textContent = state.viewDate.toLocaleString("en-US", {
    month: "long",
    year: "numeric"
  });
  heroMonth.textContent = state.viewDate
    .toLocaleString("en-US", { month: "long" })
    .toUpperCase();
  heroYear.textContent = String(year);
  document.getElementById("heroImage").src = heroImages[month];

  dateGrid.innerHTML = "";

  const today = dateOnly(new Date());
  for (let i = 0; i < totalCells; i += 1) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "date-cell";

    let d;
    if (i < firstDay) {
      const day = daysInPrevMonth - firstDay + i + 1;
      d = new Date(year, month - 1, day);
      cell.classList.add("other-month");
    } else if (i >= firstDay + daysInMonth) {
      const day = i - (firstDay + daysInMonth) + 1;
      d = new Date(year, month + 1, day);
      cell.classList.add("other-month");
    } else {
      const day = i - firstDay + 1;
      d = new Date(year, month, day);
    }

    cell.dataset.date = dateKey(d);
    cell.textContent = String(d.getDate());
    cell.ariaLabel = d.toDateString();

    if (compareDate(d, today) === 0) {
      cell.classList.add("today");
    }

    if (state.rangeStart && compareDate(d, state.rangeStart) === 0) {
      cell.classList.add("range-start");
    }
    if (state.rangeEnd && compareDate(d, state.rangeEnd) === 0) {
      cell.classList.add("range-end");
    }
    if (state.rangeStart && state.rangeEnd && inRange(d, state.rangeStart, state.rangeEnd)) {
      cell.classList.add("in-range");
    }

    cell.addEventListener("click", () => onDateClick(d));
    dateGrid.appendChild(cell);
  }

  updateRangeSummary();
  loadCurrentNote();
}

function onDateClick(clickedDate) {
  if (!state.rangeStart || (state.rangeStart && state.rangeEnd)) {
    state.rangeStart = dateOnly(clickedDate);
    state.rangeEnd = null;
  } else if (state.rangeStart && !state.rangeEnd) {
    if (compareDate(clickedDate, state.rangeStart) < 0) {
      state.rangeEnd = state.rangeStart;
      state.rangeStart = dateOnly(clickedDate);
    } else {
      state.rangeEnd = dateOnly(clickedDate);
    }
  }

  renderCalendar();
}

function updateRangeSummary() {
  if (!state.rangeStart && !state.rangeEnd) {
    rangeSummary.textContent = "No date range selected";
    return;
  }
  if (state.rangeStart && !state.rangeEnd) {
    rangeSummary.textContent = `Start selected: ${state.rangeStart.toLocaleDateString()}`;
    return;
  }
  rangeSummary.textContent = `${state.rangeStart.toLocaleDateString()} - ${state.rangeEnd.toLocaleDateString()}`;
}

function loadCurrentNote() {
  const scope = noteScope.value;
  let key = null;

  if (scope === "month") {
    key = getMonthStorageKey();
  } else {
    key = getRangeStorageKey();
    if (!key) {
      noteInput.value = "";
      noteStatus.textContent = "Choose a full date range before adding a range note.";
      return;
    }
  }

  noteInput.value = localStorage.getItem(key) || "";
  noteStatus.textContent = "";
}

function saveNote() {
  const scope = noteScope.value;
  const text = noteInput.value.trim();
  let key = null;

  if (scope === "month") {
    key = getMonthStorageKey();
  } else {
    key = getRangeStorageKey();
    if (!key) {
      noteStatus.textContent = "Please select start and end date first.";
      return;
    }
  }

  if (!text) {
    localStorage.removeItem(key);
    noteStatus.textContent = "Empty note removed.";
    return;
  }

  localStorage.setItem(key, text);
  noteStatus.textContent = "Note saved successfully.";
}

function clearNote() {
  const scope = noteScope.value;
  const key = scope === "month" ? getMonthStorageKey() : getRangeStorageKey();

  if (!key) {
    noteStatus.textContent = "No active range note to clear.";
    return;
  }

  localStorage.removeItem(key);
  noteInput.value = "";
  noteStatus.textContent = "Note cleared.";
}

function switchMonth(step) {
  state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + step, 1);
  renderCalendar();
}

document.getElementById("prevMonthBtn").addEventListener("click", () => switchMonth(-1));
document.getElementById("nextMonthBtn").addEventListener("click", () => switchMonth(1));
document.getElementById("saveNoteBtn").addEventListener("click", saveNote);
document.getElementById("clearNotesBtn").addEventListener("click", clearNote);
noteScope.addEventListener("change", loadCurrentNote);

renderWeekdays();
renderCalendar();
