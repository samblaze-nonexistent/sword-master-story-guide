// Admin single-page app. Routes (in the URL hash):
//   #/dashboard
//   #/<collection>               list
//   #/<collection>/new           create
//   #/<collection>/new/<id>      create from a copy of <id>
//   #/<collection>/edit/<id>     edit
//   #/settings

const state = {
    settings: {},
    dirty: false,        // unsaved changes in the current editor
    currentHash: "",
    ignoreNextHash: false
};

const view = document.getElementById("view");

// ---------- Navigation & unsaved changes ----------

const UNSAVED_MESSAGE = "You have unsaved changes. Leave without saving?";

function go(hash) {
    location.hash = hash;
}

window.addEventListener("beforeunload", event => {
    if (state.dirty) event.preventDefault();
});

window.addEventListener("hashchange", () => {
    if (state.ignoreNextHash) {
        state.ignoreNextHash = false;
        return;
    }
    if (state.dirty && !confirm(UNSAVED_MESSAGE)) {
        state.ignoreNextHash = true;
        location.hash = state.currentHash;
        return;
    }
    route();
});

async function route() {
    state.dirty = false;
    state.currentHash = location.hash;
    const [section = "dashboard", action, id] = location.hash
        .replace(/^#\/?/, "")
        .split("/")
        .map(decodeURIComponent);

    document.querySelectorAll("#admin-nav a").forEach(link => {
        link.classList.toggle("active", link.dataset.section === section);
    });

    view.replaceChildren(h("p", { class: "loading" }, "Loading…"));
    window.scrollTo(0, 0);

    try {
        if (SCHEMAS[section]) {
            if (action === "edit") await renderEditor(section, id);
            else if (action === "new") await renderEditor(section, null, id);
            else await renderList(section);
        } else if (section === "settings") {
            await renderSettings();
        } else {
            await renderDashboard();
        }
    } catch (err) {
        if (err.status === 401) return location.replace("/admin/login.html");
        view.replaceChildren(h("div", { class: "card" },
            h("h2", {}, "Something went wrong"),
            h("p", { class: "error" }, err.message),
            h("a", { href: "#/dashboard" }, "← Back to dashboard")
        ));
    }
}

// ---------- Dashboard ----------

async function renderDashboard() {
    const counts = await Promise.all(Object.keys(SCHEMAS).map(name => api(`/${name}`)));
    const coupons = counts[Object.keys(SCHEMAS).indexOf("coupons")];
    const activeCoupons = coupons.filter(c => !isCouponExpired(c)).length;

    view.replaceChildren(
        h("div", { class: "page-header" }, h("h1", {}, "Dashboard")),
        h("div", { class: "stats" },
            Object.entries(SCHEMAS).map(([name, schema], i) =>
                h("a", { class: "stat", href: `#/${name}` },
                    h("strong", {}, counts[i].length),
                    h("span", {}, schema.label)
                )
            )
        ),
        h("div", { class: "card hint" },
            h("h2", {}, "Gift codes"),
            h("p", {}, `${activeCoupons} active code(s) currently shown on the site.`),
            h("a", { class: "button", href: "#/coupons/new" }, "+ Add a gift code")
        )
    );
}

// ---------- List ----------

async function renderList(name) {
    const schema = SCHEMAS[name];
    const items = await api(`/${name}`);

    const search = h("input", { type: "search", class: "search", placeholder: `Search ${schema.label.toLowerCase()}…` });
    const count = h("span", { class: "muted" });
    const tbody = h("tbody");

    const remove = async item => {
        if (!confirm(`Delete ${schema.singular} "${schema.title(item)}"?\nThis cannot be undone.`)) return;
        try {
            await api(`/admin/${name}/${encodeURIComponent(item.id)}`, { method: "DELETE" });
            items.splice(items.indexOf(item), 1);
            draw();
            toast(`"${schema.title(item)}" deleted.`);
        } catch (err) {
            toast(`Delete failed: ${err.message}`, "error");
        }
    };

    const row = item => {
        const editHash = `#/${name}/edit/${encodeURIComponent(item.id)}`;
        const stop = fn => event => { event.stopPropagation(); fn(); };
        return h("tr", { class: "clickable", onclick: () => go(editHash) },
            schema.columns.map(column => h("td", {}, column.render(item))),
            h("td", { class: "actions" },
                h("a", { class: "button small", href: editHash, onclick: e => e.stopPropagation() }, "Edit"),
                h("button", {
                    class: "secondary small", title: "Create a new one from a copy",
                    onclick: stop(() => go(`#/${name}/new/${encodeURIComponent(item.id)}`))
                }, "Duplicate"),
                h("button", { class: "danger small", onclick: stop(() => remove(item)) }, "Delete")
            )
        );
    };

    function draw() {
        const query = search.value.trim().toLowerCase();
        const visible = items.filter(item => !query || schema.searchText(item).toLowerCase().includes(query));
        tbody.replaceChildren(...visible.map(row));
        if (!visible.length) {
            tbody.append(h("tr", {}, h("td", { colspan: schema.columns.length + 1, class: "empty" },
                query ? "No result." : `No ${schema.singular} yet.`)));
        }
        count.textContent = `${visible.length} / ${items.length}`;
    }

    search.addEventListener("input", draw);

    view.replaceChildren(
        h("div", { class: "page-header" },
            h("h1", {}, schema.label),
            h("a", { class: "button", href: `#/${name}/new` }, `+ New ${schema.singular}`)
        ),
        h("div", { class: "toolbar" }, search, count),
        h("div", { class: "table-wrap" },
            h("table", { class: "data-table" },
                h("thead", {}, h("tr", {}, schema.columns.map(c => h("th", {}, c.label)), h("th", {}, ""))),
                tbody
            )
        )
    );
    draw();
    search.focus();
}

// ---------- Editor ----------

function uniqueSorted(values) {
    const seen = new Map();
    for (const value of values) {
        if (typeof value !== "string" || !value.trim()) continue;
        const clean = value.trim();
        if (!seen.has(clean.toLowerCase())) seen.set(clean.toLowerCase(), clean);
    }
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

async function renderEditor(name, id, copyFromId) {
    const schema = SCHEMAS[name];
    const isNew = id === null || id === undefined;
    const items = await api(`/${name}`);

    let source;
    if (!isNew) {
        source = await api(`/${name}/${encodeURIComponent(id)}`);
    } else if (copyFromId !== undefined) {
        const original = items.find(item => String(item.id) === copyFromId);
        if (!original) throw new Error("Item to duplicate not found");
        source = structuredClone(original);
        delete source.id;
        if (name === "coupons") source.code = "";
        else if (source.name) source.name = `${source.name} (copy)`;
    } else {
        source = structuredClone(schema.defaults || {});
    }

    // The hero form picks its recommended gear from the Equipments list.
    const equipment = name === "heroes" ? await api("/weapons") : [];
    const ctx = {
        equipment,
        heroes: name === "heroes" ? items : [],
        settings: state.settings,
        uploadFolder: schema.uploadFolder || "misc",
        suggestions: key => uniqueSorted(items.map(item => getPath(item, key)))
    };

    // Form <-> JSON modes share the same data.
    let mode = "form";
    let form;
    const body = h("div", { class: "editor-body" });
    const jsonArea = h("textarea", { class: "json-editor", spellcheck: "false" });

    const buildForm = data => {
        form = createForm(schema.fields, data, ctx);
        body.replaceChildren(form.el);
    };

    const currentValue = () => (mode === "json" ? JSON.parse(jsonArea.value) : form.getValue());

    const formTab = h("button", { type: "button", class: "tab active" }, "Form");
    const jsonTab = h("button", { type: "button", class: "tab" }, "JSON");

    formTab.addEventListener("click", () => {
        if (mode === "form") return;
        let data;
        try {
            data = JSON.parse(jsonArea.value);
        } catch (err) {
            return toast(`Invalid JSON: ${err.message}`, "error");
        }
        mode = "form";
        buildForm(data);
        formTab.classList.add("active");
        jsonTab.classList.remove("active");
    });

    jsonTab.addEventListener("click", () => {
        if (mode === "json") return;
        jsonArea.value = JSON.stringify(form.getValue(), null, 2);
        jsonArea.rows = Math.min(40, jsonArea.value.split("\n").length + 2);
        mode = "json";
        body.replaceChildren(
            h("p", { class: "help" }, "Advanced mode: edit every property of this item, including those not shown in the form."),
            jsonArea
        );
        jsonTab.classList.add("active");
        formTab.classList.remove("active");
    });

    // Optional id when creating (heroes: number, others: text).
    const idInput = isNew
        ? h("input", {
            type: name === "heroes" ? "number" : "text",
            placeholder: name === "heroes" ? "Auto (next number)" : "Auto (from the name)"
        })
        : null;

    const errorBox = h("ul", { class: "form-errors", hidden: true });
    const saveButton = h("button", { type: "submit" }, isNew ? `Create ${schema.singular}` : "Save changes");

    async function save(event) {
        event.preventDefault();
        errorBox.hidden = true;

        let value;
        try {
            value = currentValue();
        } catch (err) {
            return toast(`Invalid JSON: ${err.message}`, "error");
        }
        if (value === null || typeof value !== "object" || Array.isArray(value)) {
            return toast("The JSON must be an object { … }", "error");
        }
        const errors = mode === "form" ? form.validate() : [];
        if (errors.length) {
            errorBox.replaceChildren(...errors.map(e => h("li", {}, e)));
            errorBox.hidden = false;
            errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        saveButton.disabled = true;
        try {
            let saved;
            if (isNew) {
                delete value.id;
                if (idInput.value.trim()) {
                    value.id = name === "heroes" ? Number(idInput.value) : idInput.value.trim();
                }
                saved = await api(`/admin/${name}`, { method: "POST", body: value });
            } else if (name === "coupons" && value.code && value.code !== source.id) {
                // The id of a gift code is its code: renaming = create + delete.
                delete value.id;
                saved = await api(`/admin/${name}`, { method: "POST", body: value });
                await api(`/admin/${name}/${encodeURIComponent(source.id)}`, { method: "DELETE" });
            } else {
                saved = await api(`/admin/${name}/${encodeURIComponent(source.id)}`, { method: "PUT", body: value });
            }
            state.dirty = false;
            toast(`"${schema.title(saved)}" saved. It is live on the site.`);
            go(`#/${name}`);
        } catch (err) {
            if (err.status === 401) return location.replace("/admin/login.html");
            toast(`Save failed: ${err.message}`, "error");
        } finally {
            saveButton.disabled = false;
        }
    }

    async function remove() {
        if (!confirm(`Delete ${schema.singular} "${schema.title(source)}"?\nThis cannot be undone.`)) return;
        try {
            await api(`/admin/${name}/${encodeURIComponent(source.id)}`, { method: "DELETE" });
            state.dirty = false;
            toast(`"${schema.title(source)}" deleted.`);
            go(`#/${name}`);
        } catch (err) {
            toast(`Delete failed: ${err.message}`, "error");
        }
    }

    buildForm(source);

    const editor = h("form", { class: "card editor", novalidate: true, onsubmit: save },
        h("div", { class: "editor-meta" },
            isNew
                ? h("label", { class: "id-field" }, "ID ", idInput)
                : h("span", { class: "muted" }, `ID: ${source.id}`),
            h("div", { class: "tabs" }, formTab, jsonTab)
        ),
        errorBox,
        body,
        h("div", { class: "editor-actions" },
            saveButton,
            h("a", { class: "button secondary", href: `#/${name}` }, "Cancel"),
            !isNew && schema.viewUrl
                ? h("a", { class: "button secondary", href: schema.viewUrl(source), target: "_blank", rel: "noopener" }, "View on site ↗")
                : null,
            !isNew ? h("button", { type: "button", class: "danger push-right", onclick: remove }, "Delete") : null
        )
    );

    editor.addEventListener("input", () => { state.dirty = true; });

    view.replaceChildren(
        h("div", { class: "page-header" },
            h("div", {},
                h("a", { class: "breadcrumb", href: `#/${name}` }, `← ${schema.label}`),
                h("h1", {}, isNew ? `New ${schema.singular}` : schema.title(source))
            )
        ),
        editor
    );
}

// ---------- Settings ----------

async function renderSettings() {
    state.settings = await api("/settings");

    const cards = Object.entries(SETTINGS_META).map(([key, meta]) => {
        const area = h("textarea", { class: "json-editor", spellcheck: "false" });
        area.value = JSON.stringify(state.settings[key] ?? {}, null, 2);
        area.rows = Math.min(30, area.value.split("\n").length + 1);
        area.addEventListener("input", () => { state.dirty = true; });

        const saveButton = h("button", { type: "button" }, "Save");
        saveButton.addEventListener("click", async () => {
            let value;
            try {
                value = JSON.parse(area.value);
            } catch (err) {
                return toast(`Invalid JSON: ${err.message}`, "error");
            }
            try {
                saveButton.disabled = true;
                state.settings[key] = await api(`/admin/settings/${key}`, { method: "PUT", body: value });
                state.dirty = false;
                toast(`${meta.label} saved.`);
            } catch (err) {
                toast(`Save failed: ${err.message}`, "error");
            } finally {
                saveButton.disabled = false;
            }
        });

        return h("section", { class: "card" },
            h("h2", {}, meta.label),
            h("p", { class: "help" }, meta.help),
            area,
            h("div", { class: "editor-actions" }, saveButton)
        );
    });

    view.replaceChildren(h("div", { class: "page-header" }, h("h1", {}, "Settings")), ...cards);
}

// ---------- Start ----------

(async () => {
    const user = await requireLogin();
    document.getElementById("admin-username").textContent = user.username;
    document.getElementById("logout-btn").addEventListener("click", async () => {
        if (state.dirty && !confirm(UNSAVED_MESSAGE)) return;
        state.dirty = false;
        logout();
    });
    state.settings = await api("/settings");
    document.getElementById("app").hidden = false;
    route();
})();
