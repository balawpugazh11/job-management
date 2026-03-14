document.addEventListener('DOMContentLoaded', async () => {
    const jobId = localStorage.getItem('selectedJobId');
    const loadingElem = document.getElementById('jobLoading');
    const detailsContainer = document.getElementById('jobDetailsContainer');
    const errorElem = document.getElementById('jobError');

    if (!jobId) {
        window.location.href = 'jobs.html';
        return;
    }

    let job = null;

    // Try backend first
    try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (res.ok) {
            job = await res.json();
        }
    } catch (e) {
        console.warn('Failed to load job from API, falling back to local storage');
    }

    // Fallback to SharedData if needed
    if (!job) {
        const jobs = SharedData.getJobs();
        job = jobs.find(j => String(j.id) === String(jobId));
    }

    if (!job) {
        loadingElem.style.display = 'none';
        errorElem.style.display = 'block';
        return;
    }

    // Populate the page
    document.getElementById('jobTitle').textContent = job.title;
    document.getElementById('modalJobTitle').textContent = job.title;
    document.getElementById('jobCompany').textContent = job.company;
    document.getElementById('jobLocation').innerHTML = `<i class="fas fa-map-marker-alt" style="margin-right: 0.5rem; color: var(--primary);"></i> ${job.location}`;
    document.getElementById('jobSalary').innerHTML = `<i class="fas fa-money-bill-wave" style="margin-right: 0.5rem; color: var(--success);"></i> ${job.salary || 'Competitive Salary'}`;
    document.getElementById('jobDate').innerHTML = `<i class="far fa-calendar-alt" style="margin-right: 0.5rem;"></i> Posted ${new Date(job.created_at).toLocaleDateString()}`;
    document.getElementById('jobDescription').textContent = job.description;

    // Render tags
    const tagsContainer = document.getElementById('jobTags');
    const tags = [job.job_type, job.salary, job.role_name].filter(Boolean);
    tagsContainer.innerHTML = tags.map(tag => `<span class="tag">${tag}</span>`).join('');

    // Hide loading / show content
    loadingElem.style.display = 'none';
    detailsContainer.style.display = 'block';

    // Check if already applied (scoped to saved email)
    const savedEmail = localStorage.getItem('lastUserEmail');
    if (savedEmail) {
        const applications = SharedData.getApplicationsByEmail(savedEmail);
        const hasApplied = applications.some(app => app.jobId == jobId);
        
        if (hasApplied) {
            const applyBtn = document.querySelector('.sidebar-card .btn-primary');
            if (applyBtn) {
                applyBtn.innerHTML = '<i class="fas fa-check-circle" style="margin-right: 0.5rem;"></i> Already Applied';
                applyBtn.classList.remove('btn-primary');
                applyBtn.classList.add('btn-outline');
                applyBtn.style.color = 'var(--success)';
                applyBtn.style.borderColor = 'var(--success)';
                applyBtn.disabled = true;
                applyBtn.onclick = null;
            }
        }
    }
});

window.openApplyModal = function() {
    const modal = document.getElementById('applyModal');
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
};

window.closeApplyModal = function() {
    const modal = document.getElementById('applyModal');
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
};

window.submitApplication = async function() {
    const form = document.getElementById('applicationForm');
    const jobId = localStorage.getItem('selectedJobId');
    const name = document.getElementById('applicantName').value;
    const email = document.getElementById('applicantEmail').value;
    const pitch = document.getElementById('applicantPitch').value;

    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const jobs = SharedData.getJobs();
    const job = jobs.find(j => j.id == jobId);

    // Save
    SharedData.applyForJob({
        jobId: job.id,
        jobTitle: job.title,
        company: job.company,
        applicantName: name,
        applicantEmail: email,
        pitch: pitch
    });

    // Simple success flow
    alert('Application submitted successfully!');
    closeApplyModal();
    window.location.href = 'my-applications.html';
};
