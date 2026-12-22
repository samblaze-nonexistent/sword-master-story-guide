/* =========================================
   🗡️ LUNAARCHIVE WEAPON DATABASE
========================================= */

const weapons = [

    {
        name: "Corrupted Fangs",

        rarity: 5,

        image: "images/weapons/corrupted-fangs.png",

        passive: {
            signature: "Leaf-type Cain",

            effects: [
                "4x effect when equipped by Leaf-type Cain.",
                "When equipped by a Leaf-type Warrior, every hit deals damage equal to 2x the attack.",
                "+100% health of all allies.",
                "+50% crit resist of all allies.",
                "+50% attack of Leaf-type allies.",
                "+100% final damage dealt to Water-type enemies.",
                "+50% all allies' final damage dealt to Water-type enemies."
            ],

            status: {
                name: "Deadly Poison",
                effect: "Continuous damage equal to 1,500x the attack for 10 s."
            }
        },

        users: [
            {
                name: "Leaf Cain",
                image: "images/leafcain.png"
            }
        ]
    }

];


/* =========================================
   ⚔️ DISPLAY WEAPONS
========================================= */

const weaponList = document.getElementById("weapon-list");
const weaponCount = document.getElementById("weapon-count");
function displayWeapons(list) {

    if (!weaponList || !weaponCount) {
        console.error("Weapon list or weapon count element not found.");
        return;
    }

    weaponList.innerHTML = "";

    weaponCount.textContent = list.length;


    if (list.length === 0) {

        weaponList.innerHTML = `

            <div class="weapon-empty">

                <div class="weapon-empty-icon">
                    🔍
                </div>

                <h3>
                    No Weapons Found
                </h3>

                <p>
                    Try searching for a different weapon.
                </p>

            </div>

        `;

        return;
    }


    list.forEach(weapon => {

        const card = document.createElement("div");

        card.className = "weapon-card";


        const weaponIndex = weapons.indexOf(weapon);


        card.innerHTML = `

            <div
                class="weapon-card-clickable"
                onclick="openWeaponGuide(${weaponIndex})"
            >

                <div class="weapon-image-container">

                    <img
                        src="${weapon.image}"
                        class="weapon-image"
                        alt="${weapon.name}"
                    >

                </div>


                <div class="weapon-card-info">

                    <div class="weapon-name">
                        ${weapon.name}
                    </div>


                    <div class="weapon-rarity">

                        ${"★".repeat(weapon.rarity)}

                    </div>

                </div>

            </div>

        `;


        weaponList.appendChild(card);

if (typeof window.colorElements === "function") {
    window.colorElements(card);
}

    });

}
        
/* =========================================
   🔍 SEARCH
========================================= */

const weaponSearch =
    document.getElementById("weapon-search");


if (weaponSearch) {

    weaponSearch.addEventListener("input", () => {

        const searchText =
            weaponSearch.value.toLowerCase().trim();


        const filteredWeapons = weapons.filter(weapon =>

            weapon.name
                .toLowerCase()
                .includes(searchText)

        );


        displayWeapons(filteredWeapons);

    });

}


/* =========================================
   🚀 INITIALIZE
========================================= */

displayWeapons(weapons);


/* =========================================
   ⚔️ WEAPON GUIDE MODAL
========================================= */

function openWeaponGuide(index) {

    const weapon = weapons[index];

    if (!weapon) return;


    const modal =
        document.getElementById("weaponGuideModal");

    if (!modal) {

        console.error(
            "weaponGuideModal was not found in the HTML."
        );

        return;

    }


    const name =
        document.getElementById("weapon-modal-name");

    const image =
        document.getElementById("weapon-modal-image");

    const rarity =
        document.getElementById("weapon-modal-rarity");

    const passive =
        document.getElementById("weapon-modal-passive");

    const users =
        document.getElementById("weapon-modal-users");


    if (
        !name ||
        !image ||
        !rarity ||
        !passive ||
        !users
    ) {

        console.error(
            "One or more weapon modal elements are missing."
        );

        return;

    }


    /* BASIC INFO */

    name.textContent = weapon.name;

    image.src = weapon.image;

    image.alt = weapon.name;

    rarity.textContent =
        "★".repeat(weapon.rarity);


    /* =========================================
       PASSIVE
    ========================================= */

    let passiveHTML = "";


    if (weapon.passive.signature) {

        passiveHTML += `

            <p class="modal-signature">

                <strong>
                    Signature:
                </strong>

                ${weapon.passive.signature}

            </p>

        `;

    }


    passiveHTML += `

        <ul class="modal-effect-list">

            ${weapon.passive.effects
                .map(effect => `<li>${effect}</li>`)
                .join("")}

        </ul>

    `;


    /* STATUS EFFECT */

    if (weapon.passive.status) {

        passiveHTML += `

            <div class="modal-status">

                <h4>
                    ☠️ ${weapon.passive.status.name}
                </h4>

                <p>
                    ${weapon.passive.status.effect}
                </p>

            </div>

        `;

    }

  passive.innerHTML = passiveHTML;

if (typeof window.colorElements === "function") {
    window.colorElements(passive);
}


    /* =========================================
       USERS
    ========================================= */

    users.innerHTML = weapon.users.map(user => `

        <div class="modal-user">

            <img
                src="${user.image}"
                alt="${user.name}">

            <span>
                ${user.name}
            </span>

        </div>

    `).join("");
  if (typeof window.colorElements === "function") {
    window.colorElements(users);
  }


    /* OPEN MODAL */

    modal.classList.add("show");

    document.body.style.overflow = "hidden";

}


/* =========================================
   🔒 CLOSE MODAL
========================================= */

function closeWeaponGuide() {

    const modal =
        document.getElementById("weaponGuideModal");

    if (!modal) return;

    modal.classList.remove("show");

    document.body.style.overflow = "";

}


/* =========================================
   🖱️ CLOSE WHEN CLICKING OUTSIDE
========================================= */

const weaponGuideModal =
    document.getElementById("weaponGuideModal");


if (weaponGuideModal) {

    weaponGuideModal.addEventListener(
        "click",
        function (event) {

            if (event.target === this) {

                closeWeaponGuide();

            }

        }
    );

}


/* =========================================
   ⌨️ CLOSE WITH ESC
========================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closeWeaponGuide();

        }

    }
);