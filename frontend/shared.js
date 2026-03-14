const defaultJobs = [
    {
        id: 1,
        title: "Senior Frontend Engineer",
        company: "TechCorp India",
        location: "Bangalore",
        job_type: "Full-time",
        salary: "₹18,00,000 - ₹24,00,000",
        role_name: "Frontend",
        description: "We are looking for an experienced frontend engineer to build beautiful, responsive user interfaces using modern frameworks like React and Vue.",
        created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: "Open"
    },
    {
        id: 2,
        title: "Backend Developer",
        company: "InnovateTech",
        location: "Remote",
        job_type: "Contract",
        salary: "₹12,00,000 - ₹16,00,000",
        role_name: "Backend",
        description: "Join our core team to design and implement highly scalable backend systems using Node.js, Express, and PostgreSQL. Extensive experience with microservices required.",
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: "Open"
    },
    {
        id: 3,
        title: "Product Designer UI/UX",
        company: "DesignHub",
        location: "Pune",
        job_type: "Full-time",
        salary: "₹10,00,000 - ₹15,00,000",
        role_name: "Design",
        description: "Are you passionate about user experience? We need a talented product designer to collaborate with our engineering team to create seamless, intuitive, and modern user interaces.",
        created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
        status: "Open"
    },
    {
        id: 4,
        title: "Data Scientist",
        company: "DataWorks Analytics",
        location: "Hyderabad",
        job_type: "Full-time",
        salary: "₹20,00,000 - ₹30,00,000",
        role_name: "Data",
        description: "Looking for an analytical mind to interpret complex datasets and build predictive models that drive strategic business decisions. Python and machine learning experience is a must.",
        created_at: new Date(Date.now() - 86400000 * 10).toISOString(),
        status: "Open"
    },
    {
        id: 5,
        title: "Marketing Intern",
        company: "GrowthGenius",
        location: "Mumbai",
        job_type: "Internship",
        salary: "₹15,000 - ₹25,000 / month",
        role_name: "Marketing",
        description: "Kickstart your career by joining our dynamic marketing force. You'll help execute campaigns, track engagement metrics, and learn the ins and outs of digital marketing.",
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        status: "Open"
    }
];

// Initialize localStorage if empty
if (!localStorage.getItem('jobs')) {
    localStorage.setItem('jobs', JSON.stringify(defaultJobs));
}

if (!localStorage.getItem('applications')) {
    localStorage.setItem('applications', JSON.stringify([]));
}

// Shared Data Helpers
const SharedData = {
    getJobs: () => JSON.parse(localStorage.getItem('jobs') || '[]'),
    saveJobs: (jobs) => localStorage.setItem('jobs', JSON.stringify(jobs)),
    
    getApplications: () => JSON.parse(localStorage.getItem('applications') || '[]'),
    saveApplications: (apps) => localStorage.setItem('applications', JSON.stringify(apps)),
    
    addJob: (job) => {
        const jobs = SharedData.getJobs();
        jobs.push({ ...job, id: Date.now(), status: "Open" });
        SharedData.saveJobs(jobs);
    },
    
    updateJob: (jobId, updatedFields) => {
        const jobs = SharedData.getJobs();
        const index = jobs.findIndex(j => j.id == jobId);
        if (index !== -1) {
            jobs[index] = { ...jobs[index], ...updatedFields };
            SharedData.saveJobs(jobs);
        }
    },
    
    deleteJob: (jobId) => {
        const jobs = SharedData.getJobs().filter(j => j.id != jobId);
        SharedData.saveJobs(jobs);
        // Also clean up applications for this job (optional but good practice)
        const apps = SharedData.getApplications().filter(a => a.jobId != jobId);
        SharedData.saveApplications(apps);
    },
    
    applyForJob: (application) => {
        const apps = SharedData.getApplications();
        apps.push({
            ...application,
            id: Date.now(),
            appliedAt: new Date().toISOString(),
            status: "Applied"
        });
        SharedData.saveApplications(apps);
    },

    getApplicationsByEmail: (email) => {
        if (!email) return [];
        return SharedData.getApplications().filter(app => 
            app.applicantEmail && app.applicantEmail.toLowerCase() === email.toLowerCase()
        );
    },
    
    updateApplicationStatus: (appId, newStatus) => {
        const apps = SharedData.getApplications();
        const index = apps.findIndex(a => a.id == appId);
        if (index !== -1) {
            apps[index].status = newStatus;
            SharedData.saveApplications(apps);
        }
    },

    showToast: (message, type = 'success') => {
        let container = document.querySelector('.toast-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        container.appendChild(toast);

        // Animate in
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove after 3s
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500);
        }, 3000);
    }
};

// Global Listeners for shared functionality
document.addEventListener('DOMContentLoaded', () => {
    // Mobile navbar toggle
    const navbar = document.querySelector('.site-navbar');
    const mobileToggle = document.querySelector('.mobile-menu-btn');
    if (navbar && mobileToggle) {
        mobileToggle.setAttribute('aria-expanded', 'false');
        mobileToggle.addEventListener('click', () => {
            const isOpen = navbar.classList.toggle('mobile-open');
            mobileToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    }

    // Close mobile menu when a nav link is clicked
    document.body.addEventListener('click', (e) => {
        const navLink = e.target.closest('.nav-menu a');
        if (navLink && navbar && navbar.classList.contains('mobile-open')) {
            navbar.classList.remove('mobile-open');
        }
    });

    // Profile Icon Click
    document.body.addEventListener('click', (e) => {
        const profileIcon = e.target.closest('.profile-icon');
        if (profileIcon) {
            e.preventDefault();
            SharedData.showToast('Profile management is coming soon!', 'info');
        }
    });

    // Unified Search bar Enter key handling (if not already handled)
    document.body.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const navSearchInput = document.getElementById('navSearchInput');
            if (navSearchInput && document.activeElement === navSearchInput) {
                const query = navSearchInput.value.trim();
                const target = query ? `jobs.html?q=${encodeURIComponent(query)}` : 'jobs.html';
                window.location.href = target;
            }
        }
    });
});
