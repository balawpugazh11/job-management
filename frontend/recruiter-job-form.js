document.addEventListener('DOMContentLoaded', () => {
    const editJobId = localStorage.getItem('editJobId');
    const jobForm = document.getElementById('jobForm');
    const formTitle = document.getElementById('formTitle');

    if (!editJobId) {
        window.location.href = 'recruiter.html';
        return;
    }

    // Load from SharedData
    const jobs = SharedData.getJobs();
    const job = jobs.find(j => j.id == editJobId);

    if (!job) {
        alert('Job listing not found');
        window.location.href = 'recruiter.html';
        return;
    }

    // Populate the form
    formTitle.textContent = `Editing: ${job.title}`;
    document.getElementById('jobTitle').value = job.title;
    document.getElementById('companyName').value = job.company;
    document.getElementById('jobLocation').value = job.location;
    document.getElementById('jobType').value = job.job_type;
    document.getElementById('jobSalary').value = job.salary;
    document.getElementById('jobRole').value = job.role_name;
    document.getElementById('jobDescription').value = job.description;

    // Handle form submission (Update)
    jobForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const updatedData = {
            title: document.getElementById('jobTitle').value,
            company: document.getElementById('companyName').value,
            location: document.getElementById('jobLocation').value,
            job_type: document.getElementById('jobType').value,
            salary: document.getElementById('jobSalary').value,
            role_name: document.getElementById('jobRole').value,
            description: document.getElementById('jobDescription').value
        };

        // Use SharedData helper to update
        SharedData.updateJob(editJobId, updatedData);

        alert('Job updated successfully!');
        localStorage.removeItem('editJobId'); // cleanup
        window.location.href = 'recruiter.html';
    });
});
