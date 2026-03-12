document.addEventListener('DOMContentLoaded', () => {
    // Check access
    const role = localStorage.getItem('role');
    if (role !== 'recruiter') {
        window.location.href = 'recruiter-login.html';
        return;
    }

    const jobPostForm = document.getElementById('jobPostForm');
    const postedJobsList = document.getElementById('postedJobsList');
    const activeJobsCount = document.getElementById('activeJobsCount');
    const logoutBtn = document.getElementById('logoutBtn');

    // Load and render jobs
    const loadRecruiterJobs = () => {
        const jobs = SharedData.getJobs();
        const apps = SharedData.getApplications();
        renderJobs(jobs, apps);
        activeJobsCount.textContent = jobs.filter(j => j.status === "Open" || !j.status).length;
    };

    const renderJobs = (jobs, apps) => {
        if (jobs.length === 0) {
            postedJobsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h4>No jobs posted yet</h4>
                    <p>Fill out the form to post your first job opportunity.</p>
                </div>
            `;
            return;
        }

        // Render in reverse order (newest first)
        postedJobsList.innerHTML = jobs.map((job) => {
            const applicants = apps.filter(a => a.jobId == job.id);
            
            // Generate initials for placeholder
            const companyName = job.company || "Company";
            const initials = companyName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
            const colors = ['#4a6cf7', '#00c985', '#facc15', '#ef4444', '#8b5cf6', '#ec4899'];
            const colorIndex = (companyName.length % colors.length);
            const avatarColor = colors[colorIndex];

            return `
            <article class="job-card" style="animation: slideIn 0.3s ease forwards; opacity: ${job.status === 'Closed' ? '0.6' : '1'}">
                <div class="job-card-header">
                    <div class="job-card-logo-placeholder" style="background: ${avatarColor}20; color: ${avatarColor}; border-color: ${avatarColor}40; font-weight: 800; font-size: 1.25rem;">${initials}</div>
                    <div>
                        <h3 class="job-card-title">${job.title} ${job.status === 'Closed' ? '<span style="color: var(--error); font-size: 0.7rem; vertical-align: middle;">[CLOSED]</span>' : ''}</h3>
                        <p class="job-card-company">
                            <span><i class="fas fa-building"></i> ${job.company}</span>
                            <span>•</span>
                            <span><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
                        </p>
                    </div>
                    <div style="margin-left: auto; display: flex; gap: 0.5rem;">
                         <button class="btn btn-outline" style="padding: 0.5rem; color: var(--primary);" onclick="editJob(${job.id})" title="Edit Job">
                            <i class="fas fa-edit"></i>
                         </button>
                         <button class="btn btn-outline" style="padding: 0.5rem; color: var(--warning);" onclick="closeJobListing(${job.id})" ${job.status === 'Closed' ? 'disabled' : ''} title="Close Listing">
                            <i class="fas fa-times-circle"></i>
                         </button>
                         <button class="btn btn-outline" style="padding: 0.5rem; color: var(--error);" onclick="deleteJobListing(${job.id})" title="Delete Job">
                            <i class="fas fa-trash"></i>
                         </button>
                    </div>
                </div>
                <div class="job-card-body">
                    <div class="job-card-tags">
                        <span class="tag"><i class="fas fa-briefcase"></i> ${job.job_type}</span>
                        ${job.salary ? `<span class="tag"><i class="fas fa-money-bill-wave"></i> ${job.salary}</span>` : ''}
                        <span class="tag"><i class="fas fa-user-friends"></i> ${applicants.length} Applicants</span>
                    </div>
                </div>
                <div class="job-card-footer" style="display: flex; justify-content: space-between; align-items: center;">
                    <div class="job-card-meta">
                        <span><i class="far fa-calendar-alt"></i> Posted: ${new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                    <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="viewApplicants(${job.id})">
                        Manage Applicants
                    </button>
                </div>
            </article>
        `}).reverse().join('');
    };

    // Form logic refactored to button redirect in HTML (optional, but requested in workflow)
    // We'll keep the form on recruiter.html for now but update logic to use SharedData
    jobPostForm.addEventListener('submit', (e) => {
        e.preventDefault();

        SharedData.addJob({
            title: document.getElementById('jobTitle').value,
            company: document.getElementById('companyName').value,
            location: document.getElementById('jobLocation').value,
            job_type: document.getElementById('jobType').value,
            salary: document.getElementById('jobSalary').value,
            role_name: document.getElementById('jobRole').value,
            description: document.getElementById('jobDescription').value,
            created_at: new Date().toISOString()
        });

        jobPostForm.reset();
        loadRecruiterJobs();
        alert('Job posted successfully!');
    });

    // Logout
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('role');
        window.location.href = 'index.html';
    });

    window.deleteJobListing = (jobId) => {
        if (confirm('Are you sure you want to PERMANENTLY delete this job and all its applications? This cannot be undone.')) {
            SharedData.deleteJob(jobId);
            loadRecruiterJobs();
        }
    };

    // Re-implementing deleteJob properly using ID
    window.closeJobListing = (jobId) => {
        if (confirm('Are you sure you want to close this job listing? It will no longer be open for applications.')) {
            SharedData.updateJob(jobId, { status: "Closed" });
            loadRecruiterJobs();
        }
    };

    window.editJob = (jobId) => {
        localStorage.setItem('editJobId', jobId);
        window.location.href = 'recruiter-job-form.html';
    };

    window.viewApplicants = (jobId) => {
        localStorage.setItem('selectedJobForApplicants', jobId);
        window.location.href = 'recruiter-applicants.html';
    };

    // Initial load
    loadRecruiterJobs();
});
