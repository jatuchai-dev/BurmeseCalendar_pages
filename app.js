/* ปฏิทินพม่าแปลไทย (Static Vanilla JS)
 * ปรับ CONFIG.dataBasePath ได้หากย้ายตำแหน่งไฟล์ JSON เมื่อนำไปโฮสต์จริง
 */
const CONFIG = {
  dataBasePath: "./data/",
  dateMin: "2026-12-17",
  dateMax: "2032-12-31",
  years: [
    { be: 2569, ce: 2026, file: "myanmar_calendar_th_2569_dec17_31.json", label: "2569 (ธ.ค.)", note: "ข้อมูล 17–31 ธ.ค." },
    { be: 2570, ce: 2027, file: "myanmar_calendar_th_2570.json", label: "2570", note: "" },
    { be: 2571, ce: 2028, file: "myanmar_calendar_th_2571.json", label: "2571 (อธิกสุรทิน)", note: "ปีอธิกสุรทิน 29 ก.พ. 2028" },
    { be: 2572, ce: 2029, file: "myanmar_calendar_th_2572.json", label: "2572 (อธิกมาส)", note: "เดือนอธิกมาสพม่า ပဝါဆို" },
    { be: 2573, ce: 2030, file: "myanmar_calendar_th_2573.json", label: "2573", note: "" },
    { be: 2574, ce: 2031, file: "myanmar_calendar_th_2574.json", label: "2574 (อธิกมาส)", note: "เดือนอธิกมาสพม่า ပဝါဆို" },
    { be: 2575, ce: 2032, file: "myanmar_calendar_th_2575.json", label: "2575 (อธิกสุรทิน)", note: "ปีอธิกสุรทิน 29 ก.พ. 2032" }
  ]
};

const LEVEL_ORDER = [
  { key: "ดีมาก", short: "ดีมาก", advice: "วันมงคลเด่น เหมาะกับงานสำคัญ เริ่มต้นสิ่งใหม่ หรือกิจกรรมมงคลทั่วไป (ควรตรวจทิศหัวนาคประกอบ)" },
  { key: "ดี", short: "ดี", advice: "วันค่อนข้างดี เหมาะกับการดำเนินงานทั่วไปและงานมงคลตามความสะดวก" },
  { key: "ปานกลาง", short: "ปานกลาง", advice: "วันกลางๆ ไม่เด่นด้านมงคลหรืออัปมงคล ใช้ทำงานประจำวันได้ตามปกติ" },
  { key: "มีทั้งดีและเสียปนกัน", short: "ปนกัน", advice: "วันมีทั้งเกณฑ์ดีและเกณฑ์เสียปนกัน ห้ามปัดเป็นวันดี — กรุณาดูฤกษ์ย่อย มหาภูต และดิถีด้านล่างประกอบก่อนตัดสินใจ" },
  { key: "เสีย", short: "เสีย", advice: "มีเกณฑ์เสีย ควรหลีกเลี่ยงงานมงคลใหญ่ๆ หากเลื่อนได้" },
  { key: "เสียมาก", short: "เสียมาก", advice: "มีเกณฑ์เสียหลายด้านรวมกัน แนะนำให้เลี่ยงงานมงคล การลงนามสำคัญ หรือการเริ่มต้นใหม่" },
  { key: "เสียมากที่สุด", short: "เสียมากสุด", advice: "วันที่มีเกณฑ์เสียรุนแรงที่สุดตามตำรา ควรหลีกเลี่ยงงานมงคลทุกประเภท" }
];

const SPECIAL_FILTERS = [
  { key: "wanphra", label: "วันพระ / อุโบสถ", symClass: "sym-wanphra", symText: "พระ" },
  { key: "wankon", label: "วันโกน", symClass: "sym-wankon", symText: "โกน" },
  { key: "full", label: "วันเพ็ญ (ขึ้น 15 ค่ำ)", symClass: "sym-full", symText: "●" },
  { key: "new", label: "วันดับ (แรม 14–15 ค่ำ)", symClass: "sym-new", symText: "●" },
  { key: "naga", label: "วันนาคโผล่", symClass: "sym-naga", symText: "นาค" },
  { key: "era", label: "วันเปลี่ยน จ.ศ. (17 เม.ย.)", symClass: "sym-era", symText: "จ.ศ." }
];

const THAI_MONTHS = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
];

const THAI_MONTHS_SHORT = [
  "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
  "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
];

const NAGA_ARROWS = {
  "หันไปทางทิศเหนือ": "↑",
  "หันไปทางทิศใต้": "↓",
  "หันไปทางทิศตะวันออก": "→",
  "หันไปทางทิศตะวันตก": "←"
};

/* ---------- Application State ---------- */
const state = {
  view: "calendar", // "calendar" | "index"
  yearBe: 2569,
  month: 12, // 1..12
  simpleMode: false,
  searchQuery: "",
  searchAllYears: false,
  selectedLevels: new Set(LEVEL_ORDER.map((l) => l.key)),
  selectedSpecials: new Set(),
  indexLevel: "both", // "both" | "ดีมาก" | "ดี"
  indexWanphraOnly: false,
  indexWeekendOnly: false,
  cache: new Map(), // yearBe -> { days: [], byDate: Map<iso, day> }
  allLoaded: false,
  drawerDateIso: null
};

/* ---------- DOM References ---------- */
const el = {};

document.addEventListener("DOMContentLoaded", () => {
  bindElements();
  determineInitialDate();
  renderStaticLegend();
  renderLevelFilters();
  renderSpecialFilters();
  populateYearSelect();
  populateMonthSelect();
  attachEvents();
  refreshView();
});

function bindElements() {
  const ids = [
    "tabCalendar", "tabIndex", "mobileFilterToggle", "sidebar", "sidebarCloseBtn", "sidebarBackdrop",
    "prevBtn", "nextBtn", "yearSelect", "monthSelect", "todayBtn", "simpleModeToggle",
    "legendLevels", "searchInput", "searchClearBtn", "searchStatus", "searchAllYearsBtn",
    "levelFilters", "selectAllLevels", "clearAllLevels", "specialFilters", "clearSpecialFilters",
    "statsTitle", "statsSummary", "errorBanner", "loadingOverlay", "loadingText",
    "calendarView", "calendarMonthTitle", "calendarMonthMeta", "calendarBadges", "calendarGrid",
    "monthSummarySection", "monthSummaryTitle", "monthSummaryPartialNote", "monthSummaryLines",
    "searchResultsSection", "searchResultsTitle", "searchResultsList", "resetAllFiltersBtn",
    "indexView", "indexYearTitle", "indexYearMeta", "indexWanphraOnly", "indexWeekendOnly",
    "indexKpiRow", "indexMonthsContainer",
    "drawerBackdrop", "detailDrawer", "drawerPrevDay", "drawerNextDay", "drawerIso",
    "drawerCloseBtn", "drawerBody"
  ];
  for (const id of ids) {
    el[id] = document.getElementById(id);
  }
}

function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function determineInitialDate() {
  const today = getLocalTodayIso();
  if (today >= CONFIG.dateMin && today <= CONFIG.dateMax) {
    const [y, m] = today.split("-").map(Number);
    state.yearBe = y + 543;
    state.month = m;
  } else {
    state.yearBe = 2569;
    state.month = 12;
  }
}

/* ---------- Data Loading (Lazy Load + Memory Cache) ---------- */
function getYearMeta(yearBe) {
  return CONFIG.years.find((y) => y.be === yearBe);
}

async function loadYear(yearBe) {
  if (state.cache.has(yearBe)) {
    return state.cache.get(yearBe);
  }
  const meta = getYearMeta(yearBe);
  if (!meta) throw new Error(`ไม่พบข้อมูลปี พ.ศ. ${yearBe}`);

  const base = CONFIG.dataBasePath.endsWith("/") ? CONFIG.dataBasePath : `${CONFIG.dataBasePath}/`;
  const url = `${base}${meta.file}`;

  setLoading(true, `กำลังโหลดข้อมูลปี พ.ศ. ${yearBe}...`);
  hideError();
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`โหลดไฟล์ไม่สำเร็จ (${res.status}): ${url}`);
    }
    const json = await res.json();
    const days = Array.isArray(json.days) ? json.days : [];
    const byDate = new Map();
    for (let i = 0; i < days.length; i++) {
      const d = days[i];
      const prev = i > 0 ? days[i - 1] : null;
      // Detect Myanmar year (Chula Sakarat) transition
      d._isEraChange = Boolean(
        d.date_iso.endsWith("-04-17") ||
        (prev && prev.myanmar_calendar && d.myanmar_calendar &&
          prev.myanmar_calendar.myanmar_year !== d.myanmar_calendar.myanmar_year)
      );
      d._prevMyanmarYear = prev && prev.myanmar_calendar ? prev.myanmar_calendar.myanmar_year : null;
      d._isLeapWaso = d.myanmar_calendar?.month_my === "ပဝါဆို";
      d._flags = extractDayFlags(d);
      d._searchText = buildSearchIndex(d);
      byDate.set(d.date_iso, d);
    }
    const entry = { metadata: json.metadata || {}, days, byDate };
    state.cache.set(yearBe, entry);
    return entry;
  } catch (err) {
    showError(
      `ไม่สามารถโหลดข้อมูลปี พ.ศ. ${yearBe} ได้ — กรุณาเปิดผ่าน Local HTTP Server (เช่น python -m http.server หรือ npx serve) ไม่ใช่เปิดไฟล์ file:// โดยตรง (${err.message})`
    );
    throw err;
  } finally {
    setLoading(false);
  }
}

async function loadAllYears() {
  if (state.allLoaded) return;
  setLoading(true, "กำลังโหลดข้อมูลครบทั้ง 7 ปี (พ.ศ. 2569–2575)...");
  try {
    await Promise.all(CONFIG.years.map((y) => loadYear(y.be)));
    state.allLoaded = true;
    el.searchAllYearsBtn.textContent = "โหลดครบ 7 ปีแล้ว";
    el.searchAllYearsBtn.disabled = true;
  } finally {
    setLoading(false);
  }
}

function extractDayFlags(d) {
  const sp = d.special_days || [];
  const mc = d.myanmar_calendar || {};
  return {
    wanphra: sp.some((s) => s.term_my === "ဥပုဒ်နေ့"),
    wankon: sp.some((s) => s.term_my === "အဖိတ်နေ့"),
    naga: sp.some((s) => s.term_my === "နဂါးပေါ်"),
    full: mc.phase_my === "လပြည့်",
    new: mc.phase_my === "လကွယ်",
    era: Boolean(d._isEraChange)
  };
}

function buildSearchIndex(d) {
  const parts = [
    d.date_iso,
    d.buddhist_era_date_th,
    d.weekday_th,
    d.day_summary,
    d.day_summary_note,
    d.myanmar_calendar?.month_reading_th,
    d.myanmar_calendar?.month_my,
    d.myanmar_calendar?.thai_lunar_month,
    d.myanmar_calendar?.lunar_day_th,
    d.myanmar_calendar?.lunar_day_meaning_th,
    d.mahabote?.name_th,
    d.mahabote?.meaning_th,
    d.mahabote?.reading_th,
    d.mahabote?.term_my,
    d.nakhat?.meaning_th,
    d.nakhat?.reading_th,
    d.nakhat?.term_my,
    d.naga_head?.direction_th,
    d.naga_head?.direction_reading_th,
    d.naga_head?.full_raw_my
  ];
  for (const a of (d.astrology_days_matched || [])) {
    parts.push(a.term_my, a.reading_th, a.meaning_th, a.level_th);
  }
  for (const s of (d.special_days || [])) {
    parts.push(s.term_my, s.reading_th, s.meaning_th);
  }
  for (const ev of (d.events || [])) {
    parts.push(ev);
  }
  return parts.filter(Boolean).join(" ").toLowerCase();
}

function setLoading(show, text) {
  el.loadingOverlay.hidden = !show;
  if (text) el.loadingText.textContent = text;
}

function showError(msg) {
  el.errorBanner.textContent = msg;
  el.errorBanner.hidden = false;
}

function hideError() {
  el.errorBanner.hidden = true;
}

/* ---------- Static & Sidebar Rendering ---------- */
function renderStaticLegend() {
  el.legendLevels.innerHTML = LEVEL_ORDER.map((l) => `
    <span class="legend-item" title="${l.key}">
      <span class="level-dot" data-level="${l.key}"></span>
      <span>${l.short}</span>
    </span>
  `).join("");
}

function renderLevelFilters() {
  el.levelFilters.innerHTML = LEVEL_ORDER.map((l) => `
    <label class="filter-item">
      <span class="filter-item-left">
        <input type="checkbox" class="level-checkbox" value="${l.key}" ${state.selectedLevels.has(l.key) ? "checked" : ""} />
        <span class="level-dot" data-level="${l.key}"></span>
        <span>${l.key}</span>
      </span>
      <span class="filter-count" data-count-level="${l.key}">0</span>
    </label>
  `).join("");
}

function renderSpecialFilters() {
  el.specialFilters.innerHTML = SPECIAL_FILTERS.map((f) => `
    <label class="filter-item">
      <span class="filter-item-left">
        <input type="checkbox" class="special-checkbox" value="${f.key}" ${state.selectedSpecials.has(f.key) ? "checked" : ""} />
        <span class="sym-badge ${f.symClass}">${f.symText}</span>
        <span>${f.label}</span>
      </span>
      <span class="filter-count" data-count-special="${f.key}">0</span>
    </label>
  `).join("");
}

function populateYearSelect() {
  el.yearSelect.innerHTML = CONFIG.years.map((y) =>
    `<option value="${y.be}" ${y.be === state.yearBe ? "selected" : ""}>พ.ศ. ${y.label}</option>`
  ).join("");
}

function populateMonthSelect() {
  el.monthSelect.innerHTML = THAI_MONTHS.map((name, idx) => {
    const m = idx + 1;
    const disabled = state.yearBe === 2569 && m < 12;
    return `<option value="${m}" ${m === state.month ? "selected" : ""} ${disabled ? "disabled" : ""}>${name}${disabled ? " (ไม่มีข้อมูล)" : ""}</option>`;
  }).join("");
  el.monthSelect.disabled = state.view === "index";
}

/* ---------- Events ---------- */
function attachEvents() {
  el.tabCalendar.addEventListener("click", () => switchView("calendar"));
  el.tabIndex.addEventListener("click", () => switchView("index"));

  el.yearSelect.addEventListener("change", () => {
    state.yearBe = Number(el.yearSelect.value);
    if (state.yearBe === 2569 && state.month < 12) state.month = 12;
    populateMonthSelect();
    refreshView();
  });

  el.monthSelect.addEventListener("change", () => {
    state.month = Number(el.monthSelect.value);
    refreshView();
  });

  el.prevBtn.addEventListener("click", () => stepMonth(-1));
  el.nextBtn.addEventListener("click", () => stepMonth(1));
  el.todayBtn.addEventListener("click", goToday);

  el.simpleModeToggle.addEventListener("change", () => {
    state.simpleMode = el.simpleModeToggle.checked;
    document.body.classList.toggle("simple-mode", state.simpleMode);
  });

  // Search
  el.searchInput.addEventListener("input", () => {
    state.searchQuery = el.searchInput.value.trim();
    el.searchClearBtn.hidden = !state.searchQuery;
    refreshView();
  });
  el.searchClearBtn.addEventListener("click", () => {
    state.searchQuery = "";
    el.searchInput.value = "";
    el.searchClearBtn.hidden = true;
    refreshView();
  });
  document.querySelectorAll(".chip[data-query]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.searchQuery = btn.dataset.query;
      el.searchInput.value = state.searchQuery;
      el.searchClearBtn.hidden = false;
      refreshView();
    });
  });
  el.searchAllYearsBtn.addEventListener("click", async () => {
    state.searchAllYears = true;
    await loadAllYears();
    el.searchStatus.textContent = "ค้นหาครบทั้ง 7 ปี";
    refreshView();
  });

  // Level filters
  el.levelFilters.addEventListener("change", (e) => {
    if (!e.target.classList.contains("level-checkbox")) return;
    const val = e.target.value;
    if (e.target.checked) state.selectedLevels.add(val);
    else state.selectedLevels.delete(val);
    refreshView();
  });
  el.selectAllLevels.addEventListener("click", () => {
    state.selectedLevels = new Set(LEVEL_ORDER.map((l) => l.key));
    el.levelFilters.querySelectorAll(".level-checkbox").forEach((cb) => (cb.checked = true));
    refreshView();
  });
  el.clearAllLevels.addEventListener("click", () => {
    state.selectedLevels.clear();
    el.levelFilters.querySelectorAll(".level-checkbox").forEach((cb) => (cb.checked = false));
    refreshView();
  });

  // Special filters
  el.specialFilters.addEventListener("change", (e) => {
    if (!e.target.classList.contains("special-checkbox")) return;
    const val = e.target.value;
    if (e.target.checked) state.selectedSpecials.add(val);
    else state.selectedSpecials.delete(val);
    refreshView();
  });
  el.clearSpecialFilters.addEventListener("click", () => {
    state.selectedSpecials.clear();
    el.specialFilters.querySelectorAll(".special-checkbox").forEach((cb) => (cb.checked = false));
    refreshView();
  });

  el.resetAllFiltersBtn.addEventListener("click", () => {
    state.searchQuery = "";
    el.searchInput.value = "";
    el.searchClearBtn.hidden = true;
    state.selectedLevels = new Set(LEVEL_ORDER.map((l) => l.key));
    el.levelFilters.querySelectorAll(".level-checkbox").forEach((cb) => (cb.checked = true));
    state.selectedSpecials.clear();
    el.specialFilters.querySelectorAll(".special-checkbox").forEach((cb) => (cb.checked = false));
    refreshView();
  });

  // Annual Index filters
  document.querySelectorAll(".seg-btn[data-index-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".seg-btn[data-index-level]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.indexLevel = btn.dataset.indexLevel;
      refreshView();
    });
  });
  el.indexWanphraOnly.addEventListener("change", () => {
    state.indexWanphraOnly = el.indexWanphraOnly.checked;
    refreshView();
  });
  el.indexWeekendOnly.addEventListener("change", () => {
    state.indexWeekendOnly = el.indexWeekendOnly.checked;
    refreshView();
  });

  // Mobile sidebar
  el.mobileFilterToggle.addEventListener("click", () => {
    const open = el.sidebar.classList.toggle("open");
    el.sidebarBackdrop.hidden = !open;
    el.mobileFilterToggle.setAttribute("aria-expanded", String(open));
  });
  const closeMobileSidebar = () => {
    el.sidebar.classList.remove("open");
    el.sidebarBackdrop.hidden = true;
    el.mobileFilterToggle.setAttribute("aria-expanded", "false");
  };
  el.sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
  el.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

  // Drawer
  el.drawerCloseBtn.addEventListener("click", closeDrawer);
  el.drawerBackdrop.addEventListener("click", closeDrawer);
  el.drawerPrevDay.addEventListener("click", () => stepDrawerDay(-1));
  el.drawerNextDay.addEventListener("click", () => stepDrawerDay(1));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!el.detailDrawer.hidden) closeDrawer();
      else closeMobileSidebar();
    } else if (!el.detailDrawer.hidden && e.key === "ArrowLeft") {
      stepDrawerDay(-1);
    } else if (!el.detailDrawer.hidden && e.key === "ArrowRight") {
      stepDrawerDay(1);
    }
  });
}

function switchView(view) {
  state.view = view;
  const isCal = view === "calendar";
  el.tabCalendar.classList.toggle("active", isCal);
  el.tabCalendar.setAttribute("aria-selected", String(isCal));
  el.tabIndex.classList.toggle("active", !isCal);
  el.tabIndex.setAttribute("aria-selected", String(!isCal));
  el.calendarView.hidden = !isCal;
  el.indexView.hidden = isCal;
  el.monthSelect.disabled = !isCal;
  el.prevBtn.title = isCal ? "เดือนก่อนหน้า" : "ปีก่อนหน้า";
  el.nextBtn.title = isCal ? "เดือนถัดไป" : "ปีถัดไป";
  refreshView();
}

function stepMonth(delta) {
  if (state.view === "index") {
    const nextYear = state.yearBe + delta;
    if (nextYear >= 2569 && nextYear <= 2575) {
      state.yearBe = nextYear;
      if (state.yearBe === 2569 && state.month < 12) state.month = 12;
      el.yearSelect.value = String(state.yearBe);
      populateMonthSelect();
      refreshView();
    }
    return;
  }

  let y = state.yearBe;
  let m = state.month + delta;
  if (m < 1) { m = 12; y -= 1; }
  if (m > 12) { m = 1; y += 1; }
  if (y < 2569 || (y === 2569 && m < 12) || y > 2575) return;

  state.yearBe = y;
  state.month = m;
  el.yearSelect.value = String(y);
  populateMonthSelect();
  refreshView();
}

function goToday() {
  const today = getLocalTodayIso();
  const target = today >= CONFIG.dateMin && today <= CONFIG.dateMax ? today : CONFIG.dateMin;
  const [y, m] = target.split("-").map(Number);
  state.yearBe = y + 543;
  state.month = m;
  el.yearSelect.value = String(state.yearBe);
  populateMonthSelect();
  switchView("calendar");
  openDrawerByIso(target);
}

/* ---------- Filtering Helpers ---------- */
function matchesFilters(day) {
  if (!state.selectedLevels.has(day.day_summary)) return false;
  for (const key of state.selectedSpecials) {
    if (!day._flags[key]) return false;
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    if (!day._searchText.includes(q)) return false;
  }
  return true;
}

function hasActiveFilter() {
  return (
    Boolean(state.searchQuery) ||
    state.selectedSpecials.size > 0 ||
    state.selectedLevels.size < LEVEL_ORDER.length
  );
}

/* ---------- Main Refresh ---------- */
async function refreshView() {
  let yearData;
  try {
    yearData = await loadYear(state.yearBe);
  } catch {
    return;
  }

  updateNavButtons();

  if (state.view === "calendar") {
    renderCalendar(yearData);
  } else {
    renderAnnualIndex(yearData);
  }
}

function updateNavButtons() {
  if (state.view === "index") {
    el.prevBtn.disabled = state.yearBe <= 2569;
    el.nextBtn.disabled = state.yearBe >= 2575;
  } else {
    el.prevBtn.disabled = state.yearBe === 2569 && state.month === 12;
    el.nextBtn.disabled = state.yearBe === 2575 && state.month === 12;
  }
}

/* ---------- Monthly Calendar Renderer ---------- */
function renderCalendar(yearData) {
  const ce = state.yearBe - 543;
  const monthPrefix = `${ce}-${String(state.month).padStart(2, "0")}-`;
  const monthDays = yearData.days.filter((d) => d.date_iso.startsWith(monthPrefix));
  const todayIso = getLocalTodayIso();

  // Header
  el.calendarMonthTitle.textContent = `ปฏิทินฤกษ์มงคลตำราหลวงปู่โอภาส โอภาโส ${THAI_MONTHS[state.month - 1]} พ.ศ. ${state.yearBe} (ค.ศ. ${ce})`;

  const myanmarYears = [...new Set(monthDays.map((d) => d.myanmar_calendar?.myanmar_year).filter(Boolean))];
  const myanmarMonths = [];
  for (const d of monthDays) {
    const mc = d.myanmar_calendar || {};
    const label = `${mc.month_reading_th || mc.month_my || ""}${mc.month_my === "ပဝါဆို" ? " [อธิกมาส]" : ""}`;
    if (label && !myanmarMonths.includes(label)) myanmarMonths.push(label);
  }
  const eraText = myanmarYears.length ? `จ.ศ. ${myanmarYears.join(" → ")}` : "";
  const mmText = myanmarMonths.length ? ` · เดือนพม่า: ${myanmarMonths.join(" / ")}` : "";
  el.calendarMonthMeta.textContent = `${eraText}${mmText}`;

  // Badges for leap year, leap month, era change
  const badges = [];
  const hasLeapFeb29 = monthDays.some((d) => d.date_iso.endsWith("-02-29"));
  const hasLeapWaso = monthDays.some((d) => d._isLeapWaso);
  const hasEraChange = monthDays.some((d) => d._isEraChange);
  if (hasLeapFeb29) badges.push(`<span class="meta-pill leap">ปีอธิกสุรทิน (29 ก.พ.)</span>`);
  if (hasLeapWaso) badges.push(`<span class="meta-pill waso">เดือนอธิกมาสพม่า (ပဝါဆို)</span>`);
  if (hasEraChange) badges.push(`<span class="meta-pill era">มีวันเปลี่ยน จ.ศ. ใหม่ (17 เม.ย.)</span>`);
  el.calendarBadges.innerHTML = badges.join("");

  // Stats & sidebar counts for current month
  updateSidebarCounts(monthDays, `สรุป ${THAI_MONTHS_SHORT[state.month - 1]} ${state.yearBe}`);

  // Build grid
  const firstDow = new Date(ce, state.month - 1, 1).getDay(); // 0=Sun
  const totalInMonth = new Date(ce, state.month, 0).getDate();
  const filtering = hasActiveFilter();
  const cells = [];

  for (let i = 0; i < firstDow; i++) {
    cells.push(`<div class="day-cell day-empty" aria-hidden="true"></div>`);
  }

  for (let dayNum = 1; dayNum <= totalInMonth; dayNum++) {
    const iso = `${ce}-${String(state.month).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    const dow = (firstDow + dayNum - 1) % 7;
    const d = yearData.byDate.get(iso);

    if (!d) {
      cells.push(`
        <div class="day-cell day-unavailable ${dow === 0 ? "is-sun" : ""} ${dow === 6 ? "is-sat" : ""}">
          <div class="day-cell-top"><span class="day-num">${dayNum}</span></div>
          <div class="day-cell-bottom"><span class="no-data-label">ไม่มีข้อมูล</span></div>
        </div>
      `);
      continue;
    }

    const matched = matchesFilters(d);
    const classes = ["day-cell"];
    if (dow === 0) classes.push("is-sun");
    if (dow === 6) classes.push("is-sat");
    if (iso === todayIso) classes.push("is-today");
    if (filtering && !matched) classes.push("is-dimmed");
    if (state.searchQuery && matched) classes.push("is-search-match");

    const mc = d.myanmar_calendar || {};
    const lunarShort = mc.lunar_day_th || "";
    const bottomBadges = [];
    if (d._flags.wanphra) bottomBadges.push(`<span class="sym-badge sym-wanphra" title="วันพระ / วันอุโบสถ">พระ</span>`);
    if (d._flags.wankon) bottomBadges.push(`<span class="sym-badge sym-wankon" title="วันโกน">โกน</span>`);
    if (d._flags.full) bottomBadges.push(`<span class="sym-badge sym-full" title="วันเพ็ญ (ขึ้น 15 ค่ำ)">●</span>`);
    if (d._flags.new) bottomBadges.push(`<span class="sym-badge sym-new" title="วันดับ (แรม 14–15 ค่ำ)">●</span>`);
    if (d._flags.era) bottomBadges.push(`<span class="sym-badge sym-era" title="วันเปลี่ยนจุลศักราชใหม่">จ.ศ.</span>`);
    if (d.events && d.events.length > 0) {
      bottomBadges.push(`<span class="sym-badge sym-event" title="${escapeAttr(d.events.join(', '))}">เทศกาล</span>`);
    }

    const leapTag = d._isLeapWaso && dayNum === 1 || (d._isLeapWaso && mc.lunar_day_num === 1 && mc.phase_my === "လဆန်း")
      ? `<span class="leap-mini-tag">อธิกมาส</span>`
      : "";

    const dithiAusp = mc.lunar_day_auspiciousness || "";
    const dithiMeaning = mc.lunar_day_meaning_th || "";
    const dithiCls = dithiAusp === "ดี" ? "good" : (dithiAusp === "ไม่ดี" ? "bad" : "neutral");
    const dithiTip = [
      "เกณฑ์ดิถี:",
      dithiAusp,
      dithiMeaning ? `— ${dithiMeaning}` : "",
      mc.lunar_day_meaning_my ? `(${mc.lunar_day_meaning_my})` : ""
    ].filter(Boolean).join(" ");
    const dithiHtml = (dithiAusp || dithiMeaning)
      ? `<div class="dithi-line" title="${escapeAttr(dithiTip)}">${dithiAusp ? `<span class="dithi-pill ${dithiCls}">${escapeHtml(dithiAusp)}</span>` : ""}${dithiMeaning ? `<span class="dithi-meaning">${escapeHtml(dithiMeaning)}</span>` : ""}</div>`
      : "";

    const astroChipsHtml = (d.astrology_days_matched || []).length > 0
      ? `<div class="cell-astro-list" aria-label="ฤกษ์วันภาษาพม่า">${(d.astrology_days_matched || []).map((a) => {
          const lv = a.level_th || a.polarity || "ปานกลาง";
          const tip = [a.reading_th, a.meaning_th, lv].filter(Boolean).join(" — ");
          return `<span class="astro-my-chip myanmar-text" data-astro-level="${escapeAttr(lv)}" title="${escapeAttr(tip)}">${escapeHtml(a.term_my)}</span>`;
        }).join("")}</div>`
      : "";

    cells.push(`
      <button
        type="button"
        class="${classes.join(" ")}"
        data-iso="${iso}"
        data-level="${d.day_summary}"
        aria-label="${escapeAttr(d.buddhist_era_date_th + ' ระดับ ' + d.day_summary + ' ' + lunarShort + (dithiAusp ? ' เกณฑ์ดิถี' + dithiAusp : ''))}"
      >
        <div class="day-cell-top">
          <span class="day-num-wrap">
            <span class="day-num">${dayNum}</span>
          </span>
          <span class="level-dot" data-level="${d.day_summary}" title="${escapeAttr(d.day_summary)}"></span>
        </div>
        <div class="day-cell-mid">
          <span class="lunar-short">${escapeHtml(lunarShort)}</span>
          ${dithiHtml}
          ${leapTag}
          ${astroChipsHtml}
        </div>
        <div class="day-cell-bottom">
          ${bottomBadges.join("")}
        </div>
      </button>
    `);
  }

  // Trailing blanks to keep row complete
  const rem = (firstDow + totalInMonth) % 7;
  if (rem !== 0) {
    for (let i = 0; i < 7 - rem; i++) {
      cells.push(`<div class="day-cell day-empty" aria-hidden="true"></div>`);
    }
  }

  el.calendarGrid.innerHTML = cells.join("");
  el.calendarGrid.querySelectorAll(".day-cell[data-iso]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawerByIso(btn.dataset.iso));
  });

  renderMonthSummary(monthDays);
  renderSearchResults(yearData);
}

function renderMonthSummary(monthDays) {
  if (!el.monthSummarySection) return;
  if (monthDays.length === 0) {
    el.monthSummarySection.hidden = true;
    return;
  }

  const monthName = THAI_MONTHS[state.month - 1];
  const bestDays = monthDays.filter((d) => d.day_summary === "ดีมาก").map((d) => Number(d.date_iso.slice(8, 10)));
  const goodDays = monthDays.filter((d) => d.day_summary === "ดี").map((d) => Number(d.date_iso.slice(8, 10)));
  const midDays = monthDays.filter((d) => d.day_summary === "ปานกลาง").map((d) => Number(d.date_iso.slice(8, 10)));
  const mixDays = monthDays.filter((d) => d.day_summary === "มีทั้งดีและเสียปนกัน").map((d) => Number(d.date_iso.slice(8, 10)));
  const badDays = monthDays.filter((d) => ["เสีย", "เสียมาก", "เสียมากที่สุด"].includes(d.day_summary)).map((d) => Number(d.date_iso.slice(8, 10)));

  const fmtNums = (arr) => (arr.length > 0 ? arr.join(", ") : "-");
  const midText = mixDays.length > 0
    ? `ฤกษ์ปานกลางวันที่ ${fmtNums(midDays)}, ${monthName} (มีทั้งดีและเสียปนกันวันที่ ${mixDays.join(", ")})`
    : `ฤกษ์ปานกลางวันที่ ${fmtNums(midDays)}, ${monthName}`;

  const isPartialDec2569 = state.yearBe === 2569 && state.month === 12;
  if (el.monthSummaryPartialNote) {
    if (isPartialDec2569) {
      el.monthSummaryPartialNote.textContent = "หมายเหตุ: เดือนธันวาคม พ.ศ. 2569 มีข้อมูลเฉพาะช่วงท้ายเดือน (17–31 ธ.ค. 2569)";
      el.monthSummaryPartialNote.hidden = false;
    } else {
      el.monthSummaryPartialNote.hidden = true;
    }
  }

  el.monthSummaryTitle.textContent = `สรุปฤกษ์${monthName} พ.ศ. ${state.yearBe} (ค.ศ. ${state.yearBe - 543})`;
  el.monthSummaryLines.innerHTML = `
    <p class="jan-summary-line best">ฤกษ์ดีมากวันที่ ${escapeHtml(fmtNums(bestDays))}, ${escapeHtml(monthName)}</p>
    <p class="jan-summary-line good">ฤกษ์ดีวันที่ ${escapeHtml(fmtNums(goodDays))}, ${escapeHtml(monthName)}</p>
    <p class="jan-summary-line mid">${escapeHtml(midText)}</p>
    <p class="jan-summary-line bad">ฤกษ์เสียวันที่ ${escapeHtml(fmtNums(badDays))}, ${escapeHtml(monthName)}</p>
  `;
  el.monthSummarySection.hidden = false;
}

function updateSidebarCounts(days, statsTitle) {
  const levelCounts = {};
  for (const l of LEVEL_ORDER) levelCounts[l.key] = 0;
  const spCounts = { wanphra: 0, wankon: 0, full: 0, new: 0, naga: 0, era: 0 };

  for (const d of days) {
    levelCounts[d.day_summary] = (levelCounts[d.day_summary] || 0) + 1;
    for (const k of Object.keys(spCounts)) {
      if (d._flags[k]) spCounts[k]++;
    }
  }

  for (const l of LEVEL_ORDER) {
    const node = el.levelFilters.querySelector(`[data-count-level="${l.key}"]`);
    if (node) node.textContent = String(levelCounts[l.key] || 0);
  }
  for (const f of SPECIAL_FILTERS) {
    const node = el.specialFilters.querySelector(`[data-count-special="${f.key}"]`);
    if (node) node.textContent = String(spCounts[f.key] || 0);
  }

  el.statsTitle.textContent = statsTitle;
  const goodTotal = (levelCounts["ดีมาก"] || 0) + (levelCounts["ดี"] || 0);
  const badTotal = (levelCounts["เสีย"] || 0) + (levelCounts["เสียมาก"] || 0) + (levelCounts["เสียมากที่สุด"] || 0);
  el.statsSummary.innerHTML = `
    <div class="stat-box"><span>ดีมาก+ดี</span><strong style="color:var(--c-best)">${goodTotal}</strong></div>
    <div class="stat-box"><span>ปนกัน</span><strong style="color:#a16207">${levelCounts["มีทั้งดีและเสียปนกัน"] || 0}</strong></div>
    <div class="stat-box"><span>เสียรวม</span><strong style="color:var(--c-very-bad)">${badTotal}</strong></div>
    <div class="stat-box"><span>วันพระ</span><strong style="color:var(--sym-wanphra-fg)">${spCounts.wanphra}</strong></div>
  `;
}

function renderSearchResults(yearData) {
  const filtering = hasActiveFilter();
  if (!filtering) {
    el.searchResultsSection.hidden = true;
    return;
  }

  let pool = [];
  if (state.searchAllYears && state.allLoaded) {
    for (const y of CONFIG.years) {
      const entry = state.cache.get(y.be);
      if (entry) pool.push(...entry.days);
    }
  } else {
    pool = yearData.days;
  }

  const matches = pool.filter(matchesFilters);
  el.searchResultsSection.hidden = false;
  const scopeLabel = state.searchAllYears && state.allLoaded ? "ทั้ง 7 ปี" : `ปี พ.ศ. ${state.yearBe}`;
  const queryLabel = state.searchQuery ? `สำหรับ “${state.searchQuery}” ` : "";
  el.searchResultsTitle.textContent = `ผลการกรอง/ค้นหา ${queryLabel}ใน${scopeLabel}: พบ ${matches.length} วัน`;

  if (matches.length === 0) {
    el.searchResultsList.innerHTML = `<p class="empty-note">ไม่พบวันที่ตรงกับเงื่อนไข — ลองล้างคำค้นหาหรือขยายช่วงเป็น 7 ปี</p>`;
    return;
  }

  const showSlice = matches.slice(0, 60);
  el.searchResultsList.innerHTML = showSlice.map((d) => {
    const firstAstro = (d.astrology_days_matched || []).map((a) => a.reading_th).slice(0, 2).join(", ");
    return `
      <button type="button" class="result-item" data-iso="${d.date_iso}">
        <div class="result-item-top">
          <span class="result-item-date">${escapeHtml(formatShortThaiDate(d.date_iso))} (${escapeHtml(d.weekday_th.replace("วัน", ""))})</span>
          <span class="level-dot" data-level="${d.day_summary}" title="${escapeAttr(d.day_summary)}"></span>
        </div>
        <div class="result-item-sub">${escapeHtml(d.myanmar_calendar?.lunar_day_th || "")} · ${escapeHtml(d.naga_head?.direction_th || "")}</div>
        ${firstAstro ? `<div class="result-item-sub">${escapeHtml(firstAstro)}</div>` : ""}
      </button>
    `;
  }).join("") + (matches.length > 60 ? `<p class="empty-note">แสดง 60 รายการแรก จากทั้งหมด ${matches.length} วัน</p>` : "");

  el.searchResultsList.querySelectorAll(".result-item[data-iso]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawerByIso(btn.dataset.iso));
  });
}

/* ---------- Annual Auspicious Index View ---------- */
function renderAnnualIndex(yearData) {
  const meta = getYearMeta(state.yearBe);
  const days = yearData.days;
  el.indexYearTitle.textContent = `ดัชนีวันมงคลรายปี พ.ศ. ${state.yearBe} (ค.ศ. ${state.yearBe - 543})`;
  el.indexYearMeta.textContent = `รวมเฉพาะวันดีมาก และวันดี (ไม่นำวันปนกันมารวมเป็นวันดี)${meta?.note ? " · " + meta.note : ""}`;

  // Update sidebar counts for full year
  updateSidebarCounts(days, `สรุปทั้งปี พ.ศ. ${state.yearBe}`);

  // KPI counts
  const cntBest = days.filter((d) => d.day_summary === "ดีมาก").length;
  const cntGood = days.filter((d) => d.day_summary === "ดี").length;
  const cntMixed = days.filter((d) => d.day_summary === "มีทั้งดีและเสียปนกัน").length;
  const cntBad = days.filter((d) => ["เสีย", "เสียมาก", "เสียมากที่สุด"].includes(d.day_summary)).length;

  el.indexKpiRow.innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label"><span class="level-dot" data-level="ดีมาก"></span> ดีมาก</div>
      <div class="kpi-value" style="color:var(--c-best)">${cntBest}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label"><span class="level-dot" data-level="ดี"></span> ดี</div>
      <div class="kpi-value" style="color:var(--c-good)">${cntGood}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">รวมวันมงคล (ดีมาก+ดี)</div>
      <div class="kpi-value">${cntBest + cntGood}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label"><span class="level-dot" data-level="มีทั้งดีและเสียปนกัน"></span> วันปนกัน (แยกไว้)</div>
      <div class="kpi-value" style="color:#a16207">${cntMixed}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label"><span class="level-dot" data-level="เสียมาก"></span> วันเสียรวม</div>
      <div class="kpi-value" style="color:var(--c-very-bad)">${cntBad}</div>
    </div>
  `;

  // Filter auspicious list
  const filtered = days.filter((d) => {
    if (state.indexLevel === "both") {
      if (d.day_summary !== "ดีมาก" && d.day_summary !== "ดี") return false;
    } else if (d.day_summary !== state.indexLevel) {
      return false;
    }
    if (state.indexWanphraOnly && !d._flags.wanphra) return false;
    if (state.indexWeekendOnly) {
      const dow = new Date(`${d.date_iso}T00:00:00`).getDay();
      if (dow !== 0 && dow !== 6) return false;
    }
    if (state.searchQuery && !d._searchText.includes(state.searchQuery.toLowerCase())) return false;
    return true;
  });

  if (filtered.length === 0) {
    el.indexMonthsContainer.innerHTML = `<div class="index-month-card"><p class="empty-note">ไม่พบวันมงคลที่ตรงกับเงื่อนไขในปีนี้</p></div>`;
    return;
  }

  // Group by month
  const byMonth = new Map();
  for (const d of filtered) {
    const m = Number(d.date_iso.slice(5, 7));
    if (!byMonth.has(m)) byMonth.set(m, []);
    byMonth.get(m).push(d);
  }

  const sections = [];
  for (const [m, list] of [...byMonth.entries()].sort((a, b) => a[0] - b[0])) {
    const cards = list.map((d) => {
      const astroBrief = (d.astrology_days_matched || [])
        .map((a) => `${a.reading_th.split("/")[0].trim()}`)
        .slice(0, 2)
        .join(" · ");
      const flags = [];
      if (d._flags.wanphra) flags.push(`<span class="sym-badge sym-wanphra">พระ</span>`);
      if (d._flags.full) flags.push(`<span class="sym-badge sym-full">●</span>`);
      if (d._flags.new) flags.push(`<span class="sym-badge sym-new">●</span>`);
      if (d._flags.era) flags.push(`<span class="sym-badge sym-era">จ.ศ.</span>`);

      return `
        <button type="button" class="index-day-card" data-iso="${d.date_iso}" data-level="${d.day_summary}">
          <div class="result-item-top">
            <span class="result-item-date">${Number(d.date_iso.slice(8, 10))} ${THAI_MONTHS_SHORT[m - 1]} (${escapeHtml(d.weekday_th.replace("วัน", ""))})</span>
            <span style="display:inline-flex;align-items:center;gap:4px;">
              ${flags.join("")}
              <span class="level-dot" data-level="${d.day_summary}" title="${escapeAttr(d.day_summary)}"></span>
            </span>
          </div>
          <div class="result-item-sub">${escapeHtml(d.myanmar_calendar?.lunar_day_th || "")} · มหาภูต: ${escapeHtml(d.mahabote?.name_th || "-")}</div>
          <div class="result-item-sub">${escapeHtml(astroBrief || "-")} · ${escapeHtml(d.naga_head?.direction_th || "")}</div>
        </button>
      `;
    }).join("");

    sections.push(`
      <article class="index-month-card">
        <div class="index-month-head">
          <h3>${THAI_MONTHS[m - 1]} พ.ศ. ${state.yearBe}</h3>
          <span class="filter-count">${list.length} วัน</span>
        </div>
        <div class="index-day-grid">${cards}</div>
      </article>
    `);
  }

  el.indexMonthsContainer.innerHTML = sections.join("");
  el.indexMonthsContainer.querySelectorAll(".index-day-card[data-iso]").forEach((btn) => {
    btn.addEventListener("click", () => openDrawerByIso(btn.dataset.iso));
  });
}

/* ---------- Day Detail Drawer ---------- */
async function openDrawerByIso(iso) {
  const yearBe = Number(iso.slice(0, 4)) + 543;
  const yearData = await loadYear(yearBe);
  const d = yearData.byDate.get(iso);
  if (!d) return;

  state.drawerDateIso = iso;
  el.drawerIso.textContent = iso;
  el.drawerBackdrop.hidden = false;
  el.detailDrawer.hidden = false;
  document.body.style.overflow = "hidden";

  el.drawerPrevDay.disabled = iso <= CONFIG.dateMin;
  el.drawerNextDay.disabled = iso >= CONFIG.dateMax;

  const mc = d.myanmar_calendar || {};
  const levelInfo = LEVEL_ORDER.find((l) => l.key === d.day_summary) || { advice: "" };
  const astroList = d.astrology_days_matched || [];
  const specialList = d.special_days || [];
  const eventsList = d.events || [];
  const mb = d.mahabote || {};
  const nk = d.nakhat || {};
  const nh = d.naga_head || {};
  const arrow = NAGA_ARROWS[nh.direction_th] || "•";

  const eraBanner = d._isEraChange
    ? `<div class="era-banner">🎉 วันเปลี่ยนจุลศักราชใหม่${d._prevMyanmarYear ? ` (จ.ศ. ${d._prevMyanmarYear} → ${mc.myanmar_year})` : ` (เข้าสู่ จ.ศ. ${mc.myanmar_year})`}</div>`
    : "";

  const leapWasoNote = d._isLeapWaso
    ? ` <span class="leap-mini-tag">เดือนอธิกมาสพม่า (ပဝါဆို)</span>`
    : "";

  el.drawerBody.innerHTML = `
    <h2 class="drawer-date-title" id="drawerDateTitle">${escapeHtml(d.buddhist_era_date_th)}</h2>
    <p class="drawer-date-sub">${escapeHtml(d.gregorian_date_th)} · วันพม่า: <span class="myanmar-text">${escapeHtml(d.weekday_my || "")}</span></p>

    ${eraBanner}

    <div class="advice-card" data-level="${d.day_summary}">
      <div class="advice-head">
        <span class="level-dot lg" data-level="${d.day_summary}"></span>
        <span>${escapeHtml(d.day_summary)}</span>
      </div>
      <p class="advice-text">${escapeHtml(levelInfo.advice)}</p>
    </div>

    <section class="detail-section">
      <h3 class="detail-section-title">ปฏิทินจันทรคติพม่า–ไทย</h3>
      <div class="kv-grid">
        <div class="kv-key">จุลศักราช</div>
        <div class="kv-val">จ.ศ. ${escapeHtml(String(mc.myanmar_year || "-"))} <span class="myanmar-text muted-text">(${escapeHtml(mc.myanmar_year_raw || "")})</span></div>
        <div class="kv-key">เดือนพม่า</div>
        <div class="kv-val">${escapeHtml(mc.month_reading_th || "-")} <span class="myanmar-text muted-text">(${escapeHtml(mc.month_my || "")})</span>${leapWasoNote}</div>
        <div class="kv-key">เทียบเดือนไทย</div>
        <div class="kv-val">${escapeHtml(mc.thai_lunar_month || "-")}</div>
        <div class="kv-key">ดิถี / ข้าง</div>
        <div class="kv-val"><strong>${escapeHtml(mc.lunar_day_th || "-")}</strong> · ${escapeHtml(mc.phase_th || "")}</div>
        <div class="kv-key">เกณฑ์ดิถี</div>
        <div class="kv-val drawer-dithi-val">${mc.lunar_day_auspiciousness ? `<span class="dithi-pill ${mc.lunar_day_auspiciousness === "ดี" ? "good" : (mc.lunar_day_auspiciousness === "ไม่ดี" ? "bad" : "neutral")}">${escapeHtml(mc.lunar_day_auspiciousness)}</span>` : "-"} <span>${escapeHtml(mc.lunar_day_meaning_th || "-")}</span> ${mc.lunar_day_meaning_my ? `<span class="myanmar-text muted-text">(${escapeHtml(mc.lunar_day_meaning_my)})</span>` : ""}</div>
      </div>
    </section>

    <section class="detail-section">
      <h3 class="detail-section-title">
        <span>ฤกษ์วันทั้งหมด (astrology_days_matched)</span>
        <span class="filter-count">${astroList.length} รายการ</span>
      </h3>
      ${astroList.length === 0
        ? `<p class="empty-note">ไม่มีฤกษ์พิเศษที่ตรงกับวันนี้</p>`
        : `<div class="astro-list">
            ${astroList.map((a) => `
              <div class="astro-item">
                <div class="astro-item-head">
                  <span class="astro-term">${escapeHtml(a.reading_th || a.term_my)}</span>
                  <span class="level-pill ${polarityClass(a.polarity || a.level_th)}">${escapeHtml(a.level_th || a.polarity || "-")}</span>
                </div>
                <div class="astro-reading myanmar-text">${escapeHtml(a.term_my || "")}</div>
                <div class="astro-meaning">${escapeHtml(a.meaning_th || "")}</div>
              </div>
            `).join("")}
          </div>`
      }
    </section>

    <section class="detail-section">
      <h3 class="detail-section-title">มหาภูต (mahabote)</h3>
      <div class="astro-item">
        <div class="astro-item-head">
          <span class="astro-term">${escapeHtml(mb.name_th || "-")} <span class="astro-reading">(${escapeHtml(mb.reading_th || "")})</span></span>
          <span class="level-pill ${polarityClass(mb.polarity)}">${escapeHtml(mb.polarity || "-")}</span>
        </div>
        <div class="astro-reading myanmar-text">${escapeHtml(mb.term_my || "")}</div>
        <div class="astro-meaning">${escapeHtml(mb.meaning_th || "-")}</div>
      </div>
    </section>

    <section class="detail-section">
      <h3 class="detail-section-title">นักษัตร (nakhat)</h3>
      <div class="astro-item">
        <div class="astro-term">${escapeHtml(nk.meaning_th || "-")}</div>
        <div class="astro-reading">${escapeHtml(nk.reading_th || "")} · <span class="myanmar-text">${escapeHtml(nk.term_my || "")}</span></div>
      </div>
    </section>

    <section class="detail-section">
      <h3 class="detail-section-title">ทิศหัวนาค (naga_head)</h3>
      <div class="naga-box">
        <div class="naga-arrow" aria-hidden="true">${arrow}</div>
        <div>
          <div class="astro-term">${escapeHtml(nh.direction_th || "-")}</div>
          <div class="astro-reading">${escapeHtml(nh.direction_reading_th || "")} · <span class="myanmar-text">${escapeHtml(nh.full_raw_my || "")}</span></div>
        </div>
      </div>
    </section>

    ${specialList.length > 0 ? `
      <section class="detail-section">
        <h3 class="detail-section-title">วันสำคัญทางศาสนา / พิเศษ</h3>
        <ul class="event-list">
          ${specialList.map((s) => `<li><strong>${escapeHtml(s.meaning_th)}</strong> <span class="muted-text">(${escapeHtml(s.reading_th || "")} · <span class="myanmar-text">${escapeHtml(s.term_my || "")}</span>)</span></li>`).join("")}
        </ul>
      </section>
    ` : ""}

    <section class="detail-section">
      <h3 class="detail-section-title">เทศกาล / เหตุการณ์ (events)</h3>
      ${eventsList.length === 0
        ? `<p class="empty-note">ไม่มีเทศกาลบันทึกในวันนี้</p>`
        : `<ul class="event-list">${eventsList.map((ev) => `<li class="myanmar-text">${escapeHtml(ev)}</li>`).join("")}</ul>`
      }
    </section>

    <section class="detail-section">
      <h3 class="detail-section-title">บันทึกสรุประดับวัน (day_summary_note)</h3>
      <div class="note-box myanmar-text">${escapeHtml(d.day_summary_note || "-")}</div>
    </section>
  `;
}

function closeDrawer() {
  el.detailDrawer.hidden = true;
  el.drawerBackdrop.hidden = true;
  document.body.style.overflow = "";
  state.drawerDateIso = null;
}

function stepDrawerDay(delta) {
  if (!state.drawerDateIso) return;
  const dt = new Date(`${state.drawerDateIso}T12:00:00`);
  dt.setDate(dt.getDate() + delta);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  const nextIso = `${y}-${m}-${d}`;
  if (nextIso < CONFIG.dateMin || nextIso > CONFIG.dateMax) return;
  openDrawerByIso(nextIso);
}

/* ---------- Utilities ---------- */
function polarityClass(text) {
  const s = String(text || "");
  if (s.includes("ดี") && s.includes("เสีย")) return "mix";
  if (s.includes("ดี")) return "pos";
  if (s.includes("เสีย")) return "neg";
  return "mid";
}

function formatShortThaiDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${THAI_MONTHS_SHORT[m - 1]} ${y + 543}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(str) {
  return escapeHtml(str);
}
