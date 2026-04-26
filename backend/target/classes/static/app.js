const state = {
  token: localStorage.getItem("clearbid_token") || "",
  user: JSON.parse(localStorage.getItem("clearbid_user") || "null"),
  route: "dashboard",
  selectedListingId: null,
};

const app = document.getElementById("app");

function setSession(auth) {
  state.token = auth.token;
  state.user = auth.user;
  localStorage.setItem("clearbid_token", state.token);
  localStorage.setItem("clearbid_user", JSON.stringify(state.user));
}

function clearSession() {
  state.token = "";
  state.user = null;
  localStorage.removeItem("clearbid_token");
  localStorage.removeItem("clearbid_user");
}

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function shortDate(value) {
  return new Date(value).toLocaleDateString();
}

function fullDate(value) {
  return new Date(value).toLocaleString();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const FALLBACK_ITEM_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='420' height='280'><rect width='100%' height='100%' fill='#dbc5aa'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#7a4c1a' font-size='34' font-family='Segoe UI'>No Image</text></svg>",
)}`;

function normalizeImageUrl(rawValue) {
  const value = String(rawValue ?? "").trim();
  if (!value) return null;

  const candidate = value.startsWith("www.") ? `https://${value}` : value;
  try {
    const parsed = new URL(candidate);
    if (
      parsed.protocol !== "http:" &&
      parsed.protocol !== "https:" &&
      parsed.protocol !== "data:"
    ) {
      return "__invalid__";
    }
    return parsed.toString();
  } catch {
    return "__invalid__";
  }
}

function imageSrc(value) {
  const normalized = normalizeImageUrl(value);
  return normalized && normalized !== "__invalid__"
    ? normalized
    : FALLBACK_ITEM_IMAGE;
}

async function api(path, method = "GET", body) {
  const response = await fetch(path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  if (response.status === 401) {
    clearSession();
    render();
    throw new Error("Session expired. Please log in again.");
  }

  if (!response.ok) {
    let payload = { error: "Request failed" };
    try {
      payload = await response.json();
    } catch {
      // Ignore JSON parse issue.
    }
    const detail = payload.details ? Object.values(payload.details)[0] : "";
    throw new Error(detail || payload.error || "Request failed");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

function flash(message) {
  return message ? `<div class="alert">${escapeHtml(message)}</div>` : "";
}

function topBrandLeft() {
  return `
    <div class="brand-left">
      <img id="logo-img" src="logo-fit.png" alt="ClearBid Logo">
      <div class="brand-text">ClearBid</div>
    </div>
  `;
}

function topBrandRight() {
  return `
    <div class="brand-right">
      <img id="logo-img" src="logo-fit.png" alt="ClearBid Logo" class="logo-small">
    </div>
  `;
}

function navMenu() {
  const routes = [
    { name: "Dashboard", route: "dashboard" },
    { name: "Active", route: "active" },
    { name: "My Bids", route: "mybids" },
    { name: "My Listings", route: "mylistings" },
  ];
  return routes
    .map(
      (r) =>
        `<a href="#" class="nav-link ${state.route === r.route ? "active" : ""}" data-route="${r.route}">${r.name}</a>`,
    )
    .join("");
}

function logoutButton() {
  return `<button class="logout" id="logout-btn">↪ Logout</button>`;
}

function wireButton(id, handler) {
  const el = document.getElementById(id);
  if (el) {
    el.onclick = handler;
  }
}

function routeBtn(id, route) {
  wireButton(id, () => navigate(route));
}

function wireNav() {
  document.addEventListener("click", function (e) {
    if (e.target.matches("[data-route]")) {
      e.preventDefault();
      const route = e.target.dataset.route;
      if (route) navigate(route);
    }
  });
}

function renderAuth(mode = "login", message = "") {
  const loginMode = mode === "login";
  app.innerHTML = loginMode
    ? `
      <section class="brand-row">
        ${topBrandLeft()}
      </section>
      <section class="auth-wrap">
        <div class="panel">
          <h1 class="auth-title">Log in</h1>
          <form class="form" id="auth-form">
            <input name="email" placeholder="Email" type="email" required />
            <input type="password" name="password" placeholder="Password" required minlength="6" />
            <button class="btn" type="submit">Log in</button>
          </form>
          <div class="auth-footer">Don't have an account? <button id="switch-auth">Register here</button></div>
          ${flash(message)}
        </div>
      </section>
    `
    : `
      <section class="brand-row">
        ${topBrandLeft()}
      </section>
      <section class="auth-wrap" style="max-width: 880px; margin-top: 0;">
        <div style="padding: 0 8px;">
          <h1 class="section-title" style="text-align:center; margin: 0 0 14px;">Register Account</h1>
          <form class="stack" id="auth-form">
            <label class="field-label">Full Name</label>
            <input name="fullName" placeholder="Full Name" required />
            <label class="field-label">Email Address</label>
            <input name="email" placeholder="Email Address" type="email" required />
            <label class="field-label">Password</label>
            <input name="password" placeholder="Password" type="password" required minlength="6" />
            <label class="field-label">Confirm Password</label>
            <input name="confirmPassword" placeholder="Confirm Password" type="password" required minlength="6" />
            <button class="btn" type="submit" style="max-width: 480px; margin: 12px auto 0;">Register</button>
          </form>
          <div class="auth-switch-row">Already have an account? <button id="switch-auth" class="auth-switch-btn">Login</button></div>
          ${flash(message)}
        </div>
      </section>
    `;

  wireButton("switch-auth", () => renderAuth(loginMode ? "register" : "login"));
  const authForm = document.getElementById("auth-form");
  if (authForm)
    authForm.onsubmit = async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);

      if (!loginMode && data.get("password") !== data.get("confirmPassword")) {
        renderAuth("register", "Passwords do not match.");
        return;
      }

      try {
        const payload = loginMode
          ? { email: data.get("email"), password: data.get("password") }
          : {
              fullName: data.get("fullName"),
              email: data.get("email"),
              password: data.get("password"),
            };

        const auth = await api(
          `/api/auth/${loginMode ? "login" : "register"}`,
          "POST",
          payload,
        );
        setSession(auth);
        navigate("dashboard", "Welcome to ClearBid.");
      } catch (error) {
        renderAuth(mode, error.message);
      }
    };
}

async function renderDashboard(message = "") {
  const dash = await api("/api/dashboard");
  app.innerHTML = `
    <section class="brand-row">
      ${topBrandLeft()}
      <div class="top-nav">
        ${navMenu()}
        ${logoutButton()}
      </div>
    </section>
    <h1 class="hero-title">Welcome, ${escapeHtml(dash.user.fullName)}</h1>
    ${flash(message)}
    <section class="user-profile-section">
      <article class="card profile-card">
        <div class="profile-card-header">
          <div class="profile-card-title">
            <span class="profile-header-icon">👤</span>
            <h2>User Profile</h2>
          </div>
        </div>
        <div class="profile-card-body">
          <div class="profile-image-column">
            <div class="profile-image-frame">
              <img id="dashboard-profile-pic" src="${escapeHtml(imageSrc(dash.user.profilePicUrl))}" alt="Profile Picture" class="profile-pic" />
            </div>
            <button id="change-photo-btn" class="btn upload-image-btn">Upload Image</button>
          </div>
          <div class="profile-detail-column">
            <div class="profile-field">
              <span class="profile-field-label">Display Name:</span>
              <span class="profile-field-value">${escapeHtml(dash.user.fullName)}</span>
            </div>
            <div class="profile-field">
              <span class="profile-field-label">Email:</span>
              <span class="profile-field-value">${escapeHtml(dash.user.email)}</span>
            </div>
          </div>
        </div>
        <input id="profile-upload-input" type="file" accept="image/*" class="hidden" />
      </article>
    </section>
    <section class="dashboard-layout">
      <div class="dashboard-primary">
        <section class="grid two">
          <article class="quick-card card" id="go-active" tabindex="0">
            <div class="quick-row">
              <div class="quick-icon">≣</div>
              <div>
                <h3 class="quick-title">View Listings</h3>
                <p class="quick-sub">Browse all live auction</p>
              </div>
            </div>
            <p class="quick-desc">Explore items available for bidding and place your bids</p>
          </article>

          <article class="quick-card card" id="go-mybids" tabindex="0">
            <div class="quick-row">
              <div class="quick-icon">⚖</div>
              <div>
                <h3 class="quick-title">My Bids</h3>
                <p class="quick-sub">Track your bidding activity</p>
              </div>
            </div>
            <p class="quick-desc">View all the bids you've placed on items</p>
          </article>

          <article class="quick-card card" id="go-mylistings" tabindex="0">
            <div class="quick-row">
              <div class="quick-icon">⊕</div>
              <div>
                <h3 class="quick-title">My Listings</h3>
                <p class="quick-sub">Manage your auction items</p>
              </div>
            </div>
            <p class="quick-desc">View and create new listings for items you want to sell</p>
          </article>
        </section>
      </div>
      <aside class="dashboard-sidebar">
        <article class="quick-card card about-us-card">
          <div class="quick-row">
            <div class="quick-icon">ℹ</div>
            <div>
              <h3 class="quick-title">About Us</h3>
              <p class="quick-sub">Learn more about ClearBid</p>
            </div>
          </div>
          <div class="about-us-content">
            <img src="logo-fit.png" alt="ClearBid Logo" class="about-us-logo" />
            <p class="quick-desc">ClearBid is a modern auction platform that connects buyers and sellers in a transparent and fair bidding environment.</p>
          </div>
        </article>
      </aside>
    </section>
  `;

  routeBtn("go-active", "active");
  routeBtn("go-mybids", "mybids");
  routeBtn("go-mylistings", "mylistings");
  wireButton("logout-btn", logout);
  wireNav();

  const uploadInput = document.getElementById("profile-upload-input");
  const uploadButton = document.getElementById("change-photo-btn");
  const profilePicImage = document.getElementById("dashboard-profile-pic");

  if (uploadButton && uploadInput) {
    uploadButton.onclick = () => uploadInput.click();
    uploadInput.onchange = async () => {
      const file = uploadInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        renderDashboard("Please choose a valid image file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = reader.result;
        if (typeof dataUrl !== "string") {
          renderDashboard("Unable to read selected image.");
          return;
        }
        try {
          await api("/api/users/me/profile-picture", "PUT", { dataUrl });
          profilePicImage.src = escapeHtml(dataUrl);
          renderDashboard("Profile picture updated.");
        } catch (error) {
          renderDashboard(error.message);
        }
      };
      reader.readAsDataURL(file);
    };
  }
}

async function renderActiveListings(
  message = "",
  searchQuery = "",
  sortBy = "newest",
) {
  const listings = await api("/api/listings/active");
  let filteredListings = searchQuery
    ? listings.filter(
        (listing) =>
          listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          listing.description.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : listings;

  // Sort listings
  if (sortBy === "newest") {
    filteredListings.sort(
      (a, b) =>
        new Date(b.createdAt || b.deadline) -
        new Date(a.createdAt || a.deadline),
    );
  } else if (sortBy === "oldest") {
    filteredListings.sort(
      (a, b) =>
        new Date(a.createdAt || a.deadline) -
        new Date(b.createdAt || b.deadline),
    );
  }

  app.innerHTML = `
    <section class="page-head">
      <div class="page-head-left">
        <button class="back-btn" id="back-dashboard">← Back</button>
        <div>
          <h1 class="section-title">Active Listings</h1>
          <p class="subtext">Browse and bid on available items</p>
        </div>
      </div>
      <div class="top-nav">
        ${navMenu()}
      </div>
    </section>
    <section class="search-section">
      <input type="text" id="search-input" placeholder="Search listings..." value="${escapeHtml(searchQuery)}" />
      <select id="sort-select">
        <option value="newest" ${sortBy === "newest" ? "selected" : ""}>Newest First</option>
        <option value="oldest" ${sortBy === "oldest" ? "selected" : ""}>Oldest First</option>
      </select>
    </section>
    ${flash(message)}
    <section class="grid two">
            ${filteredListings
              .map(
                (listing) => `
              <article class="list-card card">
                <h3 class="list-title">${escapeHtml(listing.title)}</h3>
                <p class="list-desc">${escapeHtml(listing.description)}</p>
                <div class="list-main">
                  <img class="item-img" src="${escapeHtml(imageSrc(listing.imageUrl))}" data-fallback-image="${escapeHtml(FALLBACK_ITEM_IMAGE)}" alt="${escapeHtml(listing.title)}" />
                  <div class="list-meta">
                    <div class="meta-row"><span class="meta-label">Current Bid:</span><span class="meta-value">${money(listing.currentBid)}</span></div>
                    <div class="meta-row"><span class="meta-label">Deadline:</span><span class="meta-value">${shortDate(listing.deadline)}</span></div>
                    <div class="meta-row"><span class="meta-label">Seller:</span><span class="meta-value">${escapeHtml(listing.sellerEmail)}</span></div>
            </div>
          </div>
          <button class="btn" data-bid-id="${listing.id}">Place Bid</button>
        </article>
      `,
              )
              .join("")}
    </section>
  `;

  wireNav();
  routeBtn("back-dashboard", "dashboard");

  // Wire search and sort
  const searchInput = document.getElementById("search-input");
  const sortSelect = document.getElementById("sort-select");
  const updateListings = () => {
    renderActiveListings("", searchInput.value, sortSelect.value);
  };
  searchInput.oninput = updateListings;
  sortSelect.onchange = updateListings;

  document.querySelectorAll("[data-bid-id]").forEach((button) => {
    button.onclick = () => {
      const listingId = Number(button.dataset.bidId);
      if (!Number.isFinite(listingId) || listingId <= 0) {
        renderActiveListings(
          "Unable to open bid form for this listing. Please refresh and try again.",
        );
        return;
      }
      state.selectedListingId = listingId;
      navigate("placebid");
    };
  });

  document.querySelectorAll("img[data-fallback-image]").forEach((img) => {
    img.addEventListener("error", () => {
      const fallback = img.dataset.fallbackImage;
      if (fallback && img.src !== fallback) {
        img.src = fallback;
      }
    });
  });
}

async function renderPlaceBid(message = "") {
  if (!state.selectedListingId) {
    navigate("active");
    return;
  }

  const [listing, bids] = await Promise.all([
    api(`/api/listings/${state.selectedListingId}`),
    api(`/api/listings/${state.selectedListingId}/bids`),
  ]);

  const minimum = (Number(listing.currentBid) + 0.01).toFixed(2);

  app.innerHTML = `
    <section class="page-head">
      <div class="page-head-left">
        <button class="back-btn" id="back-active">← Back</button>
        <div>
          <h1 class="section-title">Place Bid</h1>
          <p class="subtext">Submit your bid for this item</p>
        </div>
      </div>
      <div class="top-nav">
        ${navMenu()}
      </div>
    </section>

    <section class="side-grid">
      <article class="card">
        <h3 class="card-title">${escapeHtml(listing.title)}</h3>
        <p class="card-muted">${escapeHtml(listing.description)}</p>
        <div class="meta-row bid-highlight"><span class="info-label">Current Highest Bid:</span><span>${money(listing.currentBid)}</span></div>
        <div class="info-pill"><span class="info-label">Starting Price:</span><span>${money(listing.startPrice)}</span></div>
        <div class="info-pill"><span class="info-label">Deadline:</span><span>${shortDate(listing.deadline)}</span></div>
        <div class="info-pill"><span class="info-label">Seller:</span><span>${escapeHtml(listing.sellerName)}</span></div>
      </article>

      <div class="stack">
        <article class="card">
          <h3 class="card-title">${escapeHtml(listing.title)}</h3>
          <p class="card-muted">Enter an amount higher than the current bid</p>
          <form class="stack" id="bid-form">
            <label class="field-label bid-amount-label">Bid Amount</label>
            <input class="bid-input" type="number" name="amount" step="0.01" min="${minimum}" placeholder="Minimum: ${money(minimum)}" required />
            <button class="btn" type="submit">Place Bid</button>
          </form>
          ${flash(message)}
        </article>

        <article class="card history-card">
          <h3 class="card-title">Bid History</h3>
          <p class="card-muted">${bids.length} bids placed</p>
          ${
            bids.length === 0
              ? '<div class="history-empty">No bids yet</div>'
              : bids
                  .map(
                    (bid) => `
              <div class="bid-row">
                <span>${escapeHtml(bid.bidderName)} - ${money(bid.amount)}</span>
                <span>${fullDate(bid.bidTime)}</span>
              </div>
            `,
                  )
                  .join("")
          }
        </article>
      </div>
    </section>
  `;

  routeBtn("back-active", "active");

  const bidForm = document.getElementById("bid-form");
  if (bidForm)
    bidForm.onsubmit = async (event) => {
      event.preventDefault();
      if (
        !Number.isFinite(state.selectedListingId) ||
        state.selectedListingId <= 0
      ) {
        navigate("active", "Please select a listing before placing a bid.");
        return;
      }
      const data = new FormData(event.currentTarget);

      try {
        await api(`/api/listings/${state.selectedListingId}/bids`, "POST", {
          amount: Number(data.get("amount")),
        });
        renderPlaceBid("Bid placed successfully.");
      } catch (error) {
        renderPlaceBid(error.message);
      }
    };
}

async function renderMyListings(message = "") {
  const listings = await api("/api/listings/mine");

  app.innerHTML = `
    <section class="page-head">
      <div class="page-head-left">
        <button class="back-btn" id="back-dashboard">← Back</button>
        <div>
          <h1 class="section-title">My Listing</h1>
          <p class="subtext">Manage your auction items Create Listing</p>
        </div>
      </div>
      <div class="top-nav">
        ${navMenu()}
      </div>
    </section>
    </section>
    ${flash(message)}

    ${
      listings.length === 0
        ? `
        <section class="empty-box">
          <p class="empty-text">You haven't created any listings yet</p>
          <button class="btn inline-btn" id="go-create">⊕ Create Your First Listing</button>
        </section>
      `
        : `
        <section class="stack">
          <button class="btn inline-btn" id="go-create" style="justify-self:start;">⊕ Create New Listing</button>
          <section class="grid two">
            ${listings
              .map(
                (listing) => `
              <article class="list-card card">
                <h3 class="list-title">${escapeHtml(listing.title)}</h3>
                <p class="list-desc">${escapeHtml(listing.description)}</p>
                <div class="list-meta">
                  <div class="meta-row"><span class="meta-label">Current Bid:</span><span class="meta-value">${money(listing.currentBid)}</span></div>
                  <div class="meta-row"><span class="meta-label">Status:</span><span class="meta-value">${escapeHtml(listing.status)}</span></div>
                  <div class="meta-row"><span class="meta-label">Deadline:</span><span class="meta-value">${shortDate(listing.deadline)}</span></div>
                </div>
              </article>
            `,
              )
              .join("")}
          </section>
        </section>
      `
    }
  `;

  routeBtn("back-dashboard", "dashboard");
  routeBtn("go-create", "create");
}

async function renderCreateListing(message = "") {
  app.innerHTML = `
    <section class="page-head">
      <div class="page-head-left">
        <button class="back-btn" id="back-mylistings">← Back</button>
        <div>
          <h1 class="section-title">Create New Listing</h1>
          <p class="subtext">List an item for auction</p>
        </div>
      </div>
      <div class="top-nav">
        ${navMenu()}
      </div>
    </section>

    <section class="wide-box">
      <h3 class="card-title">Listing Details</h3>
      <p class="help">Provide information about the item you want to auction</p>

      <form id="create-form" class="stack">
        <label class="field-label">Item Title</label>
        <input name="title" required />

        <label class="field-label">Description</label>
        <textarea name="description" required></textarea>

        <label class="field-label">Starting Price (₱)</label>
        <input type="number" step="0.01" min="0.01" name="startPrice" required />

        <div class="form-row">
          <div>
            <label class="field-label">Item Image URL</label>
            <input name="imageUrl" placeholder="https://example.com/item-image.jpg" />
          </div>
          <div>
            <label class="field-label">Bidding Deadline</label>
            <input type="datetime-local" name="deadline" required />
          </div>
        </div>

        <button class="btn" type="submit">⊕ Create Listing</button>
      </form>
      ${flash(message)}
    </section>
  `;

  routeBtn("back-mylistings", "mylistings");
  const createForm = document.getElementById("create-form");
  if (createForm)
    createForm.onsubmit = async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);

      const rawDeadline = data.get("deadline");
      const deadline = rawDeadline ? new Date(rawDeadline) : null;
      const normalizedImageUrl = normalizeImageUrl(data.get("imageUrl"));
      if (!deadline || Number.isNaN(deadline.getTime())) {
        renderCreateListing("Please provide a valid bidding deadline.");
        return;
      }
      if (normalizedImageUrl === "__invalid__") {
        renderCreateListing("Please provide a valid image URL (http/https).");
        return;
      }

      try {
        await api("/api/listings", "POST", {
          title: data.get("title"),
          description: data.get("description"),
          startPrice: Number(data.get("startPrice")),
          deadline: deadline.toISOString(),
          imageUrl: normalizedImageUrl,
        });
        navigate("mylistings", "Listing created successfully.");
      } catch (error) {
        renderCreateListing(error.message);
      }
    };
}

async function renderMyBids(message = "") {
  const bids = await api("/api/bids/mine");

  app.innerHTML = `
    <section class="page-head">
      <div class="page-head-left">
        <button class="back-btn" id="back-dashboard">← Back</button>
        <div>
          <h1 class="section-title">My Bids</h1>
          <p class="subtext">Track your bidding activity</p>
        </div>
      </div>
      <div class="top-nav">
        ${navMenu()}
      </div>
    </section>
    ${flash(message)}

    <section class="stack">
      ${
        bids.length === 0
          ? `<article class="card"><p class="empty-text" style="text-align:center;">No bids placed yet</p></article>`
          : bids
              .map(
                (bid) => `
          <article class="card">
            <div class="meta-row" style="font-size:52px; font-weight:700; align-items:center;">
              <span>${escapeHtml(bid.listingTitle)} ✓</span>
              <span class="status-badge">${bid.winning ? "Winning" : "Outbid"}</span>
            </div>
            <p class="card-muted">Placed on ${fullDate(bid.bidTime)}</p>
            <div class="bid-summary">
              <span>Your Bid Amount</span>
              <strong>${money(bid.amount)}</strong>
            </div>
            <button class="btn btn-small delete-bid-btn" data-bid-id="${bid.id}">Remove Bid</button>
          </article>
        `,
              )
              .join("")
      }
    </section>
  `;

  routeBtn("back-dashboard", "dashboard");
  wireNav();

  // Wire delete buttons
  document.querySelectorAll(".delete-bid-btn").forEach((button) => {
    button.onclick = async () => {
      const bidId = Number(button.dataset.bidId);
      if (!confirm("Are you sure you want to remove this bid?")) return;
      try {
        await api(`/api/bids/${bidId}`, "DELETE");
        renderMyBids("Bid removed successfully.");
      } catch (error) {
        renderMyBids(error.message);
      }
    };
  });
}

function navigate(route, message = "") {
  state.route = route;
  render(message);
}

async function logout() {
  try {
    if (state.token) {
      await api("/api/auth/logout", "POST");
    }
  } catch {
    // Ignore logout API issues.
  }

  clearSession();
  renderAuth("login", "Logged out.");
}

async function render(message = "") {
  if (!state.token) {
    renderAuth("login", message);
    return;
  }

  try {
    if (state.route === "dashboard") await renderDashboard(message);
    if (state.route === "active") await renderActiveListings(message);
    if (state.route === "placebid") await renderPlaceBid(message);
    if (state.route === "mylistings") await renderMyListings(message);
    if (state.route === "create") await renderCreateListing(message);
    if (state.route === "mybids") await renderMyBids(message);
  } catch (error) {
    app.innerHTML = `<div class="alert">${escapeHtml(error.message || "Unexpected error")}</div>`;
  }
}

render();
