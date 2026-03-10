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
  setupSearchFilters();
  await fetchJobsForFrontend();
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
    const titleMatch =
      !searchTerm ||
      (job.title && job.title.toLowerCase().includes(searchTerm)) ||
      (job.role_name && job.role_name.toLowerCase().includes(searchTerm)) ||
      (job.company && job.company.toLowerCase().includes(searchTerm));

    const locMatch =
      !locFilter ||
      (job.location && job.location.toLowerCase().includes(locFilter)) ||
      (locFilter === "remote" &&
        job.location &&
        job.location.toLowerCase().includes("remote"));

    const typeMatch =
      !tFilter ||
      (job.job_type && job.job_type.toLowerCase().includes(tFilter));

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

const sampleJobs = [
  {
    id: 1,
    title: "Senior Frontend Engineer",
    company: "TechCorp India",
    location: "Bangalore",
    job_type: "Full-time",
    salary: "₹18,00,000 - ₹24,00,000",
    role_name: "Frontend",
    description:
      "We are looking for an experienced frontend engineer to build beautiful, responsive user interfaces using modern frameworks like React and Vue.",
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 2,
    title: "Backend Developer",
    company: "InnovateTech",
    location: "Remote",
    job_type: "Contract",
    salary: "₹12,00,000 - ₹16,00,000",
    role_name: "Backend",
    description:
      "Join our core team to design and implement highly scalable backend systems using Node.js, Express, and PostgreSQL. Extensive experience with microservices required.",
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 3,
    title: "Product Designer UI/UX",
    company: "DesignHub",
    location: "Pune",
    job_type: "Full-time",
    salary: "₹10,00,000 - ₹15,00,000",
    role_name: "Design",
    description:
      "Are you passionate about user experience? We need a talented product designer to collaborate with our engineering team to create seamless, intuitive, and modern user interaces.",
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
  {
    id: 4,
    title: "Data Scientist",
    company: "DataWorks Analytics",
    location: "Hyderabad",
    job_type: "Full-time",
    salary: "₹20,00,000 - ₹30,00,000",
    role_name: "Data",
    description:
      "Looking for an analytical mind to interpret complex datasets and build predictive models that drive strategic business decisions. Python and machine learning experience is a must.",
    created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 5,
    title: "Marketing Intern",
    company: "GrowthGenius",
    location: "Mumbai",
    job_type: "Internship",
    salary: "₹15,000 - ₹25,000 / month",
    role_name: "Marketing",
    description:
      "Kickstart your career by joining our dynamic marketing force. You'll help execute campaigns, track engagement metrics, and learn the ins and outs of digital marketing.",
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
];

async function fetchJobsForFrontend() {
  showJobsLoading(true);
  try {
    // Simulated network delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    jobs = advancedSampleJobs; // Using 14 elements to demo pagination properly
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

const advancedSampleJobs = Array.from({ length: 14 }, (_, i) => ({
  id: i + 1,
  title: [
    "Senior Frontend Engineer",
    "Backend Developer",
    "Product Designer UI/UX",
    "Data Scientist",
    "Marketing Manager",
    "DevOps Engineer",
    "Full Stack Developer",
    "UX Researcher",
  ][i % 8],
  company: [
    "TechCorp India",
    "InnovateTech",
    "DesignHub",
    "DataWorks",
    "GrowthGen",
    "CloudSys",
    "StartupInc",
  ][i % 7],
  location: [
    "Bangalore",
    "Remote",
    "Pune",
    "Hyderabad",
    "Mumbai",
    "Chennai",
    "Delhi",
  ][i % 7],
  job_type: [
    "Full-time",
    "Contract",
    "Full-time",
    "Full-time",
    "Internship",
    "Freelance",
    "Part-time",
  ][i % 7],
  salary: [
    "₹18,00,000 - ₹24,00,000",
    "₹12,00,000 - ₹16,00,000",
    "₹10,00,000 - ₹15,00,000",
    "₹20,00,000 - ₹30,00,000",
    "₹15,000 - ₹25,000 / month",
    "₹25,00,000 - ₹35,00,000",
  ][i % 6],
  role_name: ["Frontend", "Backend", "Design", "Data", "Marketing", "DevOps"][
    i % 6
  ],
  description:
    "We are currently seeking an experienced and dedicated professional to join our rapidly scaling team. In this role, you will be responsible for creating, testing, and deploying cutting-edge solutions while collaborating with our global, cross-functional partners.",
  created_at: new Date(Date.now() - 86400000 * (i * 2 + 1)).toISOString(),
}));

function renderJobsForFrontend(append = false) {
  if (!append) jobsList.innerHTML = "";

  if (!currentFilteredJobs || currentFilteredJobs.length === 0) {
    jobsCount.textContent = "No jobs found matching your criteria";
    jobsList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted); grid-column: 1/-1;">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <h3>No jobs found</h3>
                <p style="font-size: 0.9rem;">Try adjusting your search filters or check back later.</p>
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

    card.innerHTML = `
            <div class="job-card-header">
                ${
                  hasLogo
                    ? `<img src="${logoUrl}" alt="${job.company || "Company"} logo" class="job-card-logo" onerror="this.style.display='none'">`
                    : `<div class="job-card-logo-placeholder"><i class="fas fa-building"></i></div>`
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
            <div>
                <label>Full Name</label>
                <input type="text" class="modern-form-input" required placeholder="John Doe">
            </div>
            <div>
                <label>Email Address</label>
                <input type="email" class="modern-form-input" required placeholder="name@example.com">
            </div>
            <div>
                <label>Resume URL (or Portfolio)</label>
                <input type="url" class="modern-form-input" required placeholder="https://linkedin.com/in/johndoe">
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

  // Quick validation
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  submitBtn.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> Submitting...`;
  submitBtn.disabled = true;

  try {
    // Mocking API call latency
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Success State
    const modalBody = document.querySelector("#jobModal .modal-body");
    document.getElementById("modalTitle").textContent =
      `Application Successful!`;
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
  if (!jobId || !jobs) return;
  const job = jobs.find((j) => j.id === jobId);
  if (!job) return;

  const modal = document.getElementById("jobModal");
  if (!modal) return;

  const logoUrl = job.logo_url || "";
  const hasLogo = logoUrl && logoUrl.trim() !== "";

  document.getElementById("modalLogo").innerHTML = hasLogo
    ? `<img src="${logoUrl}" alt="logo" style="width:100%; height:100%; object-fit:contain; border-radius:inherit;">`
    : `<i class="fas fa-building"></i>`;

  document.getElementById("modalTitle").textContent =
    job.title || "Untitled Role";
  document.getElementById("modalCompany").textContent =
    job.company || "Company Name";
  document.getElementById("modalLocation").innerHTML =
    `<i class="fas fa-map-marker-alt"></i> ${job.location || "Location"}`;

  let tagsHtml = "";
  if (job.job_type)
    tagsHtml += `<span class="tag"><i class="fas fa-briefcase"></i> ${job.job_type}</span>`;
  if (job.salary)
    tagsHtml += `<span class="tag"><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>`;
  if (job.role_name)
    tagsHtml += `<span class="tag"><i class="fas fa-layer-group"></i> ${job.role_name}</span>`;
  document.getElementById("modalTags").innerHTML = tagsHtml;

  document.getElementById("modalDescription").textContent =
    job.description || "No description available.";
  document.getElementById("modalPosted").textContent =
    `Posted: ${new Date(job.created_at || Date.now()).toLocaleDateString()}`;
  document.getElementById("modalApplied").style.display = "none";

  document.getElementById("modalApplyBtnContainer").innerHTML = `
        <button class="btn btn-primary" onclick="applyToJob(${job.id})">
            Apply Now <i class="fas fa-arrow-right"></i>
        </button>
    `;

  // Explicitly un-hide Job metadata if coming back from an application process
  const modalLogo = document.getElementById("modalLogo");
  const modalCompanyArea = document.getElementById("modalCompany");
  const modalLocationArea = document.getElementById("modalLocation");

  if (modalLogo) modalLogo.style.display = "block";
  if (modalCompanyArea) modalCompanyArea.style.display = "block";
  if (modalLocationArea) modalLocationArea.style.display = "block";

  modal.classList.add("show");
  document.body.style.overflow = "hidden"; // Prevent background scrolling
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
