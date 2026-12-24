// ================= HERO PAGE =================

const params = new URLSearchParams(window.location.search);
const heroId = Number(params.get("id"));

const hero = heroes.find(h => h.id === heroId);

// "All heroes" link: tell the list page to restore where we were.
const backLink = document.querySelector(".hero-back");
if (backLink) {
    backLink.addEventListener("click", () => {
        try { sessionStorage.setItem("heroesListRestore", "1"); } catch (e) {}
    });
}


// ================= SAFETY CHECK =================

if (!hero) {

    document.getElementById("hero-name").textContent =
        "Hero Not Found";

    document.getElementById("tab-content").innerHTML = `
        <h2>Hero Not Found</h2>
        <p>We couldn't find this hero in the LunaArchive database.</p>
    `;

} else {

    // ================= HERO HEADER =================

    document.getElementById("hero-name").textContent =
        hero.name;

    // Animated sprite when there is one, otherwise the portrait.
    const sprite = HERO_SPRITES[(hero.key || hero.name).toLowerCase()];

    document.getElementById("hero-image").src =
        sprite || hero.image;

    if (sprite) {
        document.querySelector(".hero-portrait").classList.add("is-sprite");
    }

    // Header background: head + upper body artwork, when there is one.
    const background = HERO_BACKGROUNDS[(hero.key || hero.name).toLowerCase()];

    if (background) {
        const profile = document.querySelector(".hero-profile");
        // Absolute URL: a url() inside a CSS variable is resolved against the
        // stylesheet (css/), not the page.
        profile.style.setProperty("--hero-bg", `url("${new URL(background, location.href).href}")`);
        profile.classList.add("has-bg");

        // Fill the whole header with the artwork's element background.
        const bgElement = HERO_BG_ELEMENTS[(hero.key || hero.name).toLowerCase()];
        if (bgElement) profile.classList.add("bg-" + bgElement);
    }

    document.getElementById("hero-rating").textContent =
        hero.rating || "";

    document.getElementById("hero-image").alt =
        hero.name;

    document.title = hero.name + " | LunaArchive";


    // Element and class: in-game icons only; the name stays as the
    // tooltip / alt text. Text is shown only when there is no icon.

    const icon = (src, name) =>
        `<img class="hero-stat-icon" src="${src}" alt="${name}" title="${name}">`;

    const capitalize = value => value[0].toUpperCase() + value.slice(1);

    const elementIcons = heroElements(hero.element)
        .map(e => icon(ELEMENT_ICONS[e], capitalize(e))).join("");

    document.getElementById("hero-element").innerHTML =
        elementIcons || `<span>${hero.element || "Unknown"}</span>`;

    document.getElementById("hero-role").textContent =
        String(hero.role || "Unknown").replace(/,\s*/g, ", ");


    // ================= NEW HERO INFO =================

    const tierElement =
        document.getElementById("hero-tier");

    const factionElement =
        document.getElementById("hero-faction");

    const classElement =
        document.getElementById("hero-class");


    // Tier

    tierElement.textContent =
        hero.tier || "?";


    // Faction

    factionElement.textContent =
        hero.faction || "Unknown";


    // Class

    const classIcon = CLASS_ICONS[heroClass(hero.class)];

    classElement.innerHTML = classIcon
        ? icon(classIcon, capitalize(heroClass(hero.class)))
        : `<span>${hero.class || "Unknown"}</span>`;


    // ================= TIER COLOR =================

    if (hero.tier) {

        const tier =
            String(hero.tier)
            .toLowerCase()
            .replace("+", "");

        tierElement.className =
            "hero-tier tier-" + tier;

    }


    // ================= TAB CONTENT =================

    const content =
        document.getElementById("tab-content");


    const buttons = [

        document.getElementById("guide-btn"),
        document.getElementById("skills-btn"),
        document.getElementById("scaling-btn"),
        document.getElementById("stats-btn"),
        document.getElementById("teams-btn"),
        document.getElementById("equipment-btn"),
        document.getElementById("skins-btn")

    ];


    // ================= ACTIVE TAB =================

    function setActive(button) {

        buttons.forEach(btn => {

            btn.classList.remove("active");

        });

        button.classList.add("active");

    }


    // ================= GUIDE =================

    document.getElementById("guide-btn").onclick =
        function () {

            setActive(this);

            content.innerHTML = `

                <h2>Guide</h2>

                <div class="guide-text">${String(hero.guide || hero.tip || "Guide coming soon...").trim()}</div>

            `;

        };


    // ================= SKILLS 2.0 =================

document.getElementById("skills-btn").onclick =
    function () {

        setActive(this);

        let html = `

            <h2>Skills</h2>

            <div class="skills-container">

        `;


        /*
         * NEW FORMAT
         *
         * skills: [
         *     {
         *         name: "Skill Name",
         *         type: "Active",
         *         icon: "image.png",
         *         description: "Skill description",
         *         effects: ["Damage +20%", "AoE"]
         *     }
         * ]
         *
         * OLD FORMAT:
         *
         * skills: "Some skill text..."
         *
         * Both are supported.
         */


        if (Array.isArray(hero.skills)) {

            if (hero.skills.length > 0) {

                hero.skills.forEach((skill, index) => {

                    /*
                     * Skill object
                     */

                    if (
                        typeof skill === "object"
                    ) {

                        const icon = skill.icon ||
                                     skill.image;


                        html += `

                            <div class="skill-card">

                                ${
                                    icon

                                    ?

                                    `
                                    <img
                                        class="skill-icon"
                                        src="${icon}"
                                        alt="${skill.name || "Skill"}"
                                    >
                                    `

                                    :

                                    `
                                    `
                                }


                                <div class="skill-info">

                                    <div
                                        class="skill-number"
                                    >
                                        ${String(index + 1).padStart(2,"0")}
                                    </div>


                                    <h3 class="skill-name">

                                        ${skill.name ||
                                          "Unnamed Skill"}

                                    </h3>


                                    ${
                                        skill.type

                                        ?

                                        `
                                        <span
                                            class="skill-type"
                                        >
                                            ${skill.type}
                                        </span>
                                        `

                                        :

                                        ""
                                    }


                      <div class="skill-description">

    <strong>What it does</strong>

    <p>
        ${
            skill.summary ||
            skill.description ||
            skill.desc ||
            "No description available."
        }
    </p>

</div>


${
    skill.note
    ?
    `
    <div class="skill-note">

        <strong>Good to know</strong>

        <p>
            ${skill.note}
        </p>

    </div>
    `
    :
    ""
}


                                    ${
                                        skill.effects &&
                                        skill.effects.length

                                        ?

                                        `
                                        <div
                                            class="skill-effects"
                                        >

                                            ${
                                                skill.effects
                                                    .map(effect => `
                                                        <span
                                                            class="skill-effect"
                                                        >
                                                            ${effect}
                                                        </span>
                                                    `)
                                                    .join("")
                                            }

                                        </div>
                                        `

                                        :

                                        ""
                                    }

                                </div>

                            </div>

                        `;

                    }

                    /*
                     * If an old array entry is just text
                     */

                    else {

                        html += `

                            <div class="skill-card">



                                <div class="skill-info">

                                    <h3 class="skill-name">
                                        Skill ${index + 1}
                                    </h3>


                                    <div
                                        class="skill-description"
                                    >
                                        ${skill}
                                    </div>

                                </div>

                            </div>

                        `;

                    }

                });

            }

        }


        /*
         * OLD STRING FORMAT
         */

        else if (
            typeof hero.skills === "string" &&
            hero.skills.trim() !== ""
        ) {

            html += `

                <div class="skills-intro">

                    This hero's skills and effects:

                </div>


                <div class="skill-card">



                    <div class="skill-info">

                        <h3 class="skill-name">
                            Skill Information
                        </h3>


                        <div
                            class="skill-description skill-text-fallback"
                        >

                            ${hero.skills}

                        </div>

                    </div>

                </div>

            `;

        }


        /*
         * No skill data
         */

        else {

            html += `

                <div class="skill-card">



                    <div class="skill-info">

                        <h3 class="skill-name">
                            Skills Coming Soon
                        </h3>


                        <div class="skill-description">

                            Skill information
                            for this hero is
                            coming soon!

                        </div>

                    </div>

                </div>

            `;

        }


        html += `

            </div>

        `;


        content.innerHTML = html;

    };


    // ================= TEAMS =================
    // Picked in the admin panel: hero.team = { cain: { element },
    // ally1: { hero: id, element }, ... ally4 } and
    // hero.teamAlternatives = [{ name, cain, ally1, ... }]. Cain is always slot 1.

    document.getElementById("teams-btn").onclick =
        function () {

            setActive(this);

            const card = (member, element) => {
                if (!member) {
                    return `<div class="team-card empty"><span>Open slot</span></div>`;
                }
                const icon = ELEMENT_ICONS[element]
                    ? `<img class="team-element" src="${ELEMENT_ICONS[element]}" alt="${element}" title="${element}">`
                    : "";
                return `
                    <a class="team-card" href="hero.html?id=${member.id}">
                        <img class="team-portrait" src="${member.image}" alt="">
                        ${icon}
                        <span class="hero-card-name">${member.name}</span>
                    </a>`;
            };

            // Returns "" for a team with nothing picked.
            const grid = team => {
                const allies = [1, 2, 3, 4].map(n => team[`ally${n}`] || {});
                if (!team.cain?.element && !allies.some(a => a.hero)) return "";

                return `<div class="team-grid">${[
                    card(heroes.find(h => h.name === "Cain"), team.cain?.element),
                    ...allies.map(a => card(heroes.find(h => h.id === a.hero), a.element))
                ].reverse().join("")}</div>`;
            };

            const escape = text => String(text || "")
                .replace(/&/g, "&amp;").replace(/</g, "&lt;");

            const alternatives = (hero.teamAlternatives || [])
                .map((team, index) => {
                    const cards = grid(team);
                    const name = escape(team.name || `Alternative ${index + 1}`);
                    return cards ? `<h2>${name}</h2>${cards}` : "";
                })
                .join("");

            const html = grid(hero.team || {}) + alternatives;

            content.innerHTML = `
                <h2>Recommended Team</h2>
                ${html || "<p>Team recommendation coming soon!</p>"}
            `;

        };


    // ================= EQUIPMENT =================
    // Picked in the admin panel: hero.recommended = { weapon: id, helmet: id, ... }
    // and hero.alternatives = [{ name, weapon: id, helmet: id, ... }]

    document.getElementById("equipment-btn").onclick =
        function () {

            setActive(this);

            const picks = hero.recommended || {};
            const escape = text => String(text || "")
                .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

            const section = (picks, title, slots) => {
                const cards = slots
                    .map(slot => weapons.find(item => item.id === picks[slot]))
                    .filter(Boolean)
                    .map(item => `
                        <div class="equip-item">
                            <img src="${escape(item.image)}" alt="${escape(item.name)}">
                            <span>${escape(item.name)}</span>
                        </div>`)
                    .join("");

                return cards
                    ? `<h3>${title}</h3><div class="equipment-list">${cards}</div>`
                    : "";
            };

            const setup = items =>
                section(items, "Weapon", ["weapon"]) +
                section(items, "Armor", ["helmet", "armor", "ring", "boots", "gloves"]);

            const alternatives = (hero.alternatives || [])
                .map((alt, index) => {
                    const cards = setup(alt);
                    const name = escape(alt.name || `Alternative ${index + 1}`);
                    return cards ? `<h2>${name}</h2>${cards}` : "";
                })
                .join("");

            const html = setup(picks) + alternatives;

            content.innerHTML = `
                <h2>Recommended Equipment</h2>
                ${html || "<p>Equipment recommendations coming soon!</p>"}
            `;

            /* COLOR ELEMENT WORDS */
            if (typeof window.colorElements === "function") {
                window.colorElements(content);
            }

        };


    // ================= SKINS =================
    // One panel per skin, colored like the header (hero's element), with
    // all its battle animations side by side (idle, run, attacks, skills,
    // hit, death). Data: HERO_SKINS in js/heroSkins.js, built from the
    // game files.

    document.getElementById("skins-btn").onclick =
        function () {

            setActive(this);

            const skins = (typeof HERO_SKINS !== "undefined" && HERO_SKINS[(hero.key || hero.name).toLowerCase()]) || [];

            if (skins.length === 0) {
                content.innerHTML = `
                    <h2>Skins</h2>
                    <p class="skin-empty">No battle animations for this hero yet.</p>
                `;
                return;
            }

            // Same element background as the header.
            const key = (hero.key || hero.name).toLowerCase();
            const element = HERO_BG_ELEMENTS[key] || heroElements(hero.element)[0];
            const panelClass = "hero-profile skin-panel" + (element ? " bg-" + element : "");

            // Each animation is cropped to all it draws; "feet" is the distance
            // from its bottom edge to the feet. Padding under the shallower
            // ones puts every pair of feet on the same line.
            const anim = (skin, clip, maxFeet) => `
                <figure class="skin-anim">
                    <img src="${clip.src}" alt="${hero.name} (${skin.name}): ${clip.name}"
                         width="${clip.w}" height="${clip.h}" loading="lazy"
                         style="margin-bottom:${maxFeet - (clip.feet || 0)}px">
                    <figcaption>${clip.name}</figcaption>
                </figure>
            `;

            content.innerHTML = `

                <h2>Skins</h2>

                ${skins.map(skin => `
                    <section class="${panelClass}${skin.art ? " has-art" : ""}">
                        <div class="skin-main">
                            <h3 class="skin-name">${skin.name}</h3>
                            <div class="skin-anims">
                                ${skin.clips.map(clip => anim(skin, clip,
                                    Math.max(...skin.clips.map(c => c.feet || 0)))).join("")}
                            </div>
                        </div>
                        ${skin.art ? `<img class="skin-art" src="${skin.art}" alt="${hero.name} (${skin.name})" loading="lazy">` : ""}
                    </section>
                `).join("")}

            `;

        };


    // ================= SCALING (js/heroScalingTab.js) =================

    document.getElementById("scaling-btn").onclick =
        function () {

            setActive(this);
            renderScaling(hero, content);

        };


    // ================= STATS (js/heroStatsTab.js) =================

    document.getElementById("stats-btn").onclick =
        function () {

            setActive(this);
            renderStats(hero, content);

        };


    // ================= DEFAULT TAB =================

    document.getElementById("guide-btn").click();

}