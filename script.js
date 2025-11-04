// === CONFIG ===
const sheetCSV = "https://docs.google.com/spreadsheets/d/e/2PACX-1vTVntAEBYPPJmRAT9Sba2qsyAqLVGw8vwdT37nJDkE_-LcA0cLRuQxMgmLovJ2U1HqYqFt6TTA7lh9/pub?output=csv";

// === HELPER FUNCTIONS ===

// CSV to Array of Objects
function parseCSV(csvText) {
  const [headerLine, ...lines] = csvText.trim().split("\n");
  const headers = headerLine.split(",");
  return lines.map(line => {
    const values = line.split(",");
    return headers.reduce((obj, key, i) => {
      obj[key] = values[i] || "";
      return obj;
    }, {});
  });
}

// Format date
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return isNaN(d) ? dateStr : d.toLocaleDateString() + " " + d.toLocaleTimeString();
}

// === HOMEPAGE FUNCTIONS ===
function renderHomepage(newsArray) {
  const container = document.getElementById("news-container");
  const lastUpdated = document.getElementById("last-updated");
  const searchInput = document.getElementById("search-input");
  const refreshBtn = document.getElementById("refresh-btn");

  if(!container) return;

  // Render cards
  function renderCards(filteredArray) {
    container.innerHTML = "";
    filteredArray.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "flex flex-col rounded-xl bg-white dark:bg-gray-900 shadow-md hover:shadow-lg transition-all duration-300 p-6";
      card.innerHTML = `
        <p class="text-lg font-bold text-[#212529] dark:text-white mb-2">${item.Title}</p>
        <p class="text-sm text-[#6C757D] dark:text-gray-400 mb-2">${item.Summary}</p>
        <p class="text-xs text-gray-500 dark:text-gray-500 mb-3">${item.Source} - ${formatDate(item.Date)}</p>
        <a href="news.html?id=${index}" class="w-full inline-flex justify-center items-center h-9 px-4 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90">View Source</a>
      `;
      container.appendChild(card);
    });
  }

  // Initial render
  renderCards(newsArray);

  // Update last updated
  if(lastUpdated) lastUpdated.textContent = "Last Updated: " + new Date().toLocaleString();

  // Search functionality
  if(searchInput) {
    searchInput.addEventListener("input", (e) => {
      const query = e.target.value.toLowerCase();
      const filtered = newsArray.filter(n => 
        n.Title.toLowerCase().includes(query) || n.Summary.toLowerCase().includes(query)
      );
      renderCards(filtered);
    });
  }

  // Refresh functionality
  if(refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      fetchCSVAndRender();
    });
  }
}

// === NEWS DETAIL FUNCTIONS ===
function renderNewsDetail(newsArray) {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if(id === null) return;

  const item = newsArray[id];
  if(!item) {
    document.getElementById("news-title").textContent = "Article not found";
    document.getElementById("news-content").textContent = "";
    document.getElementById("news-source").textContent = "";
    return;
  }

  document.getElementById("news-title").textContent = item.Title;
  document.getElementById("news-source").textContent = `${item.Source} | Published: ${formatDate(item.Date)}`;
  
  const contentEl = document.getElementById("news-content");
  contentEl.innerHTML = item.Content ? item.Content.replace(/\n/g, "<br>") : item.Summary;

  const linkEl = document.getElementById("news-link");
  if(linkEl) linkEl.href = item.URL || "#";
}

// === FETCH CSV AND RENDER ===
function fetchCSVAndRender() {
  fetch(sheetCSV)
    .then(res => res.text())
    .then(data => {
      const newsArray = parseCSV(data);
      if(document.getElementById("news-container")) {
        renderHomepage(newsArray);
      } else if(document.getElementById("news-title")) {
        renderNewsDetail(newsArray);
      }
    })
    .catch(err => console.error("Error fetching news CSV:", err));
}

// Initial fetch
fetchCSVAndRender();
