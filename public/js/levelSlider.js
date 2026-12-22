/* =========================================
   LEVEL PICKER
   A line with a blue dot to drag, and a box to type the level.
   Used by the hero page (Scaling / Stats tabs) and the Equipment page.
========================================= */

// Level pickers: a line with a blue dot to drag, and a box to type the
// level. state[key] is updated, then onChange() is called.
function levelSliders(sliders, state) {
    return `
        <div class="level-sliders">
            ${sliders.map(s => `
                <div class="level-slider">
                    <label class="level-slider-label" for="level-${s.key}">${s.label}</label>
                    <input type="range" class="level-range" id="level-${s.key}" data-key="${s.key}"
                           min="${s.min}" max="${s.max}" value="${state[s.key]}"
                           style="--fill:${(state[s.key] - s.min) / (s.max - s.min || 1) * 100}%">
                    <input type="number" class="level-input" data-key="${s.key}" aria-label="${s.label}"
                           min="${s.min}" max="${s.max}" value="${state[s.key]}" inputmode="numeric">
                    <span class="level-slider-max">/ ${s.max}</span>
                </div>
            `).join("")}
        </div>
    `;
}

function bindLevelSliders(container, state, onChange) {

    function set(key, value, fromInput) {
        const range = container.querySelector(`.level-range[data-key="${key}"]`);
        const box = container.querySelector(`.level-input[data-key="${key}"]`);
        const min = Number(range.min), max = Number(range.max);
        const level = Math.min(max, Math.max(min, Math.round(value)));
        state[key] = level;
        range.value = level;
        range.style.setProperty("--fill", `${(level - min) / (max - min || 1) * 100}%`);
        // While typing, leave the box alone (an empty box or "1" on the way to "15").
        if (!fromInput) box.value = level;
        onChange();
    }

    container.addEventListener("input", event => {
        const el = event.target;
        if (el.classList.contains("level-range")) set(el.dataset.key, Number(el.value), false);
        else if (el.classList.contains("level-input") && el.value !== "") set(el.dataset.key, Number(el.value), true);
    });

    // Leaving the box: put back a valid level.
    container.addEventListener("change", event => {
        const el = event.target;
        if (el.classList.contains("level-input")) set(el.dataset.key, el.value === "" ? state[el.dataset.key] : Number(el.value), false);
    });

}
