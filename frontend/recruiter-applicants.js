document.addEventListener('DOMContentLoaded', () => {
    const selectedJobId = localStorage.getItem('selectedJobForApplicants');
    const tableContainer = document.getElementById('applicantsTable');
    const emptyElem = document.getElementById('emptyApplicantsState');
    const listElem = document.getElementById('applicantsList');
    const titleHeader = document.getElementById('jobTitleHeader');
    const typeBadge = document.getElementById('jobTypeBadge');

    if (!selectedJobId) {
        window.location.href = 'recruiter.html';
        return;
    }

    const jobs = SharedData.getJobs();
    const job = jobs.find(j => j.id == selectedJobId);

    if (!job) {
        alert('Job listing not found');
        window.location.href = 'recruiter.html';
        return;
    }

    titleHeader.textContent = `Applicants for: ${job.title}`;
    typeBadge.textContent = job.job_type;

    const renderApplicants = () => {
        const apps = SharedData.getApplications().filter(a => a.jobId == selectedJobId);
        
        if (apps.length === 0) {
            tableContainer.style.display = 'none';
            emptyElem.style.display = 'block';
            return;
        }

        listElem.innerHTML = apps.map(app => `
            <tr style="border-bottom: 1px solid var(--border);">
                <td style="padding: 1.5rem 2rem; font-weight: 700; color: var(--text-main);">${app.applicantName}</td>
                <td style="padding: 1.5rem 2rem; color: var(--text-secondary);">${app.applicantEmail}</td>
                <td style="padding: 1.5rem 2rem; color: var(--text-muted);">${new Date(app.appliedAt).toLocaleDateString()}</td>
                <td style="padding: 1.5rem 2rem;">
                    <span style="
                        padding: 0.4rem 0.8rem;
                        border-radius: 20px;
                        font-size: 0.75rem;
                        font-weight: 700;
                        text-transform: uppercase;
                        background: ${getStatusBg(app.status)};
                        color: ${getStatusColor(app.status)};
                    ">
                        ${app.status}
                    </span>
                </td>
                <td style="padding: 1.5rem 2rem; text-align: right;">
                    <select class="modern-form-input" style="padding: 0.25rem 0.50rem; font-size: 0.8rem; width: auto;" onchange="updateStatus(${app.id}, this.value)">
                        <option value="Applied" ${app.status === 'Applied' ? 'selected' : ''}>Applied</option>
                        <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                        <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                        <option value="Hired" ${app.status === 'Hired' ? 'selected' : ''}>Hired</option>
                    </select>
                </td>
            </tr>
        `).join('');
    };

    window.updateStatus = (appId, newStatus) => {
        SharedData.updateApplicationStatus(appId, newStatus);
        renderApplicants(); // Re-render table locally
        SharedData.showToast(`Application status updated to ${newStatus}`, 'success');
    };

    renderApplicants();
});

function getStatusBg(status) {
    switch (status.toLowerCase()) {
        case 'applied': return 'rgba(59, 130, 246, 0.1)';
        case 'shortlisted': return 'rgba(16, 185, 129, 0.1)';
        case 'rejected': return 'rgba(239, 68, 68, 0.1)';
        case 'hired': return 'rgba(139, 92, 246, 0.1)';
        default: return 'rgba(107, 114, 128, 0.1)';
    }
}

function getStatusColor(status) {
    switch (status.toLowerCase()) {
        case 'applied': return '#3b82f6';
        case 'shortlisted': return '#10b881';
        case 'rejected': return '#ef4444';
        case 'hired': return '#8b5cf6';
        default: return '#6b7280';
    }
}
