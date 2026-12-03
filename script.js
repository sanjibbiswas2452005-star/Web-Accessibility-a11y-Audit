
const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll('[role="tabpanel"]');

function activateTab(index) {
    tabs.forEach((tab, i) => {
        const active = i === index;

        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", active);
        tab.tabIndex = active ? 0 : -1;

        panels[i].hidden = !active;
    });

    tabs[index].focus();
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(index));

    tab.addEventListener("keydown", event => {
        let next = index;

        if (event.key === "ArrowRight") {
            next = (index + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
            next = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
            next = 0;
        } else if (event.key === "End") {
            next = tabs.length - 1;
        } else {
            return;
        }

        event.preventDefault();
        activateTab(next);
    });
});

const foreground = document.getElementById("foreground");
const background = document.getElementById("background");

const foregroundHex = document.getElementById("foregroundHex");
const backgroundHex = document.getElementById("backgroundHex");

const preview = document.getElementById("preview");
const ratio = document.getElementById("ratio");
const error = document.getElementById("colorError");

function hexToRgb(hex) {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
        return null;
    }

    const value = hex.slice(1);

    return [
        parseInt(value.slice(0, 2), 16),
        parseInt(value.slice(2, 4), 16),
        parseInt(value.slice(4, 6), 16)
    ];
}

function getLuminance(hex) {
    const rgb = hexToRgb(hex);

    if (!rgb) return null;

    const channels = rgb.map(value => {
        value = value / 255;

        return value <= 0.04045
            ? value / 12.92
            : Math.pow((value + 0.055) / 1.055, 2.4);
    });

    return (
        0.2126 * channels[0] +
        0.7152 * channels[1] +
        0.0722 * channels[2]
    );
}

function calculateContrast(color1, color2) {
    const lum1 = getLuminance(color1);
    const lum2 = getLuminance(color2);

    if (lum1 === null || lum2 === null) return null;

    const lighter = Math.max(lum1, lum2);
    const darker = Math.min(lum1, lum2);

    return (lighter + 0.05) / (darker + 0.05);
}

function setStatus(id, passed) {
    const element = document.getElementById(id);

    element.textContent = passed ? "PASS" : "FAIL";
    element.className = passed ? "pass" : "fail";
}

function updateChecker() {
    const text = foregroundHex.value.trim();
    const bg = backgroundHex.value.trim();

    const result = calculateContrast(text, bg);

    if (result === null) {
        error.textContent = "Enter valid HEX colors, for example #172554.";
        return;
    }

    error.textContent = "";

    const value = Number(result.toFixed(2));

    ratio.textContent = value + ":1";

    preview.style.color = text;
    preview.style.backgroundColor = bg;

    setStatus("aaNormal", value >= 4.5);
    setStatus("aaLarge", value >= 3);
    setStatus("aaaNormal", value >= 7);
    setStatus("aaaLarge", value >= 4.5);
}

foreground.addEventListener("input", () => {
    foregroundHex.value = foreground.value.toUpperCase();
    updateChecker();
});

background.addEventListener("input", () => {
    backgroundHex.value = background.value.toUpperCase();
    updateChecker();
});

foregroundHex.addEventListener("input", () => {
    const value = foregroundHex.value.trim();

    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        foreground.value = value;
        updateChecker();
    } else {
        error.textContent = "Enter a valid foreground HEX color.";
    }
});

backgroundHex.addEventListener("input", () => {
    const value = backgroundHex.value.trim();

    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        background.value = value;
        updateChecker();
    } else {
        error.textContent = "Enter a valid background HEX color.";
    }
});

document.getElementById("swapBtn").addEventListener("click", () => {
    const temp = foregroundHex.value;

    foregroundHex.value = backgroundHex.value;
    backgroundHex.value = temp;

    foreground.value = foregroundHex.value;
    background.value = backgroundHex.value;

    updateChecker();
});

document.getElementById("resetBtn").addEventListener("click", () => {
    foreground.value = "#172554";
    background.value = "#FFFFFF";

    foregroundHex.value = "#172554";
    backgroundHex.value = "#FFFFFF";

    updateChecker();
});

updateChecker();
