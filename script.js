
// Personal website JavaScript

console.log("Welcome to Sakhi's website!");

/* =================================
   SAKHI AGARWAL — PORTFOLIO
   INTERACTIVE FEATURES
================================= */

(() => {

    /* 01. DARK AND LIGHT MODE */

    const themeToggle =
        document.getElementById("theme-toggle");

    const root = document.documentElement;

    function applyTheme(theme) {

        root.setAttribute("data-theme", theme);

        if (themeToggle) {

            themeToggle.textContent =
                theme === "dark"
                ? "☀ Light"
                : "☾ Dark";

            themeToggle.setAttribute(
                "aria-label",
                theme === "dark"
                ? "Switch to light mode"
                : "Switch to dark mode"
            );
        }
    }


    /* Remember the visitor's preference */

    let savedTheme = "light";

    try {
        if (localStorage.getItem("portfolio-theme") === "dark") {
            savedTheme = "dark";
        }
    } catch (error) {
        // Theme still works if storage is unavailable.
    }

    applyTheme(savedTheme);


    /* Change theme when the button is clicked */

    if (themeToggle) {

        themeToggle.addEventListener("click", () => {

            const currentTheme =
                root.getAttribute("data-theme");

            const newTheme =
                currentTheme === "dark"
                ? "light"
                : "dark";

            applyTheme(newTheme);

            try {
                localStorage.setItem(
                    "portfolio-theme",
                    newTheme
                );
            } catch (error) {
                // Continue without saving the preference.
            }

        });
    }


    /* 02. INTERACTIVE GOLD ORBITS */

    const heroVisual =
        document.querySelector(".hero-visual");

    const orbitSystem =
        document.querySelector(".orbit-system");

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (heroVisual && orbitSystem) {

        heroVisual.addEventListener("pointermove", (event) => {

            if (
                reducedMotion.matches ||
                event.pointerType !== "mouse"
            ) {
                return;
            }

            const bounds =
                heroVisual.getBoundingClientRect();

            const x =
                (event.clientX - bounds.left)
                / bounds.width - 0.5;

            const y =
                (event.clientY - bounds.top)
                / bounds.height - 0.5;

            const rotateX = -y * 45;
            const rotateY = x * 45;

            orbitSystem.style.setProperty(
                "--rotate-x",
                `${rotateX}deg`
            );

            orbitSystem.style.setProperty(
                "--rotate-y",
                `${rotateY}deg`
            );

        });


        /* Reset when the cursor leaves */

        heroVisual.addEventListener("pointerleave", () => {

            orbitSystem.style.setProperty(
                "--rotate-x",
                "0deg"
            );

            orbitSystem.style.setProperty(
                "--rotate-y",
                "0deg"
            );

        });
    }

})();
