
if (!localStorage.getItem("username")) {
    localStorage.setItem("username", username);
}

if (!localStorage.getItem("username")) {
    window.location.href = "login.html";
}

document.addEventListener("submit", function(e) {
    e.preventDefault();   // 🚨 blocks ALL form reloads
});

const chatBox = document.getElementById("chat-box");
let lastBotReply = "";

// 🚨 DEBUG: Detect page reload
window.addEventListener("beforeunload", () => {
    console.log("🚨 RELOAD DETECTED");
});

// ==============================
// 👤 SET USERNAME IN UI
// ==============================
const username = localStorage.getItem("username") || "User";

const greetingDiv = document.getElementById("user-greeting");
if (greetingDiv) {
    greetingDiv.innerText = `Hi ❤️ ${username}`;
}

// ==============================
// 🔊 TEXT TO SPEECH
// ==============================
function speakText(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
}

// ==============================
// 💬 ADD MESSAGE (WITH TIMESTAMP + SPEAK)
// ==============================
function addMessage(sender, text, type) {
    let div = document.createElement("div");
    div.className = `message ${type}`;

    let time = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    // Fix quotes issue
    let safeText = text.replace(/'/g, "\\'");

    if (type === "bot") {
        div.innerHTML = `
            <b>${sender}:</b> ${text}
            <span class="timestamp">${time}</span>
        `;
    } else {
        div.innerHTML = `
            <b>${sender}:</b> ${text}
            <span class="timestamp">${time}</span>
        `;
    }

    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ==============================
// 💬 TYPING ANIMATION
// ==============================
function addTyping() {
    let div = document.createElement("div");
    div.className = "message bot typing";
    div.id = "typing";

    div.innerHTML = `
        <span class="dot"></span>
        <span class="dot"></span>
        <span class="dot"></span>
    `;

    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTyping() {
    let typing = document.getElementById("typing");
    if (typing) typing.remove();
}

// ==============================
// 🚀 SEND MESSAGE
// ==============================
async function sendMessage() {
    let input = document.getElementById("user-input");
    let message = input.value.trim();

    if (!message) return;

    addMessage("You", message, "user");
    input.value = "";

    addTyping();

    try {
        let username = localStorage.getItem("username") || "guest";
        // let res = await fetch("http://127.0.0.1:5000/chat", {

        // let res = await fetch(`${API_URL}/chat`, {
        fetch("/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message, username })
        });

        let data = await res.json();

        removeTyping();
        addMessage("Bot", data.reply, "bot");

        // ✅ KEEP THIS (IMPORTANT)
        lastBotReply = data.reply;

    } catch (error) {
        removeTyping();
        addMessage("Bot", "Server error. Try again.", "bot");
    }
}

// ==============================
// 🎤 VOICE INPUT
// ==============================

function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("❌ Use Chrome for voice feature");
        return;
    }

    let recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;

    let status = document.getElementById("voice-status");

    // ✅ SHOW POPUP
    if (status) {
        status.style.display = "block";
        status.innerText = "🎤 Speak now...";
    }

    recognition.start();

    recognition.onresult = function (event) {
        let text = event.results[0][0].transcript;
        document.getElementById("user-input").value = text;
    };

    recognition.onerror = function () {
        if (status) status.style.display = "none";
    };

    recognition.onend = function () {
        // ✅ HIDE AFTER SPEAKING
        if (status) status.style.display = "none";
    };
}


// ==============================
// 😊 EMOJI PICKER (SAFE)
// ==============================


function toggleEmoji() {
    let picker = document.getElementById("emoji-picker");

    if (!picker) return;

    if (picker.style.display === "block") {
        picker.style.display = "none";
    } else {
        picker.style.display = "block";
    }
}

// Close after selecting emoji
document.querySelector("emoji-picker")
?.addEventListener("emoji-click", event => {
    let input = document.getElementById("user-input");

    if (input) {
        input.value += event.detail.unicode;
    }

    document.getElementById("emoji-picker").style.display = "none";
});


// ==============================
// 🌙 DARK MODE + SAVE STATE + ICON
// ==============================
const toggleBtn = document.getElementById("toggle-mode");

if (toggleBtn) {
    toggleBtn.onclick = () => {
        document.body.classList.toggle("dark");

        // ✅ SAVE MODE
        localStorage.setItem("mode", document.body.classList.contains("dark"));

        // ✅ CHANGE ICON
        toggleBtn.innerText =
            document.body.classList.contains("dark") ? "☀️" : "🌙";
    };
}
// ==============================
// 📎 FILE UPLOAD
// ==============================
document.getElementById("file-upload")?.addEventListener("change", function () {
    let file = this.files[0];
    if (file) {
        addMessage("You", "Uploaded: " + file.name, "user");
    }
});

// ==============================
// 🌟 FLOATING PARTICLES
// ==============================
const canvas = document.getElementById("particles");

if (canvas) {
    const ctx = canvas.getContext("2d");

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    let particles = [];

    for (let i = 0; i < 60; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 3,
            speedY: Math.random() * 1 + 0.5
        });
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        particles.forEach(p => {
            p.y += p.speedY;

            if (p.y > canvas.height) {
                p.y = 0;
                p.x = Math.random() * canvas.width;
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,255,255,0.5)";
            ctx.fill();
        });

        requestAnimationFrame(animateParticles);
    }

    animateParticles();
}

// ==============================
// 🌸 FLOATING EMOJIS
// ==============================
const emojiContainer = document.createElement("div");
emojiContainer.style.position = "fixed";
emojiContainer.style.top = "0";
emojiContainer.style.left = "0";
emojiContainer.style.width = "100%";
emojiContainer.style.height = "100%";
emojiContainer.style.pointerEvents = "none";
document.body.appendChild(emojiContainer);

const lightEmojis = ["🌸","🌼","🌷","💖","✨","🌿","🌹"];
const darkEmojis = ["🐼","🐻","🐨","🦊","🐰","🌙","⭐"];

function createEmoji() {
    const emoji = document.createElement("div");

    let emojis = document.body.classList.contains("dark") ? darkEmojis : lightEmojis;

    emoji.innerText = emojis[Math.floor(Math.random() * emojis.length)];
    emoji.style.position = "absolute";
    emoji.style.left = Math.random() * 100 + "vw";
    emoji.style.top = "100vh";
    emoji.style.fontSize = (20 + Math.random() * 20) + "px";
    emoji.style.animation = "floatUp linear";
    emoji.style.animationDuration = (5 + Math.random() * 5) + "s";

    emojiContainer.appendChild(emoji);

    setTimeout(() => emoji.remove(), 8000);
}

setInterval(createEmoji, 400);

// ==============================
// ⌨️ ENTER KEY SUPPORT
// ==============================
document.getElementById("user-input")?.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});


// 🔊 SPEAK FUNCTION
function speakText(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
}

// 🔊 SPEAK LAST BOT MESSAGE
function speakLastMessage() {
    if (!lastBotReply) {
        alert("No message to speak");
        return;
    }

    speakText(lastBotReply);
}

// ==============================
// 📜 LOAD CHAT HISTORY
// ==============================
// async function loadHistory() {
//     let username = localStorage.getItem("username");

//     if (!username) return;

//     let res = await fetch(`http://127.0.0.1:5000/history/${username}`);
//     let data = await res.json();

//     data.forEach(chat => {
//         addMessage("You", chat[0], "user");
//         addMessage("Bot", chat[1], "bot");
//     });
// }


let historyLoaded = false;

async function loadHistory() {
    if (historyLoaded) return;   // ✅ prevent duplicate load
    historyLoaded = true;

    let username = localStorage.getItem("username");
    if (!username) return;

    try {
        // let res = await fetch(`http://127.0.0.1:5000/history/${username}`);
        // let res = await fetch(`${API_URL}/history/${username}`);
        let res = await fetch(`/history/${username}`);

        // ✅ check API status
        if (!res.ok) {
            console.error("History API failed");
            return;
        }

        let data = await res.json();
        console.log("History data:", data);  

        // ✅ prevent crash
        if (!data || !Array.isArray(data)) {
            console.warn("No history found");
            return;
        }

        data.forEach(chat => {
            addMessage("You", chat[0], "user");
            addMessage("Bot", chat[1], "bot");
        });

    } catch (error) {
        console.error("History error:", error);
    }
}


// window.onload = () => {

//     // ✅ LOAD DARK MODE
//     if (localStorage.getItem("mode") === "true") {
//         document.body.classList.add("dark");
//         document.getElementById("toggle-mode").innerText = "☀️";
//     } else {
//         document.getElementById("toggle-mode").innerText = "🌙";
//     }

//     // ✅ LOAD CHAT HISTORY
//     loadHistory();
// };

window.onload = async () => {

    // ==============================
    // 🌙 LOAD DARK MODE (NO BLINK)
    // ==============================
    if (localStorage.getItem("mode") === "true") {
        document.documentElement.classList.add("dark");
        document.getElementById("toggle-mode").innerText = "☀️";
    } else {
        document.getElementById("toggle-mode").innerText = "🌙";
    }

    // ==============================
    // 📜 LOAD CHAT HISTORY
    // ==============================
    await loadHistory();

    // ==============================
    // 👤 SET USER GREETING (TOP LEFT)
    // ==============================
    const username = localStorage.getItem("username") || "User";

    const greetingDiv = document.getElementById("user-greeting");
    if (greetingDiv) {
        greetingDiv.innerText = `Hi ❤️ ${username}`;
    }

    // ==============================
    // 🤖 AUTO BOT GREETING
    // ==============================
    if (chatBox.childElementCount === 0) {
        addMessage(
            "Bot",
            `Hello ${username}! 😊 How can I help you today?`,
            "bot"
        );
    }
};

async function deleteHistory() {
    let username = localStorage.getItem("username");

    if (!username) return;

    if (!confirm("Delete all chat history?")) return;

    // await fetch(`http://127.0.0.1:5000/delete_history/${username}`, {
    // await fetch(`${API_URL}/delete_history/${username}`, {
    await fetch(`/delete_history/${username}`, {
        method: "DELETE"
    });

  
}

// if (data.status === "success") {
//     localStorage.setItem("username", username);

//     if (data.role === "admin") {
//         window.location.href = "admin.html";  // 👈 ADMIN PANEL
//     } else {
//         window.location.href = "index.html";
//     }
// }

// ==============================
// 🚪 LOGOUT
// ==============================
document.addEventListener("DOMContentLoaded", () => {
    const logoutBtn = document.getElementById("logout-btn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {

            console.log("Logout clicked ✅");

            // clear user
            localStorage.removeItem("username");

            // redirect
            window.location.href = "login.html";
        });
    }
});