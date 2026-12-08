document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll(".nav-toggle").forEach((toggle) => {
    const navigation = document.getElementById(
      toggle.getAttribute("aria-controls"),
    );
    if (!navigation) return;

    const setMenuOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute(
        "aria-label",
        open ? "Close navigation" : "Open navigation",
      );
      navigation.classList.toggle("open", open);
    };

    toggle.addEventListener("click", () => {
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    navigation.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => setMenuOpen(false)),
    );
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });
    document.addEventListener("click", (event) => {
      if (!toggle.contains(event.target) && !navigation.contains(event.target)) {
        setMenuOpen(false);
      }
    });
  });

  const topButton = document.createElement("button");
  topButton.type = "button";
  topButton.className = "back-to-top";
  topButton.setAttribute("aria-label", "Back to top");
  topButton.title = "Back to top";
  topButton.innerHTML = "↑";
  document.body.appendChild(topButton);
  const toggleTop = () =>
    topButton.classList.toggle("show", window.scrollY > 350);
  window.addEventListener("scroll", toggleTop, { passive: true });
  topButton.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
  toggleTop();

  const cityGrid = document.getElementById("cityGrid");
  const attractionGrid = document.getElementById("attractionGrid");
  const modal =
    cityGrid || attractionGrid ? document.createElement("div") : null;

  if (modal) {
    modal.className = "site-modal";
    modal.innerHTML =
      '<div class="site-modal-backdrop"></div><div class="site-modal-card" role="dialog" aria-modal="true"><button class="site-modal-close" aria-label="Close">×</button><div class="site-modal-content"></div></div>';
    document.body.appendChild(modal);
  }

  const modalContent = modal?.querySelector(".site-modal-content");
  const closeModal = () => modal?.classList.remove("open");
  modal
    ?.querySelector(".site-modal-close")
    ?.addEventListener("click", closeModal);
  modal
    ?.querySelector(".site-modal-backdrop")
    ?.addEventListener("click", closeModal);
  if (modal) {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }
  const openModal = (html) => {
    if (!modalContent) return;
    modalContent.innerHTML = html;
    modal.classList.add("open");
  };

  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (ch) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[ch],
    );
  const dataUrl = "../data/travel-data.json";
  let travelData = { cities: [], attractions: [], restaurants: [] };
  const restaurantGroups = document.getElementById("restaurantGroups");

  function cityCard(item) {
    return `<article class="city-card"><div class="city-image ${escapeHtml(item.imageClass)}"><div class="city-number">${escapeHtml(item.id.slice(-2))}</div><div class="city-category">${escapeHtml(item.type)}</div></div><div class="city-content"><h3>${escapeHtml(item.name)}</h3><p class="city-location">📍 ${escapeHtml(item.region)}</p><p class="city-description">${escapeHtml(item.summary)}</p><a href="#" class="city-button city-explore" data-id="${escapeHtml(item.id)}">Explore City →</a></div></article>`;
  }
  function attractionCard(item) {
    return `<article class="attraction-card"><div class="attraction-image ${escapeHtml(item.imageClass)}"><div class="attraction-number">${escapeHtml(item.id.slice(-2))}</div><div class="attraction-category">${escapeHtml(item.type)}</div></div><div class="attraction-content"><h3>${escapeHtml(item.name)}</h3><p class="attraction-location">📍 ${escapeHtml(item.city)}</p><p class="attraction-description">${escapeHtml(item.summary)}</p><a href="#" class="city-button attraction-explore" data-id="${escapeHtml(item.id)}">View Details →</a></div></article>`;
  }
  function renderDataPage(kind) {
    const isCity = kind === "cities";
    const list = travelData[kind];
    const grid = isCity ? cityGrid : attractionGrid;
    if (!grid) return;

    grid.innerHTML = list.map(isCity ? cityCard : attractionCard).join("");

    const headingCount = document.querySelector(
      isCity ? ".cities-count" : ".attractions-count",
    );
    if (headingCount) {
      headingCount.textContent = `${list.length} ${isCity ? "destinations" : "attractions"}`;
    }
  }
  function restaurantCard(item) {
    return `<article class="restaurant-card" data-id="${escapeHtml(item.id)}"><div class="restaurant-image ${escapeHtml(item.imageClass)}"><span class="restaurant-number">${escapeHtml(item.id.slice(-2))}</span><span class="restaurant-category">${escapeHtml(item.type)}</span></div><div class="restaurant-content"><h3>${escapeHtml(item.name)}</h3><p class="restaurant-location">📍 ${escapeHtml(item.city)}</p><p class="restaurant-description">${escapeHtml(item.summary)}</p><div class="restaurant-info"><span><strong>₽${item.price.toLocaleString("en-US")}</strong> avg. check</span><span class="rating">★ ${item.rating.toFixed(1)}</span></div><a href="../HTML/reviews.html" class="restaurant-button">Leave a Review →</a></div></article>`;
  }
  function renderRestaurants(list) {
    if (!restaurantGroups) return;
    const cities = [...new Set(list.map((item) => item.city))];
    restaurantGroups.innerHTML = cities.length
      ? cities
          .map((city) => {
            const group = list.filter((item) => item.city === city);
            return `<section class="city-restaurant-section"><div class="city-heading"><div><h2>Restaurants in ${escapeHtml(city)}</h2></div><p class="restaurant-count">${group.length} restaurants</p></div><div class="restaurant-grid">${group.map(restaurantCard).join("")}</div></section>`;
          })
          .join("")
      : '<p class="data-empty">No matching restaurants. Try changing or resetting the filters.</p>';
  }
  function openRecord(item, kind) {
    if (!item) return;
    const label = item.type;
    const extra =
      kind === "cities"
        ? `<div class="modal-facts"><div><span>Best time</span><strong>${escapeHtml(item.bestTime)}</strong></div><div><span>Typical daily budget</span><strong>${escapeHtml(item.budget)}</strong></div></div><h3>Top places</h3><p>${escapeHtml(item.highlights)}</p>`
        : `<h3>Tags</h3><p>${(item.tags || []).map(escapeHtml).join(" · ")}</p>`;
    openModal(
      `<div class="modal-eyebrow">${escapeHtml(label).toUpperCase()}</div><h2>${escapeHtml(item.name)}</h2><p class="modal-location">📍 ${escapeHtml(item.region || item.city)}</p><p>${escapeHtml(item.description || item.summary)}</p>${extra}<div class="modal-actions"><a href="../HTML/attractions.html" class="modal-primary">Explore attractions →</a><a href="../HTML/restaurants.html" class="modal-secondary">Find restaurants</a></div>`,
    );
  }
  fetch(dataUrl)
    .then((response) => {
      if (!response.ok)
        throw new Error(`Data request failed (${response.status})`);
      return response.json();
    })
    .then((data) => {
      travelData = data;
      renderDataPage("cities");
      renderDataPage("attractions");
      renderRestaurants(data.restaurants);
      document.dispatchEvent(new Event("travel-data-ready"));
    })
    .catch((error) => {
      console.error("Could not load travel-data.json:", error);
      document
        .querySelectorAll(".city-grid,.attraction-grid,#restaurantGroups")
        .forEach(
          (grid) =>
            (grid.innerHTML =
              '<p class="data-empty">Travel data could not be loaded. Start the site with Live Server and check the JSON path.</p>'),
        );
    });
  document.addEventListener("click", (event) => {
    const cityButton = event.target.closest(".city-explore");
    if (cityButton) {
      event.preventDefault();
      const item = travelData.cities.find(
        (x) => x.id === cityButton.dataset.id,
      );
      if (item) openRecord(item, "cities");
    }
    const attractionButton = event.target.closest(".attraction-explore");
    if (attractionButton) {
      event.preventDefault();
      const item = travelData.attractions.find(
        (x) => x.id === attractionButton.dataset.id,
      );
      if (item) openRecord(item, "attractions");
    }
  });

  const planner = document.getElementById("buildTrip");
  if (planner) {
    const interests = document.querySelectorAll(".interest-chip");
    let selected = "culture";
    interests.forEach((btn) =>
      btn.addEventListener("click", () => {
        interests.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selected = btn.dataset.interest;
      }),
    );
    planner.addEventListener("click", () => {
      const days = Number(document.getElementById("tripDays").value);
      const plans = {
        culture: [
          "Day 1 — Moscow: Red Square & Kremlin",
          "Day 2 — Museums and historic center",
          "Day 3 — Parks & local neighborhoods",
          "Day 4 — Saint Petersburg: Hermitage",
          "Day 5 — Peterhof & Nevsky Prospekt",
          "Day 6 — Kazan cultural day",
          "Day 7 — Flexible / extra city",
        ],
        food: [
          "Day 1 — Moscow food tour",
          "Day 2 — Traditional Russian breakfast & dinner",
          "Day 3 — Restaurant discovery",
          "Day 4 — Saint Petersburg local cuisine",
          "Day 5 — Market & street food",
          "Day 6 — Kazan Tatar cuisine",
          "Day 7 — Favorite restaurant repeat",
        ],
        nature: [
          "Day 1 — Moscow parks",
          "Day 2 — Sochi coast",
          "Day 3 — Rosa Khutor mountains",
          "Day 4 — National park day",
          "Day 5 — Lake Baikal route",
          "Day 6 — Scenic viewpoints",
          "Day 7 — Relax & explore",
        ],
        city: [
          "Day 1 — Moscow center",
          "Day 2 — Metro & neighborhoods",
          "Day 3 — Saint Petersburg canals",
          "Day 4 — Nevsky Prospekt",
          "Day 5 — Kazan city life",
          "Day 6 — Vladivostok waterfront",
          "Day 7 — Free exploration",
        ],
      };
      const list = plans[selected].slice(0, days >= 10 ? 7 : days);
      const result = document.getElementById("plannerResult");
      result.hidden = false;
      result.innerHTML = `<div><p class="section-label">YOUR STARTING ITINERARY</p><h3>${days >= 10 ? "10+ day" : days + "-day"} ${selected} trip</h3></div><ol>${list.map((x) => `<li>${x}</li>`).join("")}</ol><a href="../HTML/cities.html" class="planner-link">Explore destinations →</a>`;
    });
  }

  const filterCity = document.getElementById("restaurantCity");
  const priceMin = document.getElementById("restaurantPriceMin");
  const priceMax = document.getElementById("restaurantPriceMax");
  const ratingMin = document.getElementById("restaurantRatingMin");
  const ratingMax = document.getElementById("restaurantRatingMax");
  const restaurantSearch = document.getElementById("restaurantSearch");
  const resetButton = document.getElementById("resetRestaurantFilters");
  const resultText = document.getElementById("restaurantFilterResults");
  const toggleFilters = document.getElementById("toggleRestaurantFilters");
  const filtersPanel = document.getElementById("restaurantFiltersPanel");
  if (filterCity && priceMin && priceMax && ratingMin && ratingMax) {
    if (toggleFilters && filtersPanel)
      toggleFilters.addEventListener("click", function () {
        const open = this.getAttribute("aria-expanded") === "true";
        this.setAttribute("aria-expanded", String(!open));
        filtersPanel.hidden = open;
        filtersPanel.classList.toggle("filter-open", !open);
      });
    const quick = document.createElement("div");
    quick.className = "quick-filters";
    quick.innerHTML =
      '<span>Quick filters</span><button type="button" data-price="0-2500">Under ₽2,500</button><button type="button" data-price="2500-4000">₽2,500–4,000</button><button type="button" data-price="4000-99999">₽4,000+</button><button type="button" data-rating="4.7">4.7+ rating</button>';
    filtersPanel?.querySelector(".filter-grid")?.after(quick);
    function applyFilters() {
      const city = filterCity.value,
        min = parseFloat(priceMin.value),
        max = parseFloat(priceMax.value),
        rmin = parseFloat(ratingMin.value),
        rmax = parseFloat(ratingMax.value),
        keyword = (restaurantSearch?.value || "").trim().toLowerCase();
      const matches = travelData.restaurants.filter(
        (item) =>
          (city === "all" || item.city === city) &&
          (!Number.isFinite(min) || item.price >= min) &&
          (!Number.isFinite(max) || item.price <= max) &&
          (!Number.isFinite(rmin) || item.rating >= rmin) &&
          (!Number.isFinite(rmax) || item.rating <= rmax) &&
          (!keyword ||
            `${item.name} ${item.city} ${item.type} ${item.summary}`
              .toLowerCase()
              .includes(keyword)),
      );
      renderRestaurants(matches);
      if (resultText)
        resultText.textContent = `Showing ${matches.length} restaurant${matches.length === 1 ? "" : "s"}`;
    }
    [filterCity, priceMin, priceMax, ratingMin, ratingMax, restaurantSearch]
      .filter(Boolean)
      .forEach((input) =>
        ["input", "change"].forEach((event) =>
          input.addEventListener(event, applyFilters),
        ),
      );
    quick.addEventListener("click", (e) => {
      if (e.target.tagName !== "BUTTON") return;
      if (e.target.dataset.price) {
        const [a, b] = e.target.dataset.price.split("-");
        priceMin.value = Number(a) ? a : "";
        priceMax.value = b === "99999" ? "" : b;
      }
      if (e.target.dataset.rating) {
        ratingMin.value = e.target.dataset.rating;
        ratingMax.value = "";
      }
      applyFilters();
    });
    resetButton?.addEventListener("click", () => {
      filterCity.value = "all";
      priceMin.value = priceMax.value = ratingMin.value = ratingMax.value = "";
      if (restaurantSearch) restaurantSearch.value = "";
      applyFilters();
    });
    document.addEventListener("travel-data-ready", applyFilters);
  }

  let activeReviewFilter = "all";
  const applyReviewFilter = () => {
    document.querySelectorAll(".review-card").forEach((card) => {
      const filteredOut =
        activeReviewFilter !== "all" &&
        card.dataset.city !== activeReviewFilter;
      card.hidden = filteredOut;
      card.classList.toggle("filtered-out", filteredOut);
    });
  };
  const reviewForm = document.querySelector(".review-form");
  if (reviewForm) {
    const reviewStorageKey = "russiaTravelReviews";
    const reviewGrid = document.querySelector(".review-grid");
    const readSavedReviews = () => {
      try {
        const reviews = JSON.parse(localStorage.getItem(reviewStorageKey) || "[]");
        return Array.isArray(reviews) ? reviews : [];
      } catch {
        return [];
      }
    };
    const savedReviews = readSavedReviews();
    const parkCities = {
      "Gorky Park": "Moscow",
      "Zaryadye Park": "Moscow",
      Tsaritsyno: "Moscow",
      "Sokolniki Park": "Moscow",
      "Izmailovsky Park": "Moscow",
      "Olympic Park": "Sochi",
      "Sochi Arboretum": "Sochi",
      "300th Anniversary Park": "Saint Petersburg",
      "Yelagin Island": "Saint Petersburg",
      "Kislovodsk National Park": "Kislovodsk",
      "Ruskeala Mountain Park": "Sortavala",
      "Curonian Spit National Park": "Kaliningrad",
    };
    const reviewCityFor = (place) => {
      const option = [...reviewForm.querySelector("#place").options].find(
        (item) => item.value === place,
      );
      const group = option?.closest("optgroup")?.label || "";
      return group.includes("—")
        ? group.split("—").pop().trim()
        : parkCities[place] || "Other";
    };
    const renderSavedReviews = () => {
      if (!reviewGrid) return;
      reviewGrid
        .querySelectorAll(".saved-review-card")
        .forEach((card) => card.remove());
      [...savedReviews].reverse().forEach((review) => {
        const card = document.createElement("article");
        card.className = "review-card saved-review-card";
        card.dataset.city = review.city;
        card.innerHTML = `<div class="review-top"><div class="review-avatar">G</div><div><h3>Guest</h3><p>${escapeHtml(review.city)}</p></div><div class="stars">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</div></div><div class="review-place">${escapeHtml(review.place)}</div><p class="review-text">${escapeHtml(review.comment)}</p>`;
        reviewGrid.prepend(card);
      });
      applyReviewFilter();
    };
    renderSavedReviews();

    const successPopup = document.createElement("div");
    successPopup.className = "review-success-popup";
    successPopup.innerHTML =
      '<div class="review-success-backdrop"></div><div class="review-success-card" role="dialog" aria-modal="true" aria-labelledby="reviewSuccessTitle"><div class="review-success-icon">✓</div><h3 id="reviewSuccessTitle">Thank you for your review!</h3><p>Your review has been submitted successfully.</p><button type="button" class="review-success-close">Close</button></div>';
    document.body.appendChild(successPopup);
    const closeSuccessPopup = () => successPopup.classList.remove("open");
    successPopup
      .querySelector(".review-success-close")
      .addEventListener("click", closeSuccessPopup);
    successPopup
      .querySelector(".review-success-backdrop")
      .addEventListener("click", closeSuccessPopup);
    reviewForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!reviewForm.checkValidity()) {
        reviewForm.reportValidity();
        return;
      }
      const formData = new FormData(reviewForm);
      const review = {
        place: formData.get("place"),
        comment: formData.get("comment").trim(),
        rating: Number(formData.get("rating")),
        city: reviewCityFor(formData.get("place")),
      };
      savedReviews.unshift(review);
      try {
        localStorage.setItem(reviewStorageKey, JSON.stringify(savedReviews));
      } catch (error) {
        console.error("Could not save review to localStorage:", error);
      }
      renderSavedReviews();
      successPopup.classList.add("open");
      reviewForm.reset();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeSuccessPopup();
    });
  }

  const reviewFilters = document.querySelectorAll(".review-filter");
  reviewFilters.forEach((btn) =>
    btn.addEventListener("click", () => {
      reviewFilters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeReviewFilter = btn.dataset.reviewFilter;
      applyReviewFilter();
    }),
  );
});
