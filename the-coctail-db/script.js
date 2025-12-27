// TheCocktailDB v1 Free API (no key required)
// Docs: https://www.thecocktaildb.com/api.php

const API = "https://www.thecocktaildb.com/api/json/v1/1";

// Elements
const qInput = document.getElementById("q");
const form = document.getElementById("search-form");
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
const catSelect = document.getElementById("category");
const alcSelect = document.getElementById("alcoholic");
const clearBtn = document.getElementById("clear-filters");
const randomBtn = document.getElementById("random-btn");
const themeToggle = document.getElementById("theme-toggle");

// Modal
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");
const modalContent = document.getElementById("modal-content");

// Storage keys
const FAVORITES_KEY = "cocktails:favorites";
const THEME_KEY = "cocktails:theme";

const applyTheme = (theme) => {
	const chosen = theme === "light" ? "light" : "dark";
	document.documentElement.setAttribute("data-theme", chosen);
	const isDark = chosen === "dark";
	themeToggle.textContent = isDark ? "Dark mode" : "Light mode";
	themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
	try { localStorage.setItem(THEME_KEY, chosen); } catch {}
};

const getFavs = () => {
	try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"); } catch { return []; }
};
const setFavs = (ids) => {
	try { localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids)); } catch {}
};

const setStatus = (msg, isError=false) => {
	statusEl.textContent = msg;
	statusEl.style.color = isError ? "var(--danger)" : "var(--muted)";
};

const fetchJSON = async (url) => {
	const res = await fetch(url);
	if (!res.ok) throw new Error(`Request failed: ${res.status}`);
	return res.json();
};

// API endpoints
const listCategories = () => fetchJSON(`${API}/list.php?c=list`);
const listAlcoholic = () => fetchJSON(`${API}/list.php?a=list`);
const searchByName = (q) => fetchJSON(`${API}/search.php?s=${encodeURIComponent(q)}`);
const filterByCategory = (c) => fetchJSON(`${API}/filter.php?c=${encodeURIComponent(c)}`);
const filterByAlcoholic = (a) => fetchJSON(`${API}/filter.php?a=${encodeURIComponent(a)}`);
const lookupById = (id) => fetchJSON(`${API}/lookup.php?i=${encodeURIComponent(id)}`);
const randomCocktail = () => fetchJSON(`${API}/random.php`);

// Render helpers
const recipeTitle = (d) => d.strDrink || "Untitled";
const recipeThumb = (d) => d.strDrinkThumb || "";
const recipeId = (d) => d.idDrink;

const buildCard = (drink) => {
	const id = recipeId(drink);
	const favs = getFavs();
	const isFav = favs.includes(id);
	return `
		<article class="card" data-id="${id}">
			<div class="thumb">
				<img src="${recipeThumb(drink)}" alt="${recipeTitle(drink)}" loading="lazy" />
				<button class="fav ${isFav ? "active" : ""}" title="Toggle favorite" aria-pressed="${isFav}">★</button>
			</div>
			<div class="card__body">
				<h3 class="title">${recipeTitle(drink)}</h3>
				<p class="meta">${drink.strCategory || ""} ${drink.strAlcoholic ? "· " + drink.strAlcoholic : ""}</p>
				<button class="btn open">View</button>
			</div>
		</article>
	`;
};

const renderList = (drinks) => {
	if (!drinks || !drinks.length) {
		resultsEl.innerHTML = '<p class="status">No results. Try another search or filter.</p>';
		return;
	}
	resultsEl.innerHTML = drinks.map(buildCard).join("");
};

// Build ingredients array from lookup details
const buildIngredients = (d) => {
	const out = [];
	for (let i = 1; i <= 15; i++) {
		const ing = d[`strIngredient${i}`];
		const meas = d[`strMeasure${i}`];
		if (ing) out.push({ ing, meas: (meas || "").trim() });
	}
	return out;
};

const openModal = () => {
	modal.setAttribute("aria-hidden", "false");
	document.body.style.overflow = "hidden";
};
const closeModal = () => {
	modal.setAttribute("aria-hidden", "true");
	document.body.style.overflow = "";
	modalContent.innerHTML = "";
};

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

const renderDetails = (d) => {
	const ings = buildIngredients(d);
	modalContent.innerHTML = `
		<div class="detail">
			<div>
				<div class="img"><img src="${recipeThumb(d)}" alt="${recipeTitle(d)}" /></div>
			</div>
			<div>
				<h2 class="name">${recipeTitle(d)}</h2>
				<p>
					<span class="pill">${d.strCategory || ""}</span>
					<span class="pill">${d.strAlcoholic || ""}</span>
					${d.strGlass ? `<span class="pill">${d.strGlass}</span>` : ""}
				</p>
				${d.strInstructions ? `<p>${d.strInstructions}</p>` : ""}
				<h3>Ingredients</h3>
				<ul class="ingredients">
					${ings.map(i => `<li>${i.ing}${i.meas ? ` — <em>${i.meas}</em>` : ""}</li>`).join("")}
				</ul>
			</div>
		</div>
	`;
	openModal();
};

// Event delegation for cards
resultsEl.addEventListener("click", async (e) => {
	const card = e.target.closest(".card");
	if (!card) return;
	const id = card.getAttribute("data-id");

	if (e.target.classList.contains("fav")) {
		const favs = getFavs();
		const ix = favs.indexOf(id);
		if (ix >= 0) favs.splice(ix, 1); else favs.push(id);
		setFavs(favs);
		e.target.classList.toggle("active");
		e.target.setAttribute("aria-pressed", e.target.classList.contains("active"));
		return;
	}

	if (e.target.classList.contains("open") || e.target.closest(".thumb")) {
		try {
			setStatus("Loading details…");
			const data = await lookupById(id);
			const drink = data.drinks?.[0];
			if (!drink) throw new Error("No details found.");
			renderDetails(drink);
			setStatus("Details loaded");
		} catch (err) {
			console.error(err);
			setStatus("Couldn't load details.", true);
		}
	}
});

// Populate filters
const populateFilters = async () => {
	try {
		setStatus("Loading filters…");
		const [cats, alcs] = await Promise.all([listCategories(), listAlcoholic()]);
		const catOpts = [{ strCategory: "Any" }, ...(cats.drinks || [])];
		const alcOpts = [{ strAlcoholic: "Any" }, ...(alcs.drinks || [])];
		catSelect.innerHTML = catOpts.map(c => `<option value="${c.strCategory}">${c.strCategory}</option>`).join("");
		alcSelect.innerHTML = alcOpts.map(a => `<option value="${a.strAlcoholic}">${a.strAlcoholic}</option>`).join("");
		setStatus("Filters ready");
	} catch (err) {
		console.error(err);
		setStatus("Could not load filters.", true);
	}
};

// Compose results based on search or filters
const getQueryState = () => ({
	q: (qInput.value || "").trim(),
	c: catSelect.value && catSelect.value !== "Any" ? catSelect.value : "",
	a: alcSelect.value && alcSelect.value !== "Any" ? alcSelect.value : "",
});

const loadResults = async () => {
	const { q, c, a } = getQueryState();
	try {
		setStatus("Loading…");

		if (q) {
			const data = await searchByName(q);
			renderList(data.drinks || []);
			setStatus(`${(data.drinks || []).length || 0} match(es)`);
			return;
		}

		// If no search term, try filters.
		if (c && !a) {
			const data = await filterByCategory(c);
			renderList(data.drinks || []);
			setStatus(`${(data.drinks || []).length || 0} in ${c}`);
			return;
		}
		if (a && !c) {
			const data = await filterByAlcoholic(a);
			renderList(data.drinks || []);
			setStatus(`${(data.drinks || []).length || 0} — ${a}`);
			return;
		}
		if (a && c) {
			// No API for combined filter; intersect via client.
			const [dc, da] = await Promise.all([filterByCategory(c), filterByAlcoholic(a)]);
			const idsA = new Set((da.drinks || []).map(d => d.idDrink));
			const both = (dc.drinks || []).filter(d => idsA.has(d.idDrink));
			renderList(both);
			setStatus(`${both.length} in ${c} — ${a}`);
			return;
		}

		// Nothing provided: empty state
		resultsEl.innerHTML = '<p class="status">Try a search or pick filters to see results.</p>';
		setStatus("Idle");
	} catch (err) {
		console.error(err);
		setStatus("Could not load results.", true);
	}
};

// Debounce helper
const debounce = (fn, ms=300) => {
	let t; return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
};

// Events
form.addEventListener("submit", (e) => {
	e.preventDefault();
	loadResults();
});
qInput.addEventListener("input", debounce(loadResults, 350));
catSelect.addEventListener("change", loadResults);
alcSelect.addEventListener("change", loadResults);
clearBtn.addEventListener("click", () => {
	qInput.value = ""; catSelect.selectedIndex = 0; alcSelect.selectedIndex = 0; loadResults();
});

randomBtn.addEventListener("click", async () => {
	try {
		setStatus("Shuffling…");
		const data = await randomCocktail();
		const d = data.drinks?.[0];
		if (!d) return setStatus("No random cocktail.", true);
		renderDetails(d);
		setStatus("Random cocktail loaded");
	} catch (err) {
		console.error(err);
		setStatus("Random failed.", true);
	}
});

// Init
(async function init() {
	// Theme: load saved or default to dark
	const savedTheme = (() => { try { return localStorage.getItem(THEME_KEY); } catch { return null; } })();
	applyTheme(savedTheme || "dark");

	// Toggle theme on click
	themeToggle.addEventListener("click", () => {
		const current = document.documentElement.getAttribute("data-theme") || "dark";
		applyTheme(current === "dark" ? "light" : "dark");
	});

	await populateFilters();
	// Initial suggestions: show Alcoholic popular category by default
	try {
		const data = await filterByAlcoholic("Alcoholic");
		renderList(data.drinks?.slice(0, 12) || []);
		setStatus("Showing popular picks");
	} catch {}
})();

