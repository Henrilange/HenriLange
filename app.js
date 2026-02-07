const PASSWORD = "henri-privat";
const STORAGE_KEYS = {
  unlocked: "personal-site-unlocked",
  knowledge: "personal-site-knowledge",
  important: "personal-site-important",
  needs: "personal-site-needs",
  calendar: "personal-site-calendar",
  chat: "personal-site-chat",
};

const lockScreen = document.getElementById("lock-screen");
const app = document.getElementById("app");
const unlockForm = document.getElementById("unlock-form");
const unlockError = document.getElementById("unlock-error");
const lockButton = document.getElementById("lock-button");

const saveButtons = document.querySelectorAll("button[data-save]");
const calendarForm = document.getElementById("calendar-form");
const calendarList = document.getElementById("calendar-list");
const weatherContainer = document.getElementById("weather");
const refreshWeatherButton = document.getElementById("refresh-weather");

const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

const OPEN_METEO_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=53.503&longitude=10.48&current_weather=true&timezone=Europe%2FBerlin";

const unlock = () => {
  lockScreen.classList.add("hidden");
  app.classList.remove("hidden");
  localStorage.setItem(STORAGE_KEYS.unlocked, "true");
};

const lock = () => {
  lockScreen.classList.remove("hidden");
  app.classList.add("hidden");
  localStorage.removeItem(STORAGE_KEYS.unlocked);
  unlockForm.reset();
};

unlockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const password = document.getElementById("password").value.trim();
  if (password === PASSWORD) {
    unlockError.textContent = "";
    unlock();
  } else {
    unlockError.textContent = "Passwort ist falsch. Bitte erneut versuchen.";
  }
});

lockButton.addEventListener("click", lock);

const hydrateTextarea = (id, key) => {
  const element = document.getElementById(id);
  const saved = localStorage.getItem(key);
  if (saved) {
    element.value = saved;
  }
};

hydrateTextarea("knowledge", STORAGE_KEYS.knowledge);
hydrateTextarea("important", STORAGE_KEYS.important);
hydrateTextarea("needs", STORAGE_KEYS.needs);

saveButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetKey = button.dataset.save;
    const textarea = document.getElementById(targetKey);
    localStorage.setItem(STORAGE_KEYS[targetKey], textarea.value);
    button.textContent = "Gespeichert!";
    setTimeout(() => {
      button.textContent = "Speichern";
    }, 1200);
  });
});

const loadCalendar = () => {
  const entries = JSON.parse(localStorage.getItem(STORAGE_KEYS.calendar) || "[]");
  calendarList.innerHTML = "";
  entries.forEach((entry, index) => {
    const li = document.createElement("li");
    const info = document.createElement("span");
    info.textContent = `${entry.date} — ${entry.title}`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Entfernen";
    remove.addEventListener("click", () => {
      entries.splice(index, 1);
      localStorage.setItem(STORAGE_KEYS.calendar, JSON.stringify(entries));
      loadCalendar();
    });

    li.append(info, remove);
    calendarList.appendChild(li);
  });
};

calendarForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const date = document.getElementById("event-date").value;
  const title = document.getElementById("event-title").value.trim();
  if (!date || !title) {
    return;
  }
  const entries = JSON.parse(localStorage.getItem(STORAGE_KEYS.calendar) || "[]");
  entries.unshift({ date, title });
  localStorage.setItem(STORAGE_KEYS.calendar, JSON.stringify(entries));
  calendarForm.reset();
  loadCalendar();
});

loadCalendar();

const updateWeather = async () => {
  weatherContainer.innerHTML = "<p>Aktualisiere...</p>";
  try {
    const response = await fetch(OPEN_METEO_URL);
    if (!response.ok) {
      throw new Error("Fehler beim Laden der Wetterdaten.");
    }
    const data = await response.json();
    const current = data.current_weather;
    const time = new Date(current.time).toLocaleTimeString("de-DE", {
      hour: "2-digit",
      minute: "2-digit",
    });
    weatherContainer.innerHTML = `
      <p><strong>Temperatur:</strong> ${current.temperature}°C</p>
      <p><strong>Wind:</strong> ${current.windspeed} km/h</p>
      <p><strong>Stand:</strong> ${time} Uhr</p>
    `;
  } catch (error) {
    weatherContainer.innerHTML = `<p>${error.message}</p>`;
  }
};

refreshWeatherButton.addEventListener("click", updateWeather);
updateWeather();

const renderChat = () => {
  const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.chat) || "[]");
  chatMessages.innerHTML = "";
  messages.forEach((message) => {
    const bubble = document.createElement("div");
    bubble.className = `chat-message ${message.role}`;
    bubble.textContent = message.text;
    chatMessages.appendChild(bubble);
  });
  chatMessages.scrollTop = chatMessages.scrollHeight;
};

const addChatMessage = (role, text) => {
  const messages = JSON.parse(localStorage.getItem(STORAGE_KEYS.chat) || "[]");
  messages.push({ role, text });
  localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(messages));
  renderChat();
};

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = chatInput.value.trim();
  if (!text) {
    return;
  }
  addChatMessage("user", text);
  chatInput.value = "";
  addChatMessage(
    "bot",
    "Ich habe deine Nachricht gespeichert. Wenn du echten ChatGPT-Zugriff willst, kannst du später eine API anbinden."
  );
});

renderChat();

if (localStorage.getItem(STORAGE_KEYS.unlocked) === "true") {
  unlock();
}
