
let queue = [];
let served = [];
let counter = 0;
let current = null;

const colors = [
    "#0e6b68",
    "#2a8c86",
    "#d9482b",
    "#7a5aa6",
    "#3f7fbf",
    "#b8862b"
];

const $ = id => document.getElementById(id);

const fmt = d => new Date(d).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
});

const mins = ms => (ms / 60000).toFixed(1);

function save() {
    try {
        localStorage.setItem("fcfs-clinic", JSON.stringify({
            queue,
            served,
            counter,
            current
        }));
    } catch(e) {}
}

function load() {
    try {
        const s = JSON.parse(
            localStorage.getItem("fcfs-clinic") || "null"
        );

        if(s) {
            queue = s.queue;
            served = s.served;
            counter = s.counter;
            current = s.current;
        }
    } catch(e) {}
}

function enqueue(name, burst, label) {
    counter++;

    queue.push({
        no: counter,
        name,
        burst: Number(burst),
        label,
        arrival: Date.now()
    });
}

function callNext() {
    if(queue.length === 0) return;

    const p = queue.shift();

    p.start = Date.now();
    p.wait = p.start - p.arrival;

    current = p;
    served.push(p);
}

function render() {

    $("serving").textContent = current
        ? "#" + current.no + " " + current.name +
          " (" + current.label + ")"
        : "No one yet";

    $("next").disabled = queue.length === 0;

    let ahead = 0;
    let rows = "";

    queue.forEach((p, i) => {

        rows += `<tr class="${i === 0 ? "first" : ""}">
            <td>${i + 1}</td>
            <td>#${p.no}</td>
            <td>${esc(p.name)}</td>
            <td>${p.label}</td>
            <td>${fmt(p.arrival)}</td>
            <td>${ahead} min</td>
        </tr>`;

        ahead += p.burst;
    });

    $("queueBox").innerHTML = queue.length
        ? `<table>
            <thead>
                <tr>
                    <th>Position</th>
                    <th>No.</th>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Arrived</th>
                    <th>Est. wait</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>`
        : `<p class="empty">The queue is empty. Add a patient to begin.</p>`;

    const total = queue.reduce((a, p) => a + p.burst, 0);

    $("bar").innerHTML = queue.map((p, i) =>
        `<div style="width:${(p.burst / total) * 100}%;
        background:${colors[i % colors.length]}"
        title="${esc(p.name)} - ${p.burst} min">
        #${p.no}</div>`
    ).join("");

    $("bar").style.display = queue.length ? "flex" : "none";

    $("doneBox").innerHTML = served.length
        ? `<table>
            <thead>
                <tr>
                    <th>No.</th>
                    <th>Name</th>
                    <th>Service</th>
                    <th>Arrived</th>
                    <th>Called</th>
                    <th>Waiting</th>
                    <th>Turnaround</th>
                </tr>
            </thead>
            <tbody>
                ${
                    served.map(p => `
                    <tr>
                        <td>#${p.no}</td>
                        <td>${esc(p.name)}</td>
                        <td>${p.label}</td>
                        <td>${fmt(p.arrival)}</td>
                        <td>${fmt(p.start)}</td>
                        <td>${mins(p.wait)} min</td>
                        <td>${(Number(mins(p.wait)) + p.burst).toFixed(1)} min</td>
                    </tr>
                    `).join("")
                }
            </tbody>
        </table>`
        : `<p class="empty">No patient has been served yet. Press "Call next patient".</p>`;

    $("sWaiting").textContent = queue.length;
    $("sDone").textContent = served.length;

    const avg = served.length
        ? served.reduce((a, p) => a + p.wait, 0) / served.length
        : 0;

    $("sAvg").textContent = mins(avg);

    save();
}

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

$("add").onclick = () => {

    const name = $("name").value.trim();

    if(!name) {
        $("name").focus();
        return;
    }

    const sel = $("svc");

    enqueue(
        name,
        sel.value,
        sel.options[sel.selectedIndex].text.split(" (")[0]
    );

    $("name").value = "";
    $("name").focus();

    render();
};

$("name").addEventListener("keydown", e => {
    if(e.key === "Enter") {
        $("add").click();
    }
});

$("next").onclick = () => {
    callNext();
    render();
};

$("sample").onclick = () => {

    [
        ["Gojo Satoru", 10, "Consultation"],
        ["Alice Woderland", 20, "Laboratory"],
        ["Naruto Uzumaki", 15, "Check-up"],
        ["Rene Batterbonia", 30, "Dental"]
    ].forEach(p => enqueue(p[0], p[1], p[2]));

    render();
};

$("reset").onclick = () => {

    if(confirm("Clear the queue and served list?")) {

        queue = [];
        served = [];
        counter = 0;
        current = null;

        render();
    }
};

load();
render();
