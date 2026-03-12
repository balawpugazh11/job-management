document.addEventListener('DOMContentLoaded', () => {
    const listElem = document.getElementById('applicationsList');
    const tableElem = document.getElementById('applicationsTable');
    const emptyElem = document.getElementById('emptyState');

    const renderApplications = () => {
        const apps = SharedData.getApplications();
        
        if (apps.length === 0) {
            tableElem.style.display = 'none';
            emptyElem.style.display = 'block';
            return;
        }

        listElem.innerHTML = apps.map(app => `
            <tr style="border-bottom: 1px solid var(--border); transition: background 0.2s;" onmouseover="this.style.background='var(--surface-bg)'" onmouseout="this.style.background='transparent'">
                <td style="padding: 1.5rem 2rem;">
                    <div style="font-weight: 700; color: var(--text-main); margin-bottom: 0.25rem;">${app.jobTitle}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">#${app.jobId}</div>
                </td>
                <td style="padding: 1.5rem 2rem;">
                    <span style="font-weight: 500; color: var(--text-secondary);">${app.company}</span>
                </td>
                <td style="padding: 1.5rem 2rem; color: var(--text-muted);">
                    ${new Date(app.appliedAt).toLocaleDateString()}
                </td>
                <td style="padding: 1.5rem 2rem;">
                    <span class="status-badge status-${app.status.toLowerCase()}" style="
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
                    <button class="btn btn-outline" style="padding: 0.5rem 1rem; font-size: 0.85rem;" onclick="viewJob(${app.jobId})">
                        Details
                    </button>
                </td>
            </tr>
        `).join('');
    };

    renderApplications();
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

window.viewJob = (jobId) => {
    localStorage.setItem('selectedJobId', jobId);
    window.location.href = 'job-details.html';
};
