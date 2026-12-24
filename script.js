// The public REST API that returns a list of 10 sample users
const API_URL = "https://jsonplaceholder.typicode.com/users";

// DOM elements: the parts of the page that JavaScript will change
const searchInput = document.getElementById("searchInput");
const loadingBox = document.getElementById("loading");
const errorBox = document.getElementById("error");
const retryBtn = document.getElementById("retryBtn");
const resultCount = document.getElementById("resultCount");
const userGrid = document.getElementById("userGrid");
const noResults = document.getElementById("noResults");

// All users received from the API. Search filters this array.
let allUsers = [];

// ---------- Fetch the data ----------
// "async" lets us use "await", which pauses this function until
// a slow task (like a network request) has finished.
async function loadUsers() {
  // Show the loading state and hide everything else
  loadingBox.hidden = false;
  errorBox.hidden = true;
  noResults.hidden = true;
  resultCount.hidden = true;
  userGrid.innerHTML = "";
  searchInput.disabled = true;

  try {
    // Fetch API: send a GET request. Give up after 10 seconds.
    const response = await fetch(API_URL, {
      signal: AbortSignal.timeout(10000),
    });

    // fetch() does NOT fail on errors such as 404 or 500, so check manually
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }

    // JSON parsing: convert the response text into a JavaScript array
    allUsers = await response.json();

    searchInput.disabled = false;
    filterUsers(); // display the users (keeps any search text)
  } catch (error) {
    // Error handling: runs for network errors, timeouts, bad status or bad JSON
    console.warn("Could not load users:", error.message);
    errorBox.hidden = false;
  } finally {
    // Runs after success and after failure
    loadingBox.hidden = true;
  }
}

// ---------- Build one card (DOM manipulation) ----------
// Creates an element and sets its text. textContent shows API data
// as plain text, so it can never be run as HTML.
function createElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

// Creates one "label: value" row. If a link is given, the value is clickable.
function createRow(label, value, link) {
  const row = createElement("div");
  const description = createElement("dd");

  if (link) {
    const anchor = createElement("a", value);
    anchor.href = link;
    if (link.startsWith("https")) {
      anchor.target = "_blank"; // open websites in a new tab
      anchor.rel = "noopener noreferrer";
    }
    description.appendChild(anchor);
  } else {
    description.textContent = value;
  }

  row.append(createElement("dt", label), description);
  return row;
}

function createUserCard(user) {
  const card = createElement("article", "", "user-card");

  // Initials from the first two words of the name, e.g. "Leanne Graham" -> "LG"
  const initials = user.name
    .replace(/^(Mr|Mrs|Ms|Dr)\.\s*/, "")
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  const top = createElement("div", "", "card-top");
  const avatar = createElement("div", initials, "avatar");
  avatar.setAttribute("aria-hidden", "true");
  top.append(avatar, createElement("h2", user.name));

  // Company and city are nested objects in the JSON
  const details = createElement("dl", "", "details");
  details.append(
    createRow("Email", user.email, "mailto:" + user.email),
    createRow("Phone", user.phone, "tel:" + user.phone.split(" x")[0]),
    createRow("Company", user.company.name),
    createRow("Website", user.website, "https://" + user.website),
    createRow("City", user.address.city)
  );

  card.append(top, details);
  return card;
}

// ---------- Display a list of users ----------
function displayUsers(users) {
  userGrid.innerHTML = ""; // clear old cards first
  users.forEach((user) => userGrid.appendChild(createUserCard(user)));

  resultCount.textContent = `Showing ${users.length} of ${allUsers.length} users`;
  resultCount.hidden = false;
  noResults.hidden = users.length > 0;
}

// ---------- Search ----------
function filterUsers() {
  // Lower case on both sides makes the search case-insensitive
  const query = searchInput.value.trim().toLowerCase();

  const matches = allUsers.filter((user) =>
    [user.name, user.email, user.company.name].some((field) =>
      field.toLowerCase().includes(query)
    )
  );

  displayUsers(matches);
}

// ---------- Events ----------
searchInput.addEventListener("input", filterUsers); // runs on every keystroke
retryBtn.addEventListener("click", loadUsers);

// Fetch the users as soon as the page opens
loadUsers();
