/* =========================================
   LUNAARCHIVE PACK GUIDE — REDESIGNED UI
   Data source remains: js/packGuideData.js
   ========================================= */

let currentMode = "f2p";
let currentCategory = "all";

const tierOrder = {
    "OP": 4.5,
    "S": 4,
    "A": 3,
    "B": 2,
    "C": 1,
    "D": 0
};

const tierDescriptions = {
    "OP": "Top priority",
    "S": "Excellent value",
    "A": "Very good value",
    "B": "Situational / lower priority",
    "C": "Low priority",
    "D": "not worth it"
};

const tierIcons = {
    "OP": "",
    "S": "",
    "A": "",
    "B": "",
    "C": "",
    "D": ""
};

const tierList = document.getElementById("pack-tier-list");
const results = document.getElementById("calculator-results");
const budgetInput = document.getElementById("budget-input");
const budgetRange = document.getElementById("budget-range");

function getTier(pack) {
    return currentMode === "p2w" ? pack.p2wTier : pack.f2pTier;
}

function categoryLabel(category) {
    return PACK_CATEGORY_LABELS[category] || category;
}

function renderTierList() {
    const packs = PACK_GUIDE_DATA.filter(pack =>
        currentCategory === "all" || pack.category === currentCategory
    );

    const tiers = ["OP", "S", "A", "B","C","D"];

    tierList.innerHTML = `
        <div class="tier-list-pack">
            ${tiers.map(tier => {
                const tierPacks = packs.filter(pack => getTier(pack) === tier);
                if (!tierPacks.length) return "";

                return `
                    <div class="pack-tier-block">
                        <div class="pack-tier-heading">
                            <span class="pack-tier-letter">${tierIcons[tier]} ${tier}</span>
                            <div>
                                <h3>${tierDescriptions[tier]}</h3>
                                <p>${tierPacks.length} pack${tierPacks.length === 1 ? "" : "s"} in this view</p>
                            </div>
                        </div>

                        <div class="pack-grid">
                            ${tierPacks.map(renderPackCard).join("")}
                        </div>
                    </div>
                `;
            }).join("")}
        </div>
    `;

    if (!tierList.innerHTML.trim()) {
        tierList.innerHTML = `
            <div class="result-empty">
                No packs match the selected filters.
            </div>
        `;
    }
}

function renderPackCard(pack) {
    const tier = getTier(pack);
    const limit = pack.purchaseLimit === 1
        ? "1× purchase"
        : `${pack.purchaseLimit}× / month`;

    return `
        <article class="pack-card" onclick="openPackDetails('${pack.id}')">
            <span class="pack-tier-pill">${tier}</span>

            <div class="pack-meta">
                <span class="pack-tag">${categoryLabel(pack.category)}</span>
                <span class="pack-tag">${limit}</span>
            </div>

            <h4>${pack.name}</h4>

            <div class="pack-price">
    ${adcIconHTML()}
    ${pack.priceADC.toLocaleString()} ADC
</div>
            <div class="pack-meta">
                ${getResourceTags(pack).map(tag =>
                    `<span class="pack-tag">${tag}</span>`
                ).join("")}
            </div>
        </article>
    `;
}

/* 
 * In-game icon support:
 * Put the actual SMS resource icons in:
 * images/pack-guide/
 *
 * Example filenames:
 * ruby.png, diamond.png, stamina.png, silver-key.png,
 * golden-key.png, amber-key.png, rare-soul.png,
 * golden-powder.png, weapon-box.png, five-star-ticket.png,
 * pickup-gauge.png, token-of-the-sun.png, elgards-treasure.png
 *
 * A missing icon file is simply not shown.
 */
const RESOURCE_ICONS = {
    "Ruby": "images/pack-guide/ruby.png",
    "Diamonds": "images/pack-guide/diamond.png",
    "Stamina": "images/pack-guide/stamina.png",
    "Silver Key": "images/pack-guide/silver-key.png",
    "Golden Key": "images/pack-guide/golden-key.png",
    "Amber Key": "images/pack-guide/amber-key.png",
    "Rare Soul": "images/pack-guide/rare-soul.png",
    "Golden Powder": "images/pack-guide/golden-powder.png",
    "Weapon Box": "images/pack-guide/weapon-box.png",
    "5 Star Ticket": "images/pack-guide/five-star-ticket.png",
    "5 Star Tickets": "images/pack-guide/five-star-ticket.png",
    "Pickup Gauge": "images/pack-guide/pickup-gauge.png",
    "Token of the Sun": "images/pack-guide/token-of-the-sun.png",
    "Elgard's Treasure Chest": "images/pack-guide/elgards-treasure.png"
};

function adcIconHTML() {
    return `
        <img
            class="adc-icon"
            src="images/pack-guide/adc.png"
            alt=""
            aria-hidden="true"
        >
    `;
}
function findResourceKey(text) {
    const clean = String(text)
        .replace(/^[+]/, "")
        .replace(/^\d[\d,]*x?\s*/i, "")
        .replace(/^\d[\d,]*\s+/i, "")
        .trim();

    for (const key of Object.keys(RESOURCE_ICONS)) {
        if (clean.startsWith(key)) return key;
    }

    for (const key of Object.keys(RESOURCE_ICONS)) {
        if (String(text).includes(key)) return key;
    }

    return null;
}

function resourceIconHTML(resourceText) {
    const key = findResourceKey(resourceText);
    if (!key) return "";

    return `
        <img class="resource-icon"
             src="${RESOURCE_ICONS[key]}"
             alt=""
             aria-hidden="true"
             onerror="this.remove()">
    `;
}

function getResourceTags(pack) {
    const seen = new Set();
    const tags = [];

    (pack.contents || []).forEach(item => {
        const text = item[1] || "";
        const key = findResourceKey(text);

        if (key && !seen.has(key)) {
            seen.add(key);
            tags.push(`
                <span class="resource-chip">
                    ${resourceIconHTML(text)}
                    <span>${key}</span>
                </span>
            `);
        }
    });

    return tags;
}

function renderCalculator() {
    const budget = Math.max(0, Number(budgetInput.value) || 0);

    const affordable = PACK_GUIDE_DATA
        .filter(pack => pack.priceADC <= budget)
        .sort((a, b) => {
            const tierDiff =
                tierOrder[getTier(b)] - tierOrder[getTier(a)];

            if (tierDiff !== 0) return tierDiff;

            return a.priceADC - b.priceADC;
        });

    if (!affordable.length) {
        results.innerHTML = `
            <div class="result-empty">
                No prototype pack fits within ${budget.toLocaleString()} ADC.
                Try increasing your budget.
            </div>
        `;
        return;
    }

    /*
     * Prototype behavior is intentionally preserved:
     * recommendations follow the supplied OP/S/A/B guide priority.
     * No fake numerical item values are introduced.
     *
     * Once item-level grades are supplied, this can become a true
     * multi-pack budget optimizer.
     */

    const best = affordable[0];
    const remaining = budget - best.priceADC;

    results.innerHTML = `
        <div class="result-card">
            <div class="result-top">
                <div>
                    <div class="eyebrow"><span class="eyebrow-dot"></span> CURRENT RECOMMENDATION</div>
                    <h3>${best.name}</h3>
                    <div class="result-price">
    ${adcIconHTML()}
    ${best.priceADC.toLocaleString()} ADC
</div>

                <span class="pack-tier-pill">${getTier(best)}</span>
            </div>

            <div class="pack-meta" style="margin-top:14px">
                <span class="pack-tag">${categoryLabel(best.category)}</span>
                <span class="pack-tag">
                    ${best.purchaseLimit === 1 ? "1× purchase" : `${best.purchaseLimit}× / month`}
                </span>
                <span class="pack-tag">
                    ${currentMode === "f2p" ? "F2P" : "P2W"}
                </span>
            </div>

            <p class="result-hint">
                Budget remaining: <strong>${remaining.toLocaleString()} ADC</strong><br>
                This prototype follows the guide's current priority ranking.
                Combination optimization will be enabled after item-level value grades are supplied.
            </p>
        </div>
    `;
}

function openPackDetails(id) {
    const pack = PACK_GUIDE_DATA.find(item => item.id === id);
    if (!pack) return;

    const tier = getTier(pack);

    const contents = pack.contents && pack.contents.length
        ? `
            <h3 class="eyebrow">CONTENTS</h3>
            <div class="pack-content-list">
                ${pack.contents.map(item => `
                    <div class="pack-content-item">
                        ${resourceIconHTML(item[1])}
                        <span>${item[1]}</span>
                    </div>
                `).join("")}
            </div>
        `
        : "";

    const chain = pack.chain
        ? `
            <h3 class="eyebrow">PACK CHAIN</h3>
            <div class="pack-chain">
                ${pack.chain.map((step, index) => `
                    <div class="pack-chain-step">
                        <strong>${index + 1}. ${step.name} — ${step.priceADC.toLocaleString()} ADC</strong>
                        <span>${step.contents}</span>
                    </div>
                `).join("")}
            </div>
        `
        : "";

    document.getElementById("pack-modal-body").innerHTML = `
        <h2 class="pack-modal-title">${pack.name}</h2>

        <div class="pack-modal-sub">
            ${adcIconHTML()} ${pack.priceADC.toLocaleString()} ADC • ${categoryLabel(pack.category)}
        </div>

        <div class="pack-meta">
            <span class="pack-tag">F2P: ${pack.f2pTier}</span>
            <span class="pack-tag">P2W: ${pack.p2wTier}</span>
            <span class="pack-tag">Selected: ${tier}</span>
            <span class="pack-tag">
                ${pack.purchaseLimit === 1 ? "One-time purchase" : `${pack.purchaseLimit}× / month`}
            </span>
        </div>

        ${contents}
        ${chain}

        <h3 class="eyebrow">AVAILABILITY</h3>
        <p class="result-hint">${pack.availability || "Not specified."}</p>

        <h3 class="eyebrow">GUIDE NOTES</h3>
        <div class="pack-modal-note">${pack.notes}</div>
    `;

    document.getElementById("pack-modal").style.display = "flex";
}

function closePackModal() {
    document.getElementById("pack-modal").style.display = "none";
}

document.querySelectorAll(".mode-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn").forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        currentMode = button.dataset.mode;
        renderTierList();
        renderCalculator();
    });
});

document.querySelectorAll(".rank-mode").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".rank-mode").forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        currentMode = button.dataset.mode;

        document.querySelectorAll(".mode-btn").forEach(btn => {
            btn.classList.toggle("active", btn.dataset.mode === currentMode);
        });

        renderTierList();
        renderCalculator();
    });
});

document.querySelectorAll(".pack-filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".pack-filter").forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        currentCategory = button.dataset.category;
        renderTierList();
    });
});

budgetInput.addEventListener("input", () => {
    const value = Math.max(0, Number(budgetInput.value) || 0);
    budgetRange.value = Math.min(Number(budgetRange.max), value);
});

budgetRange.addEventListener("input", () => {
    budgetInput.value = budgetRange.value;
});

document.getElementById("calculate-btn").addEventListener("click", renderCalculator);

document.getElementById("pack-modal-close").addEventListener("click", closePackModal);

document.getElementById("pack-modal").addEventListener("click", event => {
    if (event.target.id === "pack-modal") closePackModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closePackModal();
});

renderTierList();
renderCalculator();
