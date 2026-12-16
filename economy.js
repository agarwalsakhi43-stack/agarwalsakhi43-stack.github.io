
/* =================================
   DATA LAB — ECONOMIC INDICATORS
   Source: World Bank WDI
================================= */

(() => {

    const countryCodes = {
        india: "IND",
        usa: "USA",
        china: "CHN",
        uk: "GBR",
        singapore: "SGP"
    };

    const indicators = {
        gdp: "NY.GDP.MKTP.CD",
        growth: "NY.GDP.MKTP.KD.ZG",
        inflation: "FP.CPI.TOTL.ZG"
    };

    const status =
        document.getElementById("data-status");

    const dataset = window.economyData;

    if (
        !Array.isArray(dataset) ||
        !Array.isArray(dataset[1])
    ) {

        status.textContent =
            "Economic data unavailable. Please check the dataset.";

        return;
    }

    const rows = dataset[1].filter(
        row => Number.isFinite(row.value)
    );


    /* FORMAT GDP VALUES */

    function formatGDP(value) {

        if (value >= 1e12) {

            return "$" +
                (value / 1e12).toFixed(2) + "T";

        }

        if (value >= 1e9) {

            return "$" +
                (value / 1e9).toFixed(2) + "B";

        }

        return "$" +
            (value / 1e6).toFixed(2) + "M";

    }


    /* FIND THE LATEST COMMON YEAR */

    const years = [...new Set(
        rows.map(row => Number(row.date))
    )].sort((a, b) => b - a);

    const commonYear = years.find(year =>

        Object.values(countryCodes).every(code =>

            Object.values(indicators).every(indicator =>

                rows.some(row =>

                    row.countryiso3code === code &&
                    row.indicator.id === indicator &&
                    Number(row.date) === year

                )

            )

        )

    );


    /* FIND AN ECONOMIC INDICATOR */

    function findIndicator(code, indicator) {

        const matching = rows.filter(row =>

            row.countryiso3code === code &&
            row.indicator.id === indicator

        );

        matching.sort(
            (a, b) => Number(b.date) - Number(a.date)
        );

        if (commonYear !== undefined) {

            return matching.find(
                row => Number(row.date) === commonYear
            );

        }

        return matching[0];

    }


    /* UPDATE AN INDICATOR CARD */

    function updateCard(key, row, formatter, unit) {

        const valueElement =
            document.getElementById(key + "-value");

        const yearElement =
            document.getElementById(key + "-year");

        valueElement.textContent = row
            ? formatter(row.value)
            : "—";

        yearElement.textContent = row
            ? row.date + " · " + unit
            : "Data unavailable";

    }


    /* UPDATE THE SELECTED ECONOMY */

    function showEconomy(country) {

        const code = countryCodes[country];

        if (!code) return;

        const gdp = findIndicator(
            code, indicators.gdp
        );

        const growth = findIndicator(
            code, indicators.growth
        );

        const inflation = findIndicator(
            code, indicators.inflation
        );

        updateCard(
            "gdp",
            gdp,
            formatGDP,
            "Current US$"
        );

        updateCard(
            "growth",
            growth,
            value => value.toFixed(2) + "%",
            "Annual"
        );

        updateCard(
            "inflation",
            inflation,
            value => value.toFixed(2) + "%",
            "Annual CPI"
        );

        status.textContent =
            commonYear !== undefined
            ? "Comparison year: " + commonYear +
              ". Latest shared year across all five economies."
            : "Latest available observations. Years may differ.";

    }


    /* CONNECT COUNTRY BUTTONS */

    document.querySelectorAll(
        "[data-country]"
    ).forEach(button => {

        button.addEventListener("click", () => {

            showEconomy(button.dataset.country);

        });

    });


    /* DEFAULT COUNTRY */

    showEconomy("india");

})();
