const heroList = document.getElementById("hero-list");

const heroCount = document.getElementById("hero-count");

function displayHeroes(list){

heroCount.textContent = list.length + (list.length === 1 ? " hero" : " heroes");

if(list.length === 0){
    heroList.innerHTML = `<p class="hero-list-empty">No hero matches your search.</p>`;
    return;
}

// Alphabetical order (filter() already returns a copy, so heroes is untouched).
list.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

heroList.innerHTML = list.map(heroCard).join("");

}


// ================= FILTERS =================

const search = document.getElementById("hero-search");
const filterBox = document.getElementById("hero-filters");

// "demon  empire" -> "Demon Empire", so spelling differences in the data
// end up in the same filter.
function normalizeLabel(value){
    return String(value || "").trim().replace(/\s+/g, " ").toLowerCase()
        .replace(/\b\w/g, c => c.toUpperCase());
}

// Values of a "A - B" field ("Olympus - Eastern Empire" -> both).
function splitValues(value){
    return String(value || "").split("-").map(normalizeLabel).filter(Boolean);
}

function uniqueSorted(getValues){
    return [...new Set(heroes.flatMap(getValues))].sort((a, b) => a.localeCompare(b));
}

// Each group: the values shown as buttons, and how to read them on a hero.
// Inside a group a hero matches if it has at least one selected value;
// across groups every group must match.
const FILTER_GROUPS = [
    {
        key: "element",
        label: "Element",
        values: Object.keys(ELEMENT_ICONS),
        get: hero => heroElements(hero.element),
        icon: value => ELEMENT_ICONS[value]
    },
    {
        key: "class",
        label: "Class",
        values: uniqueSorted(hero => splitValues(hero.class)),
        get: hero => splitValues(hero.class),
        icon: value => CLASS_ICONS[value.toLowerCase()]
    },
    {
        key: "rarity",
        label: "Rarity",
        values: ["5", "4", "3", "2", "1"],
        get: hero => hero.rarity ? [String(hero.rarity)] : [],
        text: value => value + "★"
    },
    {
        key: "faction",
        label: "Faction",
        values: uniqueSorted(hero => splitValues(hero.faction)),
        get: hero => splitValues(hero.faction)
    }
];

// Selected values per group (empty set = all).
const selected = Object.fromEntries(FILTER_GROUPS.map(g => [g.key, new Set()]));

function applyFilters(){

    const keyword = search.value.trim().toLowerCase();

    displayHeroes(heroes.filter(hero =>
        hero.name.toLowerCase().includes(keyword) &&
        FILTER_GROUPS.every(group => {
            const values = selected[group.key];
            return values.size === 0 || group.get(hero).some(v => values.has(v));
        })
    ));

}

function capitalize(value){
    return value[0].toUpperCase() + value.slice(1);
}

filterBox.innerHTML = FILTER_GROUPS.map(group => `
    <div class="filter-group" data-group="${group.key}" role="group" aria-label="Filter by ${group.label.toLowerCase()}">
        <span class="filter-label">${group.label}</span>
        <div class="filter-options">
            <button type="button" class="filter-btn active" data-value="all" aria-pressed="true">All</button>
            ${group.values.map(value => `
                <button type="button" class="filter-btn" data-value="${value}" aria-pressed="false">
                    ${group.icon && group.icon(value) ? `<img class="filter-icon" src="${group.icon(value)}" alt="">` : ""}
                    ${group.text ? group.text(value) : capitalize(value)}
                </button>
            `).join("")}
        </div>
    </div>
`).join("");

filterBox.addEventListener("click", function(event){

    const button = event.target.closest(".filter-btn");
    if(!button) return;

    const groupEl = button.closest(".filter-group");
    const group = FILTER_GROUPS.find(g => g.key === groupEl.dataset.group);
    const values = selected[group.key];
    const value = button.dataset.value;

    // "All" clears the group, the other buttons toggle on/off.
    if(value === "all") values.clear();
    else if(values.has(value)) values.delete(value);
    else values.add(value);

    // Every value selected is the same as "All".
    if(values.size === group.values.length) values.clear();

    groupEl.querySelectorAll(".filter-btn").forEach(b => {
        const on = b.dataset.value === "all" ? values.size === 0 : values.has(b.dataset.value);
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on);
    });

    applyFilters();

});

search.addEventListener("input", applyFilters);


// ================= KEEP PLACE IN THE LIST =================
// Opening a hero saves the search, filters and scroll position; coming back
// (the "All heroes" link on the hero page, or the browser back button)
// puts the list back exactly where it was.

const STATE_KEY = "heroesListState";
const RESTORE_KEY = "heroesListRestore";

function storage(action){
    try { return action(sessionStorage); } catch (e) { return null; }
}

heroList.addEventListener("click", function(event){

    if(!event.target.closest(".hero-card")) return;

    storage(s => s.setItem(STATE_KEY, JSON.stringify({
        q: search.value,
        selected: Object.fromEntries(FILTER_GROUPS.map(g => [g.key, [...selected[g.key]]])),
        scrollY: window.scrollY
    })));

});

function refreshFilterButtons(){
    filterBox.querySelectorAll(".filter-group").forEach(groupEl => {
        const values = selected[groupEl.dataset.group];
        groupEl.querySelectorAll(".filter-btn").forEach(b => {
            const on = b.dataset.value === "all" ? values.size === 0 : values.has(b.dataset.value);
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", on);
        });
    });
}

const navigation = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
const cameBack = storage(s => s.getItem(RESTORE_KEY)) === "1" ||
    (navigation && navigation.type === "back_forward");
storage(s => s.removeItem(RESTORE_KEY));

let savedState = null;
if(cameBack){
    try { savedState = JSON.parse(storage(s => s.getItem(STATE_KEY))); } catch (e) {}
}

if(savedState){

    if("scrollRestoration" in history) history.scrollRestoration = "manual";

    search.value = savedState.q || "";
    FILTER_GROUPS.forEach(g => {
        selected[g.key] = new Set((savedState.selected && savedState.selected[g.key]) || []);
    });
    refreshFilterButtons();
    applyFilters();
    // "instant" overrides the site-wide scroll-behavior: smooth.
    window.scrollTo({ top: savedState.scrollY || 0, behavior: "instant" });

} else {

    // Search coming from the home page (heroes.html?q=...).
    search.value = new URLSearchParams(location.search).get("q") || "";
    // 5 stars by default (not with a search from the home page, which
    // should find every hero).
    if(!search.value){
        selected.rarity = new Set(["5"]);
        refreshFilterButtons();
    }
    applyFilters();

}
