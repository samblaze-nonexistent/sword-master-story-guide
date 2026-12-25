// Schema-driven form engine.
//
// createForm(fields, source, ctx) builds a form from a list of field
// descriptions (see schemas.js) and returns { el, getValue, validate }.
//
// getValue() starts from a copy of `source` and only overwrites the
// fields described in the schema: unknown properties are preserved, and
// saving an untouched form returns exactly the original object.

let fieldUid = 0;
const nextFieldId = () => `field-${++fieldUid}`;

const isEmptyValue = v =>
    v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

// Notifies the editor that something changed (used for "unsaved changes").
const notifyChange = el => el.dispatchEvent(new Event("input", { bubbles: true }));

function createForm(fields, source, ctx) {
    source = source || {};
    const widgets = fields.map(field => ({
        field,
        widget: createField(field, field.key ? getPath(source, field.key) : undefined, ctx)
    }));

    const el = h("div", { class: "form-grid" }, widgets.map(w => w.widget.el));
    addSetAutoFill(el, widgets, ctx);

    return {
        el,

        getValue() {
            const result = structuredClone(source);
            for (const { field, widget } of widgets) {
                if (!field.key) continue; // section titles
                const value = widget.getValue();
                // Do not add empty properties that did not exist before.
                if (isEmptyValue(value) && !hasPath(source, field.key)) continue;
                if (value === undefined) deletePath(result, field.key);
                else setPath(result, field.key, value);
            }
            return result;
        },

        validate() {
            const errors = [];
            for (const { field, widget } of widgets) {
                if (!field.key) continue;
                const value = widget.getValue();
                if (field.required && (value === undefined || String(value).trim() === "")) {
                    errors.push(`"${field.label}" is required`);
                }
                if (widget.validate) errors.push(...widget.validate());
            }
            return errors;
        }
    };
}

// Picking one armor piece also selects the rest of its set (never the weapon).
// Each setup has its own checkbox, to turn it off when mixing sets.
function addSetAutoFill(el, widgets, ctx) {
    const gear = widgets.filter(w => w.field.type === "equipment" && w.field.slot !== "weapon");
    if (!gear.length) return;

    const toggle = h("input", { type: "checkbox" });
    toggle.checked = true;
    const label = h("label", { style: "grid-column: 1 / -1; display: flex; align-items: center; gap: 8px; cursor: pointer" },
        toggle, "Auto-fill the whole set when I pick one piece");
    label.addEventListener("input", event => event.stopPropagation());
    el.insertBefore(label, widgets.find(w => w.field.type === "equipment").widget.el);

    for (const { field, widget } of gear) {
        widget.el.addEventListener("change", () => {
            if (!toggle.checked) return;
            const pieces = findSetPieces(widget.getValue(), ctx.equipment || []);
            for (const other of gear) {
                const id = pieces[other.field.slot];
                if (other.field.slot === field.slot || !id) continue;
                other.widget.el.querySelector("select").value = id;
            }
            notifyChange(el);
        });
    }
}

function createField(field, value, ctx) {
    const type = FIELD_TYPES[field.type || "text"];
    if (!type) throw new Error(`Unknown field type: ${field.type}`);
    return type(field, value, ctx);
}

// Label + control + help text.
function fieldWrapper(field, id, ...controls) {
    return h("div", { class: `field${field.wide ? " wide" : ""}` },
        h("label", { for: id }, field.label, field.required ? h("span", { class: "required" }, " *") : null),
        controls,
        field.help ? h("small", { class: "help" }, field.help) : null
    );
}

function suggestionsFor(field, ctx) {
    if (Array.isArray(field.suggestions)) return field.suggestions;
    if (field.suggestions && ctx.suggestions) return ctx.suggestions(field.key);
    return [];
}

function normalizeOptions(options, ctx) {
    const list = typeof options === "function" ? options(ctx) : options;
    return list.map(o => (Array.isArray(o) ? o : [o, o === "" ? "—" : o]));
}

const FIELD_TYPES = {
    section(field) {
        return {
            el: h("h3", { class: "form-section wide" }, field.label),
            getValue: () => undefined
        };
    },

    text(field, value, ctx) {
        const id = nextFieldId();
        const input = h("input", {
            id,
            type: "text",
            value: value ?? "",
            placeholder: field.placeholder
        });
        const suggestions = suggestionsFor(field, ctx);
        let datalist = null;
        if (suggestions.length) {
            const listId = `${id}-list`;
            input.setAttribute("list", listId);
            datalist = h("datalist", { id: listId }, suggestions.map(s => h("option", { value: s })));
        }
        return {
            el: fieldWrapper(field, id, input, datalist),
            getValue: () => input.value
        };
    },

    textarea(field, value) {
        const id = nextFieldId();
        const input = h("textarea", {
            id,
            rows: field.rows || 3,
            value: value ?? "",
            placeholder: field.placeholder
        });
        return {
            el: fieldWrapper({ wide: true, ...field }, id, input),
            getValue: () => input.value
        };
    },

    number(field, value) {
        const id = nextFieldId();
        const input = h("input", {
            id,
            type: "number",
            value: value ?? "",
            min: field.min,
            max: field.max,
            step: field.step || "any"
        });
        return {
            el: fieldWrapper(field, id, input),
            getValue: () => (input.value === "" ? undefined : Number(input.value))
        };
    },

    date(field, value) {
        const id = nextFieldId();
        const input = h("input", { id, type: "date", value: value ?? "" });
        return {
            el: fieldWrapper(field, id, input),
            getValue: () => input.value
        };
    },

    select(field, value, ctx) {
        const id = nextFieldId();
        const options = normalizeOptions(field.options, ctx);
        // Keep unexpected existing values selectable instead of losing them.
        if (value !== undefined && !options.some(([v]) => v === value)) {
            options.push([value, `${value} (current value)`]);
        }
        const select = h("select", { id }, options.map(([v, label]) => h("option", { value: v }, label)));
        select.value = value ?? options[0]?.[0] ?? "";
        return {
            el: fieldWrapper(field, id, select),
            getValue: () => select.value
        };
    },

    // One item of the Equipments collection, limited to one slot. Stores its id.
    equipment(field, value, ctx) {
        const items = (ctx.equipment || [])
            .filter(item => (item.slot || "weapon") === field.slot)
            .sort((a, b) => a.name.localeCompare(b.name));
        const select = FIELD_TYPES.select(
            { ...field, options: [["", "— None"], ...items.map(item => [item.id, item.name])] },
            value, ctx
        );
        return { el: select.el, getValue: () => select.getValue() || undefined };
    },

    // A team member other than Cain (who has a fixed slot). Stores the hero id.
    hero(field, value, ctx) {
        const items = (ctx.heroes || [])
            .filter(item => item.name !== "Cain")
            .sort((a, b) => a.name.localeCompare(b.name));
        const select = FIELD_TYPES.select(
            { ...field, options: [["", "— None"], ...items.map(item => [item.id, item.name])] },
            value, ctx
        );
        return { el: select.el, getValue: () => (select.getValue() ? Number(select.getValue()) : undefined) };
    },

    image(field, value, ctx) {
        const id = nextFieldId();
        const folder = field.folder || ctx.uploadFolder || "misc";
        const preview = h("img", { class: "image-preview", alt: "" });
        const input = h("input", { id, type: "text", value: value ?? "", placeholder: "images/name.png" });
        const status = h("small", { class: "help" });

        const refresh = () => {
            const path = input.value.trim();
            preview.hidden = !path;
            preview.classList.remove("broken");
            if (path) preview.src = imageUrl(path);
        };
        const setPath = path => {
            input.value = path;
            refresh();
            notifyChange(input);
        };

        const upload = async file => {
            if (!file) return;
            const problem = checkImageFile(file);
            if (problem) return toast(problem, "error");
            uploadButton.disabled = true;
            status.textContent = `Uploading ${file.name}…`;
            try {
                const result = await uploadImage(file, folder);
                setPath(result.path);
                toast(`Image uploaded (${Math.round(result.size / 1024)} KB).`);
            } catch (err) {
                toast(`Upload failed: ${err.message}`, "error");
            } finally {
                uploadButton.disabled = false;
                status.textContent = "";
            }
        };

        const fileInput = h("input", {
            type: "file",
            accept: "image/png,image/jpeg,image/webp,image/gif",
            hidden: true,
            onchange: () => { upload(fileInput.files[0]); fileInput.value = ""; }
        });
        const uploadButton = h("button", {
            type: "button", class: "secondary small", onclick: () => fileInput.click()
        }, "Upload…");
        const browseButton = h("button", {
            type: "button", class: "secondary small",
            onclick: () => openImagePicker(path => setPath(path))
        }, "Browse…");

        preview.addEventListener("error", () => preview.classList.add("broken"));
        input.addEventListener("input", refresh);
        refresh();

        const box = h("div", { class: "image-field" },
            preview,
            h("div", { class: "image-field-main" },
                input,
                h("div", { class: "image-actions" }, uploadButton, browseButton, fileInput),
                status
            )
        );

        // Drag & drop a file onto the field.
        box.addEventListener("dragover", event => { event.preventDefault(); box.classList.add("dragover"); });
        box.addEventListener("dragleave", () => box.classList.remove("dragover"));
        box.addEventListener("drop", event => {
            event.preventDefault();
            box.classList.remove("dragover");
            upload(event.dataTransfer.files[0]);
        });

        return {
            el: fieldWrapper({ wide: true, ...field }, id, box),
            getValue: () => input.value
        };
    },

    // ["text", "text", ...]
    stringList(field, value) {
        return listField(field, value, item => {
            const input = h("textarea", { rows: field.rows || 2, value: item ?? "" });
            return { el: input, getValue: () => input.value };
        }, values => values.filter(v => v.trim() !== ""));
    },

    // [{...}, {...}] — each item is a sub-form.
    objectList(field, value, ctx) {
        return listField(field, value, item => {
            const form = createForm(field.fields, item || {}, ctx);
            if (!field.itemLabel) return form;

            const summary = h("summary", {}, "");
            const refresh = () => { summary.textContent = field.itemLabel(form.getValue()); };
            refresh();
            const details = h("details", { class: "list-item-details", open: !item }, summary, form.el);
            details.addEventListener("input", refresh);
            return { el: details, getValue: form.getValue, validate: form.validate };
        });
    },

    // [["a", "b", "c"], ...] — fixed columns (e.g. pack contents).
    tupleList(field, value, ctx) {
        return listField(field, value, item => {
            item = Array.isArray(item) ? item : [];
            const cells = field.columns.map((column, index) => {
                const current = item[index];
                if (column.options) {
                    const options = normalizeOptions(column.options, ctx);
                    if (current !== undefined && !options.some(([v]) => v === current)) {
                        options.push([current, `${current} (current)`]);
                    }
                    const select = h("select", { title: column.label },
                        options.map(([v, label]) => h("option", { value: v }, label)));
                    // A missing cell stays empty (instead of the first option),
                    // so short tuples like ["", "+1 Raid Entry"] (empty icon) are preserved.
                    const hasEmpty = options.some(([v]) => v === "");
                    select.value = current ?? (hasEmpty ? "" : options[0]?.[0] ?? "");
                    return select;
                }
                return h("input", {
                    type: "text",
                    value: current ?? "",
                    placeholder: column.label,
                    title: column.label,
                    class: column.small ? "small-input" : null
                });
            });
            return {
                el: h("div", { class: "tuple-row" }, cells),
                getValue() {
                    const values = cells.map(c => c.value);
                    // Drop trailing empty cells (keeps short tuples short).
                    while (values.length && values[values.length - 1] === "") values.pop();
                    return values;
                }
            };
        }, values => values.filter(v => v.length > 0), field.columns);
    }
};

// Repeatable rows with move up / move down / remove controls.
function listField(field, value, makeItem, clean = v => v, columns = null) {
    const items = new WeakMap();
    const rows = h("div", { class: "list-rows" });

    const addRow = itemValue => {
        const item = makeItem(itemValue);
        const row = h("div", { class: "list-row" });
        const move = direction => {
            const sibling = direction < 0 ? row.previousElementSibling : row.nextElementSibling;
            if (!sibling) return;
            rows.insertBefore(direction < 0 ? row : sibling, direction < 0 ? sibling : row);
            notifyChange(rows);
        };
        row.append(
            h("div", { class: "list-row-body" }, item.el),
            h("div", { class: "row-actions" },
                h("button", { type: "button", class: "icon-btn", title: "Move up", onclick: () => move(-1) }, "↑"),
                h("button", { type: "button", class: "icon-btn", title: "Move down", onclick: () => move(1) }, "↓"),
                h("button", {
                    type: "button", class: "icon-btn danger", title: "Remove",
                    onclick: () => { row.remove(); notifyChange(rows); }
                }, "✕")
            )
        );
        items.set(row, item);
        rows.append(row);
        return row;
    };

    (Array.isArray(value) ? value : []).forEach(addRow);

    const header = columns
        ? h("div", { class: "tuple-header" }, columns.map(c => h("span", { class: c.small ? "small-input" : null }, c.label)))
        : null;

    const addButton = h("button", {
        type: "button",
        class: "secondary small",
        onclick: () => {
            const row = addRow(undefined);
            row.querySelector("input, textarea, select")?.focus();
            notifyChange(rows);
        }
    }, `+ ${field.addLabel || "Add"}`);

    return {
        el: h("fieldset", { class: "field wide list-field" },
            h("legend", {}, field.label),
            field.help ? h("small", { class: "help" }, field.help) : null,
            header,
            rows,
            addButton
        ),
        getValue: () => clean([...rows.children].map(row => items.get(row).getValue())),
        validate: () => [...rows.children].flatMap(row => items.get(row).validate?.() || [])
    };
}
