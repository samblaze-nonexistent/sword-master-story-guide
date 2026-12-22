/* =========================================
   GLOBAL ELEMENT COLORING
   Optimized Dynamic Version
========================================= */

(() => {

    "use strict";


    /* =========================================
       ELEMENTS
    ========================================= */

    const ELEMENTS = [
        "water",
        "fire",
        "dark",
        "light",
        "leaf"
    ];


    const ELEMENT_REGEX = new RegExp(
        "\\b(" + ELEMENTS.join("|") + ")\\b",
        "gi"
    );


    /* =========================================
       ELEMENTS TO IGNORE
    ========================================= */

    const IGNORE_SELECTOR =
        "script, style, input, textarea, select, option, " +
        ".element-word, .hero-card-name, .hero-toolbar";


    /* =========================================
       ELEMENT COLORS
    ========================================= */

    function addElementStyles() {

        // Prevent duplicate style injection
        if (
            document.getElementById(
                "global-element-color-styles"
            )
        ) {
            return;
        }


        const style =
            document.createElement("style");

        style.id =
            "global-element-color-styles";


        style.textContent = `

            .element-word {
                font-weight: 700 !important;
            }

            .element-water {
                color: #38bdf8 !important;
            }

            .element-fire {
                color: #ff5c5c !important;
            }

            .element-dark {
                color: #b47cff !important;
            }

            .element-light {
                color: #ffd84d !important;
            }

            .element-leaf {
                color: #5ee36f !important;
            }

        `;


        document.head.appendChild(style);

    }


    /* =========================================
       CHECK IF NODE SHOULD BE IGNORED
    ========================================= */

    function shouldIgnore(node) {

        const parent =
            node.parentElement;

        if (!parent) {
            return true;
        }


        return !!parent.closest(
            IGNORE_SELECTOR
        );

    }


    /* =========================================
       COLOR ONE TEXT NODE
    ========================================= */

    function colorTextNode(node) {

        if (
            !node ||
            node.nodeType !== Node.TEXT_NODE
        ) {
            return;
        }


        if (
            !node.nodeValue ||
            !node.nodeValue.trim()
        ) {
            return;
        }


        if (
            shouldIgnore(node)
        ) {
            return;
        }


        const text =
            node.nodeValue;


        ELEMENT_REGEX.lastIndex = 0;


        // Quickly check whether this text
        // actually contains an element name.
        if (
            !ELEMENT_REGEX.test(text)
        ) {
            ELEMENT_REGEX.lastIndex = 0;
            return;
        }


        ELEMENT_REGEX.lastIndex = 0;


        const fragment =
            document.createDocumentFragment();


        let lastIndex = 0;

        let match;


        while (
            (match = ELEMENT_REGEX.exec(text))
            !== null
        ) {

            const matchStart =
                match.index;

            const matchEnd =
                ELEMENT_REGEX.lastIndex;


            /* =====================================
               Text BEFORE element word
            ===================================== */

            if (
                matchStart > lastIndex
            ) {

                fragment.appendChild(
                    document.createTextNode(
                        text.slice(
                            lastIndex,
                            matchStart
                        )
                    )
                );

            }


            /* =====================================
               Colored element word
            ===================================== */

            const span =
                document.createElement("span");


            const element =
                match[0].toLowerCase();


            span.className =
                "element-word element-" +
                element;


            span.textContent =
                match[0];


            fragment.appendChild(span);


            lastIndex =
                matchEnd;

        }


        /* =========================================
           Text AFTER final element word
        ========================================= */

        if (
            lastIndex < text.length
        ) {

            fragment.appendChild(
                document.createTextNode(
                    text.slice(lastIndex)
                )
            );

        }


        /* =========================================
           Replace original text node
        ========================================= */

        if (
            node.parentNode
        ) {

            node.parentNode.replaceChild(
                fragment,
                node
            );

        }

    }


    /* =========================================
       COLOR TEXT INSIDE A ROOT
    ========================================= */

    function colorElements(root = document.body) {

        if (!root) {
            return;
        }


        /* -----------------------------------------
           If root itself is a text node
        ----------------------------------------- */

        if (
            root.nodeType === Node.TEXT_NODE
        ) {

            colorTextNode(root);

            return;

        }


        /* -----------------------------------------
           Don't process ignored elements
        ----------------------------------------- */

        if (
            root.nodeType === Node.ELEMENT_NODE &&
            root.closest(IGNORE_SELECTOR)
        ) {
            return;
        }


        const walker =
            document.createTreeWalker(
                root,
                NodeFilter.SHOW_TEXT
            );


        const textNodes = [];


        let node;


        while (
            (node = walker.nextNode())
        ) {

            if (
                shouldIgnore(node)
            ) {
                continue;
            }


            textNodes.push(node);

        }


        /* -----------------------------------------
           Process after collecting nodes.

           This prevents modifying the DOM while
           TreeWalker is still walking through it.
        ----------------------------------------- */

        for (
            const textNode of textNodes
        ) {

            colorTextNode(textNode);

        }

    }


    /* =========================================
       SMART MUTATION OBSERVER
    ========================================= */

    let observerScheduled = false;

    const pendingNodes = new Set();


    function scheduleColoring(node) {

        if (!node) {
            return;
        }


        pendingNodes.add(node);


        // Prevent dozens of observer callbacks
        // from causing dozens of scans.
        if (observerScheduled) {
            return;
        }


        observerScheduled = true;


        requestAnimationFrame(() => {

            observerScheduled = false;


            const nodes =
                Array.from(pendingNodes);


            pendingNodes.clear();


            for (
                const target of nodes
            ) {

                if (
                    target.isConnected
                ) {

                    colorElements(target);

                }

            }

        });

    }


    const elementObserver =
        new MutationObserver(
            mutations => {

                for (
                    const mutation of mutations
                ) {

                    /* -----------------------------
                       Newly added elements/text
                    ----------------------------- */

                    if (
                        mutation.type ===
                        "childList"
                    ) {

                        for (
                            const addedNode
                            of mutation.addedNodes
                        ) {

                            scheduleColoring(
                                addedNode
                            );

                        }

                    }


                    /* -----------------------------
                       Text directly changed
                    ----------------------------- */

                    if (
                        mutation.type ===
                        "characterData"
                    ) {

                        scheduleColoring(
                            mutation.target
                        );

                    }

                }

            }
        );


    /* =========================================
       START ELEMENT COLORING
    ========================================= */

    function startElementColoring() {

        if (!document.body) {
            return;
        }


        addElementStyles();


        /* -----------------------------------------
           Initial page scan
        ----------------------------------------- */

        colorElements(
            document.body
        );


        /* -----------------------------------------
           Watch ONLY for actual DOM changes
        ----------------------------------------- */

        elementObserver.observe(
            document.body,
            {
                childList: true,
                subtree: true,
                characterData: true
            }
        );

    }


    /* =========================================
       WAIT FOR DOM
    ========================================= */

    if (
        document.readyState ===
        "loading"
    ) {

        document.addEventListener(
            "DOMContentLoaded",
            startElementColoring,
            {
                once: true
            }
        );

    }
    else {

/* =========================================
   GLOBAL ACCESS
========================================= */
        startElementColoring();

    }
window.colorElements = colorElements;
})();