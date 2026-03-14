document.addEventListener('DOMContentLoaded', () => {
    const listElem = document.getElementById('applicationsList');
    const tableElem = document.getElementById('applicationsTable');
    const emptyElem = document.getElementById('emptyState');
    const emailInput = document.getElementById('userEmailFilter');
    const syncBtn = document.getElementById('syncBtn');

    // Load saved email if any
    const savedEmail = localStorage.getItem('lastUserEmail');
    if (savedEmail) {
        emailInput.value = savedEmail;
    }

    const renderApplications = (email = '') => {
        let apps = [];
        if (email) {
            apps = SharedData.getApplicationsByEmail(email);
            localStorage.setItem('lastUserEmail', email);
        } else {
            apps = SharedData.getApplications();
        }

        if (apps.length === 0) {
            tableElem.style.display = 'none';
            emptyElem.style.display = 'block';
            emptyElem.querySelector('p').textContent = email
                ? `No applications found for ${email}. Make sure you used this email when applying.`
                : `Your applications will appear here once you start applying. Your dream job is just a click away!`;
            return;
        }

        tableElem.style.display = 'block';
        emptyElem.style.display = 'none';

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
                    <span class="status-badge" style="
                        padding: 0.5rem 1rem;
                        border-radius: 30px;
                        font-size: 0.75rem;
                        font-weight: 700;
                        text-transform: uppercase;
                        letter-spacing: 0.5px;
                        display: inline-flex;
                        align-items: center;
                        gap: 6px;
                        background: ${getStatusBg(app.status)};
                        color: ${getStatusColor(app.status)};
                        border: 1px solid ${getStatusBorder(app.status)};
                    ">
                        ${getStatusIcon(app.status)} ${app.status}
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

    syncBtn.addEventListener('click', () => {
        const email = emailInput.value.trim();
        if (email) {
            SharedData.showToast('Syncing applications...', 'info');
            setTimeout(() => {
                renderApplications(email);
            }, 500);
        } else {
            SharedData.showToast('Please enter an email address', 'error');
            renderApplications();
        }
    });

    // Enter key support for email input
    emailInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') syncBtn.click();
    });

    renderApplications(emailInput.value.trim());
});

function getStatusIcon(status) {
    switch (status.toLowerCase()) {
        case 'applied': return '<i class="fas fa-paper-plane"></i>';
        case 'shortlisted': return '<i class="fas fa-star"></i>';
        case 'rejected': return '<i class="fas fa-times-circle"></i>';
        case 'hired': return '<i class="fas fa-check-double"></i>';
        default: return '<i class="fas fa-info-circle"></i>';
    }
}

function getStatusBorder(status) {
    switch (status.toLowerCase()) {
        case 'applied': return 'rgba(59, 130, 246, 0.2)';
        case 'shortlisted': return 'rgba(16, 185, 129, 0.2)';
        case 'rejected': return 'rgba(239, 68, 68, 0.2)';
        case 'hired': return 'rgba(139, 92, 246, 0.2)';
        default: return 'rgba(107, 114, 128, 0.2)';
    }
}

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
