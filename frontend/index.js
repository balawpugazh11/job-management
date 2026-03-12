window.setRole = function(role) {
    localStorage.setItem('role', role);
    if (role === 'recruiter') {
        window.location.href = 'recruiter.html';
    } else {
        window.location.href = 'jobs.html';
    }
};

const API_URL = "/api/jobs";

let jobs = [];

const jobsList = document.getElementById("jobsList");
const jobsLoading = document.getElementById("jobsLoading");
const jobsCount = document.getElementById("jobsCount");

const searchInput = document.getElementById("searchInput");
const locationFilter = document.getElementById("locationFilter");
const typeFilter = document.getElementById("typeFilter");
const searchBtn = document.getElementById("searchBtn");

async function initHomePage() {
  const navSearchInput = document.getElementById("navSearchInput");
  const navSearchBtn = document.getElementById("navSearchBtn");

  if (navSearchInput && navSearchBtn) {
    const handleSearch = () => {
      const query = navSearchInput.value.trim();
      if (query) {
        window.location.href = `jobs.html?q=${encodeURIComponent(query)}`;
      } else {
        window.location.href = 'jobs.html';
      }
    };

    navSearchBtn.addEventListener("click", handleSearch);
    navSearchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleSearch();
    });
  }

  // If this is the jobs page (detected by presence of jobsList), run its init
  if (document.getElementById("jobsList")) {
    await initJobsPage();
  }
}

function setupSearchFilters() {
  if (searchBtn) {
    searchBtn.addEventListener("click", filterJobs);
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

  renderJobsForFrontend(filtered);
}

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
    application_count: 12,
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
    application_count: 45,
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
    application_count: 8,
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
    application_count: 76,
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
    application_count: 115,
  },
];

async function fetchJobsForFrontend() {
  showJobsLoading(true);
  try {
    // Simulated network delay
    await new Promise((resolve) => setTimeout(resolve, 800));
    jobs = sampleJobs;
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

function renderJobsForFrontend(jobsToRender = jobs) {
  jobsList.innerHTML = "";

  if (!jobsToRender || jobsToRender.length === 0) {
    jobsCount.textContent = "No jobs found matching your criteria";
    jobsList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <h3>No jobs found</h3>
                <p style="font-size: 0.9rem;">Try adjusting your search filters or check back later.</p>
            </div>
        `;
    return;
  }

  jobsCount.textContent = `${jobsToRender.length} job${jobsToRender.length !== 1 ? "s" : ""} found`;

  jobsToRender.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";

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
                    <span><i class="far fa-calendar-alt"></i> ${new Date(job.created_at || Date.now()).toLocaleDateString()}</span>
                    ${
                      typeof job.application_count === "number"
                        ? `<span><i class="fas fa-user-check"></i> ${job.application_count} applied</span>`
                        : ""
                    }
                </div>
                <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 0.5rem; width: 100%;">
                    <button class="btn btn-outline" style="flex: 1;" onclick="viewJobDetails(${job.id})">
                        View Details
                    </button>
                    <button class="btn btn-primary" style="flex: 1;" onclick="applyToJob(${job.id})">
                        Apply Now
                    </button>
                </div>
            </div>
        `;

    jobsList.appendChild(card);
  });
}

window.setRole = function(role) {
    localStorage.setItem('role', role);
    if (role === 'recruiter') {
        window.location.href = 'recruiter.html';
    } else {
        window.location.href = 'jobs.html';
    }
};

function showJobsLoading(show) {
  if (jobsLoading) {
    jobsLoading.style.display = show ? "block" : "none";
  }
}

window.applyToJob = async function (jobId) {
  if (!jobId) return;
  try {
    const res = await fetch(`${API_URL}/${jobId}/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    if (!res.ok) throw new Error("Failed to start application");

    const data = await res.json();
    const url = data.apply_url || "https://example.com/apply";
    window.open(url, "_blank");
  } catch (err) {
    console.error("Error applying to job:", err);
    alert("There was a problem starting your application. Please try again.");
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
  document.getElementById("modalApplied").innerHTML =
    `<i class="fas fa-user-check"></i> ${job.application_count || 0} applied`;

  document.getElementById("modalApplyBtnContainer").innerHTML = `
        <button class="btn btn-primary" onclick="applyToJob(${job.id})">
            Apply Now <i class="fas fa-arrow-right"></i>
        </button>
    `;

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
  document.addEventListener("DOMContentLoaded", initHomePage);
} else {
  initHomePage();
}
