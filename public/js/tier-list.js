/* =========================================
   TIER LIST
   Same look as the Heroes page: toolbar (search + filters) and the same
   hero cards, one row per tier with the tier letter on the left.
   Heroes keep their database order inside a tier.
========================================= */

const TIERS = [
    { name: "SS", title: "Meta", description: "The strongest characters in the current meta." },
    { name: "S", title: "Excellent", description: "Extremely strong and useful across many contents." },
    { name: "A", title: "Very good", description: "Strong characters with plenty of useful applications." },
    { name: "B", title: "Good", description: "Solid choices that perform well in the right teams." },
    { name: "C", title: "Average", description: "Usable characters, but stronger alternatives exist." },
    { name: "D", title: "Weak", description: "Limited usefulness in the current meta." },
    { name: "F", title: "Outdated", description: "Generally not recommended unless you have no better options." }
];

const tierList = document.getElementById("tier-list");
const tierCount = document.getElementById("tier-count");
const tierSearch = document.getElementById("tier-search");
const tierFilters = document.getElementById("tier-filters");

const ranked = heroes.filter(hero => TIERS.some(t => t.name === hero.tier));


// ================= FILTERS (same as the Heroes page) =================

const FILTERS = [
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
        values: Object.keys(CLASS_ICONS),
        get: hero => String(hero.class || "").split("-").map(v => v.trim().toLowerCase()),
        icon: value => CLASS_ICONS[value]
    }
];

const selected = Object.fromEntries(FILTERS.map(f => [f.key, new Set()]));

const capitalize = value => value[0].toUpperCase() + value.slice(1);

tierFilters.innerHTML = FILTERS.map(group => `
    <div class="filter-group" data-group="${group.key}" role="group" aria-label="Filter by ${group.label.toLowerCase()}">
        <span class="filter-label">${group.label}</span>
        <div class="filter-options">
            <button type="button" class="filter-btn active" data-value="all" aria-pressed="true">All</button>
            ${group.values.map(value => `
                <button type="button" class="filter-btn" data-value="${value}" aria-pressed="false">
                    <img class="filter-icon" src="${group.icon(value)}" alt="">
                    ${capitalize(value)}
                </button>
            `).join("")}
        </div>
    </div>
`).join("");

tierFilters.addEventListener("click", event => {

    const button = event.target.closest(".filter-btn");
    if (!button) return;

    const groupEl = button.closest(".filter-group");
    const group = FILTERS.find(f => f.key === groupEl.dataset.group);
    const values = selected[group.key];
    const value = button.dataset.value;

    // "All" clears the group, the other buttons toggle on/off.
    if (value === "all") values.clear();
    else if (values.has(value)) values.delete(value);
    else values.add(value);
    if (values.size === group.values.length) values.clear();

    groupEl.querySelectorAll(".filter-btn").forEach(b => {
        const on = b.dataset.value === "all" ? values.size === 0 : values.has(b.dataset.value);
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on);
    });

    displayTierList();

});

tierSearch.addEventListener("input", displayTierList);


// ================= DISPLAY =================

function matches(hero, keyword) {
    return hero.name.toLowerCase().includes(keyword) &&
        FILTERS.every(f => selected[f.key].size === 0 || f.get(hero).some(v => selected[f.key].has(v)));
}

function displayTierList() {

    const keyword = tierSearch.value.trim().toLowerCase();
    const filtering = keyword !== "" || FILTERS.some(f => selected[f.key].size > 0);
    const shown = ranked.filter(hero => matches(hero, keyword));

    tierCount.textContent = shown.length + (shown.length === 1 ? " hero" : " heroes");

    // While filtering, tiers without any match are hidden.
    const rows = TIERS.map(tier => {

        const list = shown.filter(hero => hero.tier === tier.name);
        if (filtering && list.length === 0) return "";

        return `
            <section class="tier-line tier-${tier.name.toLowerCase()}" aria-label="Tier ${tier.name}">
                <div class="tier-label" title="${tier.description}">
                    <span class="tier-letter">${tier.name}</span>
                    <span class="tier-name">${tier.title}</span>
                    <span class="tier-num">${list.length}</span>
                </div>
                <div class="tier-cards">
                    ${list.length
                        ? list.map(heroCard).join("")
                        : `<p class="tier-empty">No hero in this tier yet.</p>`}
                </div>
            </section>
        `;

    }).join("");

    tierList.innerHTML = rows || `<p class="hero-list-empty">No hero matches your search.</p>`;

}

displayTierList();
