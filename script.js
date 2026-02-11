document.addEventListener('DOMContentLoaded', function () {
    // Shared Data: Doctors
    const doctors = [
        {
            id: 1,
            name: "Dr. Ramesh Kumar",
            specialization: "Cardiologist",
            image: "https://hsa.edu.pk/wp-content/uploads/2023/01/Dr.Ramesh-Kumar.png",
            available: true
        },
        {
            id: 2,
            name: "Dr. Neha Sharma",
            specialization: "Dentist",
            image: "https://hiims.in/vopd/assets/img/doctor/Dr._Neha_Sharma.png",
            available: true
        },
        {
            id: 3,
            name: "Dr. Priya Singh",
            specialization: "Orthopedic",
            image: "https://st.depositphotos.com/49005766/54607/i/1600/depositphotos_546073776-stock-photo-indian-female-doctor-portrait-south.jpg",
            available: false
        }
    ];

    // Health Tips Data
    const healthTips = [
        "Drink at least 8 glasses of water daily to stay hydrated.",
        "Include fruits and vegetables in every meal for better immunity.",
        "Walk for at text 30 minutes every day to keep your heart healthy.",
        "Sleep for 7-8 hours each night to improve mental focus.",
        "Limit sugar intake to reduce the risk of diabetes and obesity.",
        "Wash your hands frequently to prevent the spread of germs.",
        "Practice deep breathing exercises to manage stress effectively.",
        "Avoid smoking and limit alcohol consumption for a healthier life."
    ];

    // Page: Doctors Listing
    const doctorGrid = document.getElementById('doctorGrid');
    if (doctorGrid) {
        doctors.forEach(doctor => {
            const availabilityClass = doctor.available ? 'badge-available' : 'badge-unavailable';
            const availabilityText = doctor.available ? 'Available' : 'Not Available';
            const btnState = doctor.available ? '' : 'disabled';
            const btnText = doctor.available ? 'Book Appointment' : 'Unavailable';

            const cardHTML = `
                <div class="col-md-4 mb-4">
                    <div class="card doctor-card h-100 position-relative">
                        <span class="availability-badge ${availabilityClass}">
                            ${availabilityText}
                        </span>
                        <img src="${doctor.image}" class="card-img-top doctor-img" alt="${doctor.name}">
                        <div class="card-body text-center">
                            <h5 class="card-title">${doctor.name}</h5>
                            <p class="card-text text-muted">${doctor.specialization}</p>
                            <a href="appointment.html?doctorId=${doctor.id}" class="btn btn-primary w-100 ${btnState}">
                                ${btnText}
                            </a>
                        </div>
                    </div>
                </div>
            `;
            doctorGrid.innerHTML += cardHTML;
        });
    }

    // Page: Appointment Form
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        // Pre-select doctor if came from doctors page
        const urlParams = new URLSearchParams(window.location.search);
        const preSelectedDoctorId = urlParams.get('doctorId');

        const doctorSelect = document.getElementById('doctorSelect');

        // Populate doctor dropdown
        doctors.forEach(doc => {
            if (doc.available) {
                const option = document.createElement('option');
                option.value = doc.id;
                option.text = `${doc.name} (${doc.specialization})`;
                if (doc.id == preSelectedDoctorId) {
                    option.selected = true;
                }
                doctorSelect.appendChild(option);
            }
        });

        // Form Submission
        appointmentForm.addEventListener('submit', function (e) {
            e.preventDefault();

            if (!this.checkValidity()) {
                e.stopPropagation();
                this.classList.add('was-validated');
                return;
            }

            const appointment = {
                id: Date.now(),
                patientName: document.getElementById('patientName').value,
                patientAge: document.getElementById('patientAge').value,
                doctorName: doctorSelect.options[doctorSelect.selectedIndex].text,
                appointmentDate: document.getElementById('appointmentDate').value,
                timeSlot: document.getElementById('timeSlot').value,
                problemDesc: document.getElementById('problemDesc').value
            };

            // Save to LocalStorage (Array)
            let appointments = JSON.parse(localStorage.getItem('appointments')) || [];
            appointments.push(appointment);
            localStorage.setItem('appointments', JSON.stringify(appointments));

            // Save latest for confirmation page
            localStorage.setItem('latestAppointment', JSON.stringify(appointment));

            // Redirect
            window.location.href = 'confirm.html';
        });

        // Set min date to today
        const dateInput = document.getElementById('appointmentDate');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.setAttribute('min', today);
        }
    }

    // Page: Confirmation
    const confirmationDetails = document.getElementById('confirmationDetails');
    if (confirmationDetails) {
        const appointment = JSON.parse(localStorage.getItem('latestAppointment'));

        if (appointment) {
            document.getElementById('confPatient').textContent = appointment.patientName;
            document.getElementById('confDoctor').textContent = appointment.doctorName;
            document.getElementById('confDate').textContent = appointment.appointmentDate;
            document.getElementById('confTime').textContent = appointment.timeSlot;
        } else {
            document.querySelector('.confirmation-card').innerHTML = `
                <div class="text-danger">
                    <h3>No appointment found.</h3>
                    <a href="index.html" class="btn btn-primary mt-3">Return Home</a>
                </div>
            `;
        }
    }

    // Page: Dashboard
    const totalAppointmentsEl = document.getElementById('totalAppointments');
    if (totalAppointmentsEl) { // Check if we are on dashboard page
        updateDashboard(doctors);
    }

    // Page: History
    const historyTableBody = document.getElementById('historyTableBody');
    if (historyTableBody) {
        loadAppointmentHistory();
    }

    // --- Helper Functions ---

    function updateDashboard(doctorsList) {
        const appointments = JSON.parse(localStorage.getItem('appointments')) || [];
        const today = new Date().toISOString().split('T')[0];

        // 1. Update Stats
        document.getElementById('totalAppointments').textContent = appointments.length;

        const todaysCount = appointments.filter(app => app.appointmentDate === today).length;
        document.getElementById('todayAppointments').textContent = todaysCount;

        const availableDoctorsCount = doctorsList.filter(doc => doc.available).length;
        document.getElementById('availableDoctors').textContent = availableDoctorsCount;

        // 2. Health Tips Logic
        const tipTextElement = document.getElementById('healthTipText');
        const nextTipBtn = document.getElementById('nextTipBtn');

        function showRandomTip() {
            const randomIndex = Math.floor(Math.random() * healthTips.length);
            tipTextElement.textContent = healthTips[randomIndex];
        }

        // Show initial tip
        showRandomTip();

        // Button listener
        nextTipBtn.addEventListener('click', showRandomTip);
    }

    function loadAppointmentHistory() {
        // 1. Clear Data
        localStorage.removeItem('appointments');

        // 2. Update UI
        const historyTable = document.getElementById('historyTable');
        const noHistoryMsg = document.getElementById('noHistoryMsg');

        if (historyTable) historyTable.style.display = 'none';
        if (noHistoryMsg) noHistoryMsg.style.display = 'block';
    }
});
