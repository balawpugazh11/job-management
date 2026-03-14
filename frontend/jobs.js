const API_URL = "/api/jobs";

let jobs = [];

const jobsList = document.getElementById("jobsList");
const jobsLoading = document.getElementById("jobsLoading");
const jobsCount = document.getElementById("jobsCount");

const searchInput = document.getElementById("searchInput");
const locationFilter = document.getElementById("locationFilter");
const typeFilter = document.getElementById("typeFilter");
const searchBtn = document.getElementById("searchBtn");

async function initJobsPage() {
  if (!jobsList || !jobsLoading || !jobsCount) return;
  
  // Read query param if it exists
  const urlParams = new URLSearchParams(window.location.search);
  const query = urlParams.get('q');
  if (query && searchInput) {
    searchInput.value = query;
  }

  setupSearchFilters();
  await fetchJobsForFrontend();
  
  // If there was a query, filter immediately after fetch
  if (query) {
    filterJobs();
  }
}

function setupSearchFilters() {
  if (searchBtn) {
    searchBtn.addEventListener("click", filterJobs);
  }
  const navSearchBtn = document.getElementById("navSearchTriggerBtn");
  if (navSearchBtn) {
    navSearchBtn.addEventListener("click", filterJobs);
  }
  if (searchInput) {
    searchInput.addEventListener("keyup", (e) => {
      if (e.key === "Enter") filterJobs();
    });
  }
  if (locationFilter) {
    locationFilter.addEventListener("change", filterJobs);
  }
  if (typeFilter) {
    typeFilter.addEventListener("change", filterJobs);
  }
}

let currentFilteredJobs = [];
let currentPage = 1;
const itemsPerPage = 6;

function filterJobs() {
  if (!jobs) return;

  const searchTerm = (searchInput?.value || "").toLowerCase();
  const locFilter = (locationFilter?.value || "").toLowerCase();
  const tFilter = (typeFilter?.value || "").toLowerCase();

  const filtered = jobs.filter((job) => {
    const searchContent = [
      job.title,
      job.company,
      job.role_name,
      job.description,
      ...(job.tags || [])
    ].filter(Boolean).join(" ").toLowerCase();

    const titleMatch = !searchTerm || searchContent.includes(searchTerm);

    const locFilterMatch = (job.location || "").toLowerCase().includes(locFilter);
    const locMatch = !locFilter || locFilterMatch || (locFilter === "remote" && (job.location || "").toLowerCase().includes("remote"));

    const typeMatch = !tFilter || (job.job_type && job.job_type.toLowerCase().includes(tFilter));

    return titleMatch && locMatch && typeMatch;
  });

  currentFilteredJobs = filtered;
  currentPage = 1;
  renderJobsForFrontend();
  renderFilterChips(searchTerm, locFilter, tFilter);
}

function renderFilterChips(search, location, type) {
  const activeFiltersContainer = document.getElementById("activeFilters");
  if (!activeFiltersContainer) return;

  activeFiltersContainer.innerHTML = "";
  let hasFilters = false;

  if (search) {
    hasFilters = true;
    activeFiltersContainer.innerHTML += `<span class="filter-chip">Search: ${search} <i class="fas fa-times" onclick="clearFilter('search')"></i></span>`;
  }
  if (location) {
    hasFilters = true;
    activeFiltersContainer.innerHTML += `<span class="filter-chip">Location: ${location} <i class="fas fa-times" onclick="clearFilter('location')"></i></span>`;
  }
  if (type) {
    hasFilters = true;
    activeFiltersContainer.innerHTML += `<span class="filter-chip">Type: ${type} <i class="fas fa-times" onclick="clearFilter('type')"></i></span>`;
  }

  if (hasFilters) {
    activeFiltersContainer.innerHTML += `<button class="clear-all-btn" onclick="clearAllFilters()">Clear All</button>`;
    activeFiltersContainer.style.display = "flex";
  } else {
    activeFiltersContainer.style.display = "none";
  }
}

window.clearFilter = function (filterType) {
  if (filterType === "search" && searchInput) searchInput.value = "";
  if (filterType === "location" && locationFilter) locationFilter.value = "";
  if (filterType === "type" && typeFilter) typeFilter.value = "";
  filterJobs();
};

window.clearAllFilters = function () {
  if (searchInput) searchInput.value = "";
  if (locationFilter) locationFilter.value = "";
  if (typeFilter) typeFilter.value = "";
  filterJobs();
};

window.loadMoreJobs = function () {
  currentPage++;
  renderJobsForFrontend(true);
};

const oldSampleJobs = []; // Sample jobs preserved for posterity but no longer used directly in init

async function fetchJobsForFrontend() {
  showJobsLoading(true);
  try {
    // Try backend API first
    const res = await fetch(API_URL);
    if (res.ok) {
      const data = await res.json();
      jobs = Array.isArray(data) && data.length ? data : SharedData.getJobs();
    } else {
      jobs = SharedData.getJobs();
    }

    currentFilteredJobs = jobs;
    renderJobsForFrontend();
  } catch (err) {
    console.error("Error fetching jobs for frontend:", err);
    jobsCount.textContent = "Unable to load jobs. Please try again later.";
    jobsList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <i class="fas fa-triangle-exclamation" style="font-size: 2.5rem; margin-bottom: 0.75rem;"></i>
                <h3 style="margin-bottom: 0.5rem;">Error loading jobs</h3>
                <p style="font-size: 0.9rem;">Please refresh the page or try again in a few minutes.</p>
            </div>
        `;
  } finally {
    showJobsLoading(false);
  }
}

function renderJobsForFrontend(append = false) {
  if (!append) jobsList.innerHTML = "";

  if (!currentFilteredJobs || currentFilteredJobs.length === 0) {
    jobsCount.textContent = "No jobs found matching your criteria";
    jobsList.innerHTML = `
            <div style="text-align: center; padding: 4rem 2rem; color: var(--text-muted); grid-column: 1/-1; background: var(--surface); border-radius: 16px; border: 1px dashed var(--border);">
                <i class="fas fa-search-minus" style="font-size: 4rem; margin-bottom: 1.5rem; opacity: 0.3;"></i>
                <h3 style="font-size: 1.5rem; color: var(--text-main); margin-bottom: 0.75rem;">No matches found</h3>
                <p style="font-size: 1rem; margin-bottom: 2rem; max-width: 400px; margin-inline: auto;">We couldn't find any jobs matching your search. Try clearing your filters or searching for something else.</p>
                <button class="btn btn-primary" onclick="clearAllFilters()">
                    <i class="fas fa-undo" style="margin-right: 8px;"></i> Clear All Filters
                </button>
            </div>
        `;
    document.getElementById("loadMoreContainer").style.display = "none";
    return;
  }

  jobsCount.textContent = `${currentFilteredJobs.length} job${currentFilteredJobs.length !== 1 ? "s" : ""} found`;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const jobsToRender = currentFilteredJobs.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  jobsToRender.forEach((job, index) => {
    const card = document.createElement("article");
    card.className = "job-card";
    // Staggered Animation Logic
    card.style.animationDelay = `${index * 0.1}s`;

    const logoUrl = job.logo_url || "";
    const hasLogo = logoUrl && logoUrl.trim() !== "";
    
    // Generate initials for placeholder
    const companyName = job.company || "Company";
    const initials = companyName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    const colors = ['#4a6cf7', '#00c985', '#facc15', '#ef4444', '#8b5cf6', '#ec4899'];
    const colorIndex = (companyName.length % colors.length);
    const avatarColor = colors[colorIndex];

    card.innerHTML = `
            <div class="job-card-header">
                ${
                  hasLogo
                    ? `<img src="${logoUrl}" alt="${job.company || "Company"} logo" class="job-card-logo" onerror="this.style.display='none'">`
                    : `<div class="job-card-logo-placeholder" style="background: ${avatarColor}20; color: ${avatarColor}; border-color: ${avatarColor}40; font-weight: 800; font-size: 1.25rem;">${initials}</div>`
                }
                <div>
                    <h3 class="job-card-title">${job.title || "Untitled Role"}</h3>
                    <p class="job-card-company">
                        <span><i class="fas fa-building"></i> ${job.company || "Company"}</span>
                        <span>•</span>
                        <span><i class="fas fa-map-marker-alt"></i> ${job.location || "Location"}</span>
                    </p>
                </div>
            </div>
            <div class="job-card-body">
                <div class="job-card-tags">
                    ${job.job_type ? `<span class="tag"><i class="fas fa-briefcase"></i> ${job.job_type}</span>` : ""}
                    ${job.salary ? `<span class="tag"><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>` : ""}
                    ${job.role_name ? `<span class="tag"><i class="fas fa-layer-group"></i> ${job.role_name}</span>` : ""}
                </div>
                ${
                  job.description
                    ? `<p class="job-card-description">${job.description.substring(0, 220)}${job.description.length > 220 ? "…" : ""}</p>`
                    : '<p class="job-card-description" style="color: var(--text-muted);">No detailed description provided.</p>'
                }
            </div>
            <div class="job-card-footer">
                <div class="job-card-meta">
                    <span><i class="far fa-calendar-alt" style="margin-right:0.25rem;"></i>${new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
                </div>
                <div style="display: flex; gap: 0.5rem; width: 100%;">
                    <button class="btn btn-outline" style="flex: 1; padding: 0.6rem; font-size: 0.85rem;" onclick="viewJobDetails(${job.id})">
                        View Details
                    </button>
                    <button class="btn btn-primary" style="flex: 1; padding: 0.6rem; font-size: 0.85rem;" onclick="applyToJob(${job.id})">
                        Apply Now
                    </button>
                </div>
            </div>
        `;

    jobsList.appendChild(card);
  });

  // Display or hide "Load More" logic
  const loadMoreBtn = document.getElementById("loadMoreContainer");
  if (loadMoreBtn) {
    if (currentFilteredJobs.length > currentPage * itemsPerPage) {
      loadMoreBtn.style.display = "block";
    } else {
      loadMoreBtn.style.display = "none";
    }
  }
}

function showJobsLoading(show) {
  if (jobsLoading) {
    jobsLoading.style.display = show ? "block" : "none";
  }
}

window.applyToJob = async function (jobId) {
  if (!jobId || !jobs) return;
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return;

  // Turn modal body into a beautiful form!
  const modal = document.getElementById("jobModal");
  const modalBody = document.querySelector("#jobModal .modal-body");
  const modalFooterContainer = document.getElementById(
    "modalApplyBtnContainer",
  );

  // Save previous state for back button (optional logic omitted here to save context space, handled cleanly via simple form override instead)
  document.getElementById("modalTitle").textContent = `Apply for: ${job.title}`;

  // Explicitly hide Job metadata not associated with the form if coming from "View Details" overlay
  const modalLogo = document.getElementById("modalLogo");
  const modalCompanyArea = document.getElementById("modalCompany");
  const modalLocationArea = document.getElementById("modalLocation");

  if (modalLogo) modalLogo.style.display = "none";
  if (modalCompanyArea) modalCompanyArea.style.display = "none";
  if (modalLocationArea) modalLocationArea.style.display = "none";

  modalBody.innerHTML = `
        <form id="applicationForm" class="modern-form-group">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <label>Full Name</label>
                    <input type="text" class="modern-form-input" required placeholder="John Doe">
                </div>
                <div>
                    <label>Phone Number</label>
                    <input type="tel" class="modern-form-input" required placeholder="+91 98765 43210" pattern="[0-9+ ]{10,15}">
                </div>
            </div>
            <div>
                <label>Email Address</label>
                <input type="email" class="modern-form-input" required placeholder="name@example.com">
            </div>
            <div>
                <label>Upload Resume (.pdf, .doc)</label>
                <div style="position: relative;">
                    <input type="file" class="modern-form-input" required accept=".pdf,.doc,.docx" style="padding: 1.5rem 1rem; border: 2px dashed var(--border); text-align: center; cursor: pointer;">
                </div>
            </div>
            <div>
                <label>Cover Letter / Pitch</label>
                <textarea rows="4" class="modern-form-input" placeholder="Why are you a great fit for this role?" style="resize: vertical;"></textarea>
            </div>
            <div id="formError" style="color: var(--error, #ef4444); font-size: 0.9rem; display: none;"></div>
        </form>
    `;

  modalFooterContainer.innerHTML = `
        <button type="submit" class="btn btn-primary" onclick="submitApplication(${job.id})" id="submitApplicationBtn">
            Submit Application <i class="fas fa-paper-plane" style="margin-left: 5px;"></i>
        </button>
    `;

  modal.classList.add("show");
  document.body.style.overflow = "hidden";
};

window.submitApplication = async function (jobId) {
  const form = document.getElementById("applicationForm");
  const submitBtn = document.getElementById("submitApplicationBtn");
  const job = jobs.find(j => j.id == jobId);

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  submitBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Submitting...`;
  submitBtn.disabled = true;

  try {
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Save using helper
        SharedData.applyForJob({
            jobId: job.id,
            jobTitle: job.title,
            company: job.company,
            applicantName: form.querySelectorAll('input')[0].value,
            applicantPhone: form.querySelectorAll('input')[1].value,
            applicantEmail: form.querySelectorAll('input')[2].value
        });

    const modalBody = document.querySelector("#jobModal .modal-body");
    document.getElementById("modalTitle").textContent = `Application Successful!`;
    modalBody.innerHTML = `
            <div style="text-align: center; padding: 2rem 0;">
                <div style="width: 80px; height: 80px; background: rgba(34, 197, 94, 0.1); color: var(--success, #22c55e); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 1.5rem auto;">
                    <i class="fas fa-check"></i>
                </div>
                <h3 style="font-size: 1.25rem; margin-bottom: 0.5rem; color: var(--text-main);">Thanks for applying!</h3>
                <p style="color: var(--text-muted);">The recruiter has received your application and will reach out if your profile matches their requirements.</p>
            </div>
        `;
    document.getElementById("modalApplyBtnContainer").innerHTML = ``;
  } catch (err) {
    document.getElementById("formError").textContent =
      "Failed to submit. Please try again.";
    document.getElementById("formError").style.display = "block";
    submitBtn.innerHTML = `Submit Application <i class="fas fa-paper-plane" style="margin-left: 5px;"></i>`;
    submitBtn.disabled = false;
  }
};

window.viewJobDetails = function (jobId) {
    localStorage.setItem('selectedJobId', jobId);
    window.location.href = 'job-details.html';
};

window.closeJobModal = function () {
  const modal = document.getElementById("jobModal");
  if (modal) {
    modal.classList.remove("show");
    document.body.style.overflow = "";
  }
};

// Close modal when clicking outside of it
window.addEventListener("click", function (event) {
  const modal = document.getElementById("jobModal");
  if (event.target === modal) {
    closeJobModal();
  }
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initJobsPage);
} else {
  initJobsPage();
}
