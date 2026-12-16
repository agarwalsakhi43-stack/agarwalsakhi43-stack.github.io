
/* =================================
   DATA LAB — INTERACTIVE 3D GLOBE
================================= */

(() => {

    const canvas =
        document.getElementById("economic-globe");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const size = 640;
    const center = size / 2;
    const radius = 255;
    const radians = Math.PI / 180;

    let rotation = -77.21 * radians;

    const tilt = 15 * radians;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let playing = false;
    let frame = null;
    let lastTime = 0;
    let dragging = false;
    let previousX = 0;

    const toggle =
        document.getElementById("globe-toggle");


    /* COUNTRY LOCATIONS */

    const countries = {

        india: {
            name: "India",
            city: "New Delhi",
            lat: 28.61,
            lon: 77.21
        },

        usa: {
            name: "United States",
            city: "New York",
            lat: 40.71,
            lon: -74.00
        },

        china: {
            name: "China",
            city: "Shanghai",
            lat: 31.23,
            lon: 121.47
        },

        uk: {
            name: "United Kingdom",
            city: "London",
            lat: 51.51,
            lon: -0.13
        },

        singapore: {
            name: "Singapore",
            city: "Singapore",
            lat: 1.35,
            lon: 103.82
        }

    };

    let selected = "india";


    /* 3D SPHERE PROJECTION */

    function project(lat, lon) {

        const a = lat * radians;
        const b = lon * radians + rotation;

        const x = Math.cos(a) * Math.sin(b);

        const y =
            Math.sin(a) * Math.cos(tilt) -
            Math.cos(a) * Math.cos(b) *
            Math.sin(tilt);

        const z =
            Math.sin(a) * Math.sin(tilt) +
            Math.cos(a) * Math.cos(b) *
            Math.cos(tilt);

        return {
            x: center + radius * x,
            y: center - radius * y,
            visible: z >= 0
        };

    }


    /* DRAW LATITUDE AND LONGITUDE */

    function drawLine(points) {

        ctx.beginPath();

        let drawing = false;

        points.forEach(([lat, lon]) => {

            const p = project(lat, lon);

            if (!p.visible) {
                drawing = false;
                return;
            }

            if (!drawing) {
                ctx.moveTo(p.x, p.y);
                drawing = true;
            } else {
                ctx.lineTo(p.x, p.y);
            }

        });

        ctx.stroke();

    }
    
/* DRAW GEOGRAPHICAL LAND OUTLINES */

function drawContinents() {

    if (!window.worldLand) return;

    ctx.save();

    ctx.strokeStyle = "#C5AB73";
    ctx.lineWidth = 1.5;

    function drawRing(ring) {

        const points = ring.map(
            ([lon, lat]) => [lat, lon]
        );

        drawLine(points);

    }

    window.worldLand.features.forEach(feature => {

        const geometry = feature.geometry;

        if (!geometry) return;

        if (geometry.type === "Polygon") {

            geometry.coordinates.forEach(drawRing);

        }

        if (geometry.type === "MultiPolygon") {

            geometry.coordinates.forEach(polygon => {

                polygon.forEach(drawRing);

            });

        }

    });

    ctx.restore();

}


    /* DRAW THE GLOBE */

    function draw() {

        ctx.clearRect(0, 0, size, size);

        const gradient = ctx.createRadialGradient(
            240, 220, 20,
            center, center, radius
        );

        gradient.addColorStop(0, "#29465F");
        gradient.addColorStop(1, "#101E30");

        ctx.beginPath();

        ctx.arc(
            center, center, radius,
            0, Math.PI * 2
        );

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle =
            "rgba(197, 171, 115, 0.50)";

        ctx.lineWidth = 1.2;
        ctx.stroke();


        /* Latitude lines */

        for (let lat = -80; lat <= 80; lat += 20) {

            const points = [];

            for (
                let lon = -180;
                lon <= 180;
                lon += 2
            ) {
                points.push([lat, lon]);
            }

            drawLine(points);

        }


        /* Longitude lines */

        for (let lon = -180; lon < 180; lon += 20) {

            const points = [];

            for (
                let lat = -90;
                lat <= 90;
                lat += 2
            ) {
                points.push([lat, lon]);
            }

            drawLine(points);

        }
        drawContinents();

        /* Country location markers */

        Object.entries(countries).forEach(
            ([key, country]) => {

                const p = project(
                    country.lat,
                    country.lon
                );

                if (!p.visible) return;

                const active = key === selected;

                ctx.beginPath();

                ctx.arc(
                    p.x, p.y,
                    active ? 15 : 9,
                    0, Math.PI * 2
                );

                ctx.fillStyle =
                    "rgba(197, 171, 115, 0.18)";

                ctx.fill();

                ctx.beginPath();

                ctx.arc(
                    p.x, p.y,
                    active ? 5 : 3,
                    0, Math.PI * 2
                );

                ctx.fillStyle = "#EBD09A";
                ctx.fill();

                if (active) {

                    ctx.fillStyle = "#F7F4ED";
                    ctx.font = "15px Arial";

                    ctx.textAlign =
                        p.x > center + 120
                        ? "right" : "left";

                    ctx.fillText(
                        country.city,
                        p.x > center + 120
                        ? p.x - 12 : p.x + 12,
                        p.y - 13
                    );

                }

            }
        );

    }


    /* AUTOMATIC ROTATION */

    function animate(time) {

        if (!playing) return;

        const elapsed = lastTime
            ? Math.min(time - lastTime, 50)
            : 0;

        lastTime = time;

        rotation += elapsed * 0.00015;

        draw();

        frame = requestAnimationFrame(animate);

    }


    function setPlaying(value) {

        playing = value;

        if (frame !== null) {
            cancelAnimationFrame(frame);
        }

        frame = null;
        lastTime = 0;

        toggle.textContent = playing
            ? "Pause rotation"
            : "Play rotation";

        if (playing) {
            frame = requestAnimationFrame(animate);
        }

    }


    /* MOUSE AND TOUCH DRAGGING */

    canvas.addEventListener("pointerdown", event => {

        dragging = true;
        previousX = event.clientX;

        setPlaying(false);

        canvas.setPointerCapture(event.pointerId);

    });

    canvas.addEventListener("pointermove", event => {

        if (!dragging) return;

        const movement =
            event.clientX - previousX;

        rotation += movement * 0.008;

        previousX = event.clientX;

        draw();

    });

    function stopDragging() {
        dragging = false;
    }

    canvas.addEventListener(
        "pointerup", stopDragging
    );

    canvas.addEventListener(
        "pointercancel", stopDragging
    );

    canvas.addEventListener(
        "lostpointercapture", stopDragging
    );


    /* KEYBOARD CONTROLS */

    canvas.addEventListener("keydown", event => {

        if (
            event.key !== "ArrowLeft" &&
            event.key !== "ArrowRight"
        ) return;

        event.preventDefault();

        setPlaying(false);

        rotation += event.key === "ArrowLeft"
            ? -0.12 : 0.12;

        draw();

    });


    /* COUNTRY SELECTION */

    const buttons =
        document.querySelectorAll("[data-country]");

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            selected = button.dataset.country;

            const country = countries[selected];

            if (!country) return;

            setPlaying(false);

            rotation = -country.lon * radians;

            document.getElementById(
                "country-name"
            ).textContent = country.name;

            document.getElementById(
                "country-location"
            ).textContent =
                "Featured location: " + country.city;

            buttons.forEach(item => {

                item.setAttribute(
                    "aria-pressed",
                    String(item === button)
                );

            });

            draw();

        });

    });


    /* PLAY AND PAUSE BUTTON */

    toggle.addEventListener("click", () => {

        setPlaying(!playing);

    });


    /* RESPECT REDUCED MOTION */

    reducedMotion.addEventListener("change", event => {

        if (event.matches) {
            setPlaying(false);
        }

    });


    /* INITIALISE */

    draw();

    setPlaying(!reducedMotion.matches);

})();
