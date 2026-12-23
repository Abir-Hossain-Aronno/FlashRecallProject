// FlashRecall starter data stored in localStorage
const defaultDecks = [
  {
    title: "Software Engineering Basics",
    cards: [
      {
        front: "What is the main benefit of spaced repetition in active recall?",
        back: "It strengthens long-term memory by reviewing material at increasing intervals just before forgetting."
      },
      {
        front: "What is a Sprint in Scrum?",
        back: "A fixed, time-boxed iteration (usually 1–4 weeks) where a team completes a set of backlog items."
      }
    ]
  },
  {
    title: "Database Design",
    cards: [
      {
        front: "What does a Primary Key guarantee?",
        back: "Every row in a table is uniquely identifiable and cannot be NULL."
      }
    ]
  }
];

let decks = JSON.parse(localStorage.getItem("flashrecall_decks")) || defaultDecks;
let currentDeckIndex = 0;
let currentCardIndex = 0;
let showingBack = false;

function saveDecks() {
  localStorage.setItem("flashrecall_decks", JSON.stringify(decks));
}

function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  const activeBtn = Array.from(document.querySelectorAll(".nav-btn")).find(b => b.getAttribute("onclick").includes(id));
  if (activeBtn) activeBtn.classList.add("active");

  if (id === "dashboard") renderDashboard();
}

function renderDashboard() {
  const list = document.getElementById("deck-list");
  list.innerHTML = "";
  let totalCards = 0;

  decks.forEach((deck, idx) => {
    totalCards += deck.cards.length;
    const div = document.createElement("div");
    div.className = "deck-item";
    div.innerHTML = `<h3>${deck.title}</h3><p>${deck.cards.length} card(s) due</p>`;
    div.onclick = () => startDeck(idx);
    list.appendChild(div);
  });

  document.getElementById("deck-count").textContent = `${decks.length} Decks`;
  document.getElementById("due-count").textContent = `${totalCards} Cards`;
}

function startDeck(index) {
  currentDeckIndex = index;
  currentCardIndex = 0;
  showingBack = false;
  showSection("study");
  renderCard();
}

function renderCard() {
  const deck = decks[currentDeckIndex];
  if (!deck || deck.cards.length === 0) return;

  const card = deck.cards[currentCardIndex];
  document.getElementById("study-deck-title").textContent = deck.title;
  document.getElementById("card-progress").textContent = `Card ${currentCardIndex + 1} of ${deck.cards.length}`;
  document.getElementById("card-side-label").textContent = showingBack ? "BACK" : "FRONT";
  document.getElementById("card-text").textContent = showingBack ? card.back : card.front;

  document.getElementById("show-answer-btn").classList.toggle("hidden", showingBack);
  document.getElementById("rating-buttons").classList.toggle("hidden", !showingBack);
}

function flipCard() {
  showingBack = true;
  renderCard();
}

function rateCard(rating) {
  const deck = decks[currentDeckIndex];
  if (currentCardIndex < deck.cards.length - 1) {
    currentCardIndex++;
    showingBack = false;
    renderCard();
  } else {
    alert(`Session complete for "${deck.title}"! Last rating: ${rating}`);
    showSection("dashboard");
  }
}

document.getElementById("deck-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const title = document.getElementById("deck-title").value.trim();
  const front = document.getElementById("card-front").value.trim();
  const back = document.getElementById("card-back").value.trim();

  let existing = decks.find(d => d.title.toLowerCase() === title.toLowerCase());
  if (existing) {
    existing.cards.push({ front, back });
  } else {
    decks.push({ title, cards: [{ front, back }] });
  }

  saveDecks();
  this.reset();
  alert("Card saved to deck!");
  showSection("dashboard");
});

renderDashboard();
