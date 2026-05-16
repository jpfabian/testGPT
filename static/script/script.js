document.addEventListener("DOMContentLoaded", function () {
    setTimeout(() => {
        document.getElementById("loading").style.display = "none";
        document.getElementById("main-content").style.display = "block";
    }, 2000);
});

let names = [];
let fileContent = "";
const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const wheelRadius = 325;
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const qaQuestionContainer = document.getElementById("qa-question");

function updateNames() {
    if (isSpinning) return;
    const nameInput = document.getElementById("text").value;
    names = nameInput.split(/\n/).map(name => name.trim()).filter(name => name !== "");
    drawWheel();
}

function drawWheel() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (names.length === 0) return;

    let slice = (2 * Math.PI) / names.length;
    const colors = ["#00FFFF", "#8A2BE2", "#FF0000", "#00FF00"];

    names.forEach((name, index) => {
        let angle = index * slice;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, wheelRadius, angle, angle + slice);
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();
        ctx.stroke();
        ctx.save();

        let textRadius = wheelRadius - 80;
        let textX = centerX + Math.cos(angle + slice / 2) * textRadius;
        let textY = centerY + Math.sin(angle + slice / 2) * textRadius;

        ctx.translate(textX, textY);
        ctx.rotate(angle + slice / 2);
        ctx.textAlign = "center";
        ctx.fillStyle = (colors[index % colors.length] === "#00FFFF" || colors[index % colors.length] === "#00FF00") ? "black" : "white";
        ctx.font = `bold ${Math.max(16, 24 - names.length)}px Arial`;
        ctx.fillText(name, 0, 5);
        ctx.restore();
    });
}

let isSpinning = false;

function spinWheel() {
    if (names.length === 0 || isSpinning) {
        alert("Add names first!");
        return;
    }

    isSpinning = true;
    qaQuestionContainer.style.display = "none";
    toggleButtons(false);

    let rotation = Math.floor(Math.random() * 360) + 720;
    
    canvas.style.transition = "transform 3s ease-out";
    canvas.style.transform = `rotate(${rotation}deg)`;

    setTimeout(() => {
        canvas.style.transition = "none";
        canvas.style.transform = `rotate(${rotation % 360}deg)`;
        isSpinning = false;
        toggleButtons(true);

        let slice = 360 / names.length;
        let index = Math.floor(((rotation % 364) + (slice / 2)) / slice) % names.length;
        let chosenName = names[names.length - 1 - index];

        document.getElementById("selectedName").innerText = chosenName;
        qaQuestionContainer.style.display = "block";
    }, 3000);
}

// Shuffle
function shuffleNames() {
    if (isSpinning) return;
    names = names.sort(() => Math.random() - 0.5);
    updateTextArea();
    drawWheel();
}

// Sort
function sortNames() {
    if (isSpinning) return;
    names.sort();
    updateTextArea();
    drawWheel();
}

// Update textarea kapag shinaffle or sorting
function updateTextArea() {
    document.getElementById("text").value = names.join("\n");
}

// Enable/Disable buttons
function toggleButtons(enable) {
    document.getElementById("shuffleBtn").disabled = !enable;
    document.getElementById("sortBtn").disabled = !enable;
    document.getElementById("text").disabled = !enable;
}

// Handle File Upload
function processFile() {
    let file = document.getElementById("fileInput").files[0];
    if (!file) {
        alert("Please upload a valid file (.txt or .pdf)");
        return;
    }

    let reader = new FileReader();
    reader.onload = function (event) {
        fileContent = event.target.result;
        alert("File uploaded successfully!");
    };

    if (file.type === "text/plain") {
        reader.readAsText(file);
    } else if (file.type === "application/pdf") {
        alert("PDF processing requires backend support! Use a .txt file for now.");
    } else {
        alert("Unsupported file format! Use .txt files.");
    }
}

// AI Question Generator
function generateQuestion() {
    if (!fileContent) {
        alert("Please upload a file first!");
        return;
    }

    let sentences = fileContent.split(".");
    let randomQuestion = sentences[Math.floor(Math.random() * sentences.length)].trim() + "?";

    document.getElementById("questionBox").innerText = randomQuestion;
}


function processFile() {
    const fileInput = document.getElementById("fileInput");
    if (fileInput.files.length === 0) {
        alert("Please select a file!");
        return;
    }

    const formData = new FormData();
    formData.append("file", fileInput.files[0]);

    fetch("/upload", {
        method: "POST",
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        console.log(data)
    })
    .catch(error => console.error("Error:", error));
}
// Event Listeners
document.getElementById("text").addEventListener("input", updateNames);
canvas.addEventListener("click", spinWheel);
document.getElementById("shuffleBtn").addEventListener("click", shuffleNames);
document.getElementById("sortBtn").addEventListener("click", sortNames);
