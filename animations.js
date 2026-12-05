
//for only animations
const animationStyles = document.createElement("style");

animationStyles.textContent = `

/* Page entrance */
@keyframes pageEnter {
    from {
        opacity: 0;
        transform: translateY(15px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

header {
    animation: pageEnter 0.6s ease;
}

section {
    animation: pageEnter 0.7s ease backwards;
}

/* New patient animation */
@keyframes patientEnter {
    from {
        opacity: 0;
        transform: translateX(-15px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
    }
}

.patient-enter {
    animation: patientEnter 0.4s ease;
}

/* Patient highlight */
@keyframes patientHighlight {
    0% {
        background: #bce9df;
    }
    100% {
        background: transparent;
    }
}

.patient-highlight {
    animation: patientHighlight 1s ease;
}

/* Statistics animation */
@keyframes numberPop {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.25);
    }
    100% {
        transform: scale(1);
    }
}

.number-pop {
    animation: numberPop 0.3s ease;
}

/* Button effects */
button {
    transition:
        transform 0.2s ease,
        box-shadow 0.2s ease,
        opacity 0.2s ease;
}

button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
}

button:active:not(:disabled) {
    transform: scale(0.96);
}

/* Now serving */
@keyframes servingEnter {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.serving-animation {
    animation: servingEnter 0.4s ease;
}

/* Queue bar */
.bar div {
    transition: width 0.4s ease;
}

`;

document.head.appendChild(animationStyles);

function animateNumber(element) {

    const currentValue = element.textContent;

    if (element.dataset.previousValue === currentValue) {
        return;
    }

    element.dataset.previousValue = currentValue;

    element.classList.remove("number-pop");

    // Restart animation
    void element.offsetWidth;

    element.classList.add("number-pop");
}

const statElements = [
    document.getElementById("sWaiting"),
    document.getElementById("sDone"),
    document.getElementById("sAvg")
];

statElements.forEach(element => {

    const observer = new MutationObserver(() => {
        animateNumber(element);
    });

    observer.observe(element, {
        childList: true,
        characterData: true,
        subtree: true
    });

});

const queueBox = document.getElementById("queueBox");

const queueObserver = new MutationObserver(() => {

    const rows = queueBox.querySelectorAll("tbody tr");

    rows.forEach((row, index) => {

        row.classList.remove("patient-enter");

        void row.offsetWidth;

        row.classList.add("patient-enter");

        row.style.animationDelay = `${index * 0.05}s`;

    });

});

queueObserver.observe(queueBox, {
    childList: true,
    subtree: true
});

const doneBox = document.getElementById("doneBox");

const doneObserver = new MutationObserver(() => {

    const rows = doneBox.querySelectorAll("tbody tr");

    if (rows.length > 0) {

        const latestRow = rows[rows.length - 1];

        latestRow.classList.remove("patient-enter");

        void latestRow.offsetWidth;

        latestRow.classList.add("patient-enter");
    }

});

doneObserver.observe(doneBox, {
    childList: true,
    subtree: true
});

const serving = document.getElementById("serving");

const servingObserver = new MutationObserver(() => {

    serving.classList.remove("serving-animation");

    void serving.offsetWidth;

    serving.classList.add("serving-animation");

});

servingObserver.observe(serving, {
    childList: true,
    characterData: true,
    subtree: true
});

document.addEventListener("DOMContentLoaded", () => {

    document.body.classList.add("page-loaded");

});

console.log("Clinic animations loaded successfully!");
