// Sample Job Data with detailed parameters
let jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechNova Solutions",
    location: "San Francisco, CA (Remote)",
    type: "Full-time",
    salary: "$120,000 - $140,000",
    logoIcon: "fa-react",
    description:
      "We are looking for an experienced Frontend Developer to join our core product team. You will be responsible for building responsive, high-performance user interfaces using modern JavaScript frameworks.",
    requirements: [
      "3+ years of experience with React/Vue/Angular",
      "Strong proficiency in HTML5, CSS3, and JavaScript (ES6+)",
      "Experience with state management libraries (Redux, Zustand, etc.)",
      "Understanding of responsive design and cross-browser compatibility",
      "Excellent problem-solving skills",
    ],
  },
  {
    id: 2,
    title: "Backend Engineer (Node.js)",
    company: "CloudScale Inc.",
    location: "New York, NY",
    type: "Full-time",
    salary: "$130,000 - $160,000",
    logoIcon: "fa-node-js",
    description:
      "Join CloudScale to build distributed, highly scalable backend systems. You will work closely with frontend teams and product managers to deliver robust APIs and microservices.",
    requirements: [
      "4+ years of backend development experience",
      "Expertise in Node.js and Express/NestJS",
      "Strong understanding of SQL (PostgreSQL, MySQL) and ORMs",
      "Experience with AWS/GCP and Docker",
      "Familiarity with CI/CD pipelines",
    ],
  },
  {
    id: 3,
    title: "UI/UX Designer",
    company: "Creative Pulse Studio",
    location: "London, UK (Hybrid)",
    type: "Contract",
    salary: "£60 - £80 / hr",
    logoIcon: "fa-figma",
    description:
      "Creative Pulse is seeking a talented UI/UX Designer. You will lead the design efforts for client projects, mapping out user journeys, creating wireframes, and delivering high-fidelity prototypes.",
    requirements: [
      "Portfolio demonstrating exceptional UI/UX skills",
      "Proficiency in Figma, Adobe XD, or Sketch",
      "Experience conducting user research and usability testing",
      "Understanding of accessibility standards (WCAG)",
      "Strong communication and presentation skills",
    ],
  },
  {
    id: 4,
    title: "Database Administrator",
    company: "DataFort Systems",
    location: "Austin, TX",
    type: "Full-time",
    salary: "$110,000 - $135,000",
    logoIcon: "fa-database",
    description:
      "DataFort is looking for a DBA to manage and optimize our critical databases. You will be ensuring data security, optimizing queries, and maintaining high availability across clusters.",
    requirements: [
      "5+ years of experience as a DBA (MySQL/PostgreSQL/Oracle)",
      "Strong knowledge of database backup, recovery, and security",
      "Experience with performance tuning and query optimization",
      "Scripting knowledge (Python, Bash)",
      "Ability to participate in on-call rotation",
    ],
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "FutureFlow",
    location: "Remote (Global)",
    type: "Full-time",
    salary: "$140,000 - $170,000",
    logoIcon: "fa-server",
    description:
      "We need an infrastructure expert to streamline our deployments. You will own the CI/CD pipelines, manage Kubernetes clusters, and implement Infrastructure as Code.",
    requirements: [
      "Strong experience with Kubernetes, Docker, and Terraform",
      "Proficiency with CI/CD tools (GitHub Actions, Jenkins, Gitlab CI)",
      "Solid understanding of cloud platforms (AWS preferred)",
      "Experience with monitoring tools (Prometheus, Grafana, Datadog)",
      "Background in Linux system administration",
    ],
  },
  {
    id: 6,
    title: "Full Stack Developer",
    company: "Innovate AI",
    location: "Berlin, DE",
    type: "Full-time",
    salary: "€80,000 - €100,000",
    logoIcon: "fa-code",
    description:
      "Join Innovate AI to build the next generation of AI-powered tools. You will work across the stack, integrating LLMs into user-friendly web applications.",
    requirements: [
      "Experience with both frontend (React) and backend (Node.js/Python)",
      "Familiarity with SQL and NoSQL databases",
      "Basic understanding of Machine Learning concepts is a plus",
      "Strong architectural understanding of web applications",
      "Agile development experience",
    ],
  },
];

// DOM Elements
const jobBoard = document.getElementById("job-board");
const btnGrid = document.getElementById("btn-grid");
const btnList = document.getElementById("btn-list");
const jobModal = document.getElementById("job-modal");
const closeModal = document.getElementById("close-modal");
const modalBody = document.getElementById("modal-body");

// Initialize the App
async function initApp() {
  try {
    const response = await fetch('/api/jobs');
    if (response.ok) {
        let fetchedJobs = await response.json();
        if (fetchedJobs && fetchedJobs.length > 0) {
            jobs = fetchedJobs;
        }
    }
  } catch (error) {
    console.error('Error fetching jobs, falling back to sample data:', error);
  }
  renderJobs(jobs);

  // View controls mapping
  btnGrid.addEventListener("click", () => setView("grid"));
  btnList.addEventListener("click", () => setView("list"));

  // Modal Close logic
  closeModal.addEventListener("click", hideModal);
  window.addEventListener("click", (e) => {
    if (e.target === jobModal) {
      hideModal();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

// Render Jobs array to DOM
function renderJobs(jobsArray) {
  jobBoard.innerHTML = ""; // Clear current

  jobsArray.forEach((job) => {
    const div = document.createElement("div");
    div.className = "job-card";
    div.innerHTML = `
            <div class="job-company-logo">
                <i class="fas ${job.logoIcon || 'fa-building'}"></i>
            </div>
            <div class="job-info">
                <h4 class="job-title">${job.title}</h4>
                <p class="job-company">${job.company}</p>
                <div class="job-meta">
                    <span><i class="fas fa-map-marker-alt"></i> ${job.location || 'Remote'}</span>
                    <span><i class="fas fa-briefcase"></i> ${job.role_name || job.type || 'N/A'}</span>
                </div>
            </div>
            <div class="job-actions">
                <button class="btn btn-outline" onclick="viewJobDetails(${job.id})">View Details</button>
                <button class="btn btn-primary" onclick="applyJob(${job.id})">Apply</button>
            </div>
        `;
    jobBoard.appendChild(div);
  });
}

// Function to handle switching grid/list view
function setView(viewMode) {
  if (viewMode === "grid") {
    jobBoard.classList.remove("list-view");
    jobBoard.classList.add("grid-view");
    btnGrid.classList.add("active");
    btnList.classList.remove("active");
  } else {
    jobBoard.classList.remove("grid-view");
    jobBoard.classList.add("list-view");
    btnList.classList.add("active");
    btnGrid.classList.remove("active");
  }
}

// Function to show job details in modal
window.viewJobDetails = async function (jobId) {
  try {
    let job = jobs.find(j => j.id === jobId);
    if (!job) {
        const response = await fetch(`/api/jobs/${jobId}`);
        if (!response.ok) throw new Error('Failed to fetch job details');
        job = await response.json();
    }

    modalBody.innerHTML = `
        <div class="modal-header">
            <div class="job-company-logo">
                <i class="fas ${job.logoIcon || 'fa-building'}"></i>
            </div>
            <div class="modal-title-area">
                <h2>${job.title}</h2>
                <div class="modal-company-name">${job.company}</div>
                <div class="job-meta">
                    <span><i class="fas fa-map-marker-alt"></i> ${job.location || 'Remote'}</span>
                    <span><i class="fas fa-briefcase"></i> ${job.role_name || job.type || 'N/A'}</span>
                </div>
            </div>
        </div>
        
        <div class="modal-body-content">
            <div class="modal-section">
                <h4>Job Description</h4>
                <p>${job.description || 'No description provided.'}</p>
            </div>
            
            <div class="modal-section">
                <h4>Requirements</h4>
                <ul>
                    ${job.requirements ? job.requirements.map(req => `<li>${req}</li>`).join('') : '<li>No specific requirements.</li>'}
                </ul>
            </div>

            <div class="modal-section">
                <h4>Stats & Info</h4>
                <ul>
                    ${job.salary ? `<li><strong>Salary:</strong> ${job.salary}</li>` : ''}
                    <li><strong>Views:</strong> ${job.view_count || 0}</li>
                    <li><strong>Applications:</strong> ${job.application_count || 0}</li>
                    ${job.expiry_date ? `<li><strong>Expires:</strong> ${new Date(job.expiry_date).toLocaleDateString()}</li>` : ''}
                </ul>
            </div>
        </div>
        
        <div class="modal-footer">
            <button class="btn btn-primary btn-full" onclick="applyJob(${job.id})">Apply for this job</button>
        </div>
    `;

    // Show modal
    jobModal.classList.add("show");
    jobModal.style.display = "flex";
    document.body.style.overflow = "hidden"; // Prevent background scrolling
  } catch (err) {
    console.error('Error viewing job details:', err);
    alert('Failed to load job details');
  }
};

// Function to hide modal
function hideModal() {
  jobModal.classList.remove("show");
  setTimeout(() => {
    jobModal.style.display = "none";
    document.body.style.overflow = "auto"; // Restore background scrolling
  }, 300); // Wait for transition
}

// Stub function for applying to a job
window.applyJob = async function (jobId) {
  try {
    const response = await fetch(`/api/jobs/${jobId}/apply`, {
      method: 'POST'
    });
    const data = await response.json();
    if (response.ok && data.apply_url) {
      alert(`Application started. Redirecting to: ${data.apply_url}`);
      window.open(data.apply_url.startsWith('http') ? data.apply_url : `https://${data.apply_url}`, '_blank');
    } else {
      alert('Failed to apply for job.');
    }
  } catch (error) {
    console.error('Error applying to job:', error);
    alert('Failed to apply for job.');
  }
};
