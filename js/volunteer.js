// Volunteer page functionality

// Form submission
document.getElementById('volunteerForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form data
    const volunteerData = {
        name: document.getElementById('volunteerName').value,
        email: document.getElementById('volunteerEmail').value,
        phone: document.getElementById('volunteerPhone').value,
        age: parseInt(document.getElementById('volunteerAge').value),
        address: document.getElementById('volunteerAddress').value,
        profession: document.getElementById('volunteerProfession').value,
        availability: document.getElementById('availability').value,
        duration: document.getElementById('duration').value,
        missionType: document.getElementById('missionType').value,
        experience: document.getElementById('experience').value,
        skills: document.getElementById('skills').value,
        motivation: document.getElementById('motivation').value,
        newsletter: document.getElementById('newsletter').checked,
        terms: document.getElementById('terms').checked,
        date: new Date().toISOString(),
        id: generateId(),
        status: 'pending'
    };
    
    // Validation
    if (!validateForm(volunteerData)) {
        return;
    }
    
    // Show loading state
    const submitButton = this.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Envoi en cours...';
    submitButton.disabled = true;
    
    // Simulate processing
    setTimeout(() => {
        // Save volunteer application
        saveVolunteer(volunteerData);
        
        // Send confirmation email
        sendVolunteerConfirmation(volunteerData);
        
        // Show success modal
        showSuccessModal(volunteerData);
        
        // Reset button
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
        
        // Reset form
        this.reset();
        
    }, 2000);
});

// Form validation
function validateForm(data) {
    // Check required fields
    const requiredFields = ['name', 'email', 'phone', 'age', 'address', 'profession', 'availability', 'duration', 'missionType', 'motivation'];
    
    for (let field of requiredFields) {
        if (!data[field] || data[field].toString().trim() === '') {
            alert(`Veuillez remplir le champ : ${getFieldLabel(field)}`);
            return false;
        }
    }
    
    // Validate email
    if (!isValidEmail(data.email)) {
        alert('Veuillez entrer une adresse email valide.');
        return false;
    }
    
    // Validate age
    if (data.age < 18) {
        alert('Vous devez avoir au moins 18 ans pour devenir bénévole.');
        return false;
    }
    
    // Validate phone (Ivory Coast format)
    if (!isValidPhone(data.phone)) {
        alert('Veuillez entrer un numéro de téléphone valide (format: +225 XX XX XX XX XX).');
        return false;
    }
    
    // Check terms acceptance
    if (!data.terms) {
        alert('Vous devez accepter les conditions générales.');
        return false;
    }
    
    return true;
}

// Get field label for error messages
function getFieldLabel(field) {
    const labels = {
        name: 'Nom complet',
        email: 'Email',
        phone: 'Téléphone',
        age: 'Âge',
        address: 'Adresse',
        profession: 'Profession',
        availability: 'Disponibilité',
        duration: 'Durée d\'engagement',
        missionType: 'Type de mission',
        motivation: 'Motivations'
    };
    return labels[field] || field;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation for Ivory Coast
function isValidPhone(phone) {
    // Accept formats like: +225 07 58 00 18 24, 07 58 00 18 24, 0758001824
    const phoneRegex = /^(\+225\s?)?[0-9]{2}[\s]?[0-9]{2}[\s]?[0-9]{2}[\s]?[0-9]{2}[\s]?[0-9]{2}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Save volunteer application
function saveVolunteer(volunteerData) {
    let volunteers = JSON.parse(localStorage.getItem('ongVolunteers') || '[]');
    volunteers.push(volunteerData);
    localStorage.setItem('ongVolunteers', JSON.stringify(volunteers));
    console.log('Volunteer application saved:', volunteerData);
}

// Send confirmation
function sendVolunteerConfirmation(volunteerData) {
    console.log('Confirmation email sent to:', volunteerData.email);
    
    const emailContent = `
        Cher(e) ${volunteerData.name},
        
        Merci pour votre candidature à devenir bénévole à l'ONG Sainte Andrée.
        
        Nous avons bien reçu votre demande et nous vous contacterons dans un délai de 7 jours ouvrables pour un entretien.
        
        Type de mission souhaitée: ${volunteerData.missionType}
        Disponibilité: ${volunteerData.availability}
        Durée: ${volunteerData.duration}
        
        A bientôt,
        L'équipe de l'ONG Sainte Andrée
    `;
    
    console.log('Email content:', emailContent);
}

// Show success modal
function showSuccessModal(volunteerData) {
    const modal = document.getElementById('successModal');
    const modalContent = modal.querySelector('.success-content');
    
    modalContent.innerHTML = `
        <i class="fas fa-check-circle success-icon"></i>
        <h2>Candidature reçue !</h2>
        <p>Merci ${volunteerData.name} pour votre candidature.</p>
        <p>Nous vous contacterons dans un délai de 7 jours ouvrables.</p>
        <button class="btn btn-primary" onclick="closeSuccessModal()">Fermer</button>
    `;
    
    modal.style.display = 'block';
}

// Close success modal
function closeSuccessModal() {
    document.getElementById('successModal').style.display = 'none';
}

// Close modal when clicking the X or outside
document.addEventListener('click', function(e) {
    const modal = document.getElementById('successModal');
    const closeBtn = modal.querySelector('.close');
    
    if (e.target === modal || e.target === closeBtn) {
        modal.style.display = 'none';
    }
});

// Auto-format phone number
function formatPhoneNumber(value) {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format as XX XX XX XX XX
    if (digits.length <= 10) {
        return digits.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{0,2})/, '$1 $2 $3 $4 $5').trim();
    }
    
    return value;
}

document.getElementById('volunteerPhone').addEventListener('input', function(e) {
    this.value = formatPhoneNumber(this.value);
});

// Newsletter subscription
document.getElementById('newsletter').addEventListener('change', function() {
    if (this.checked) {
        console.log('Volunteer newsletter subscription enabled');
    } else {
        console.log('Volunteer newsletter subscription disabled');
    }
});

// Skills suggestions
document.getElementById('skills').addEventListener('focus', function() {
    const suggestions = [
        'Premiers secours', 'Enseignement', 'Informatique', 'Médecine', 'Logistique',
        'Communication', 'Langues étrangères', 'Gestion de projet', 'Travail social',
        'Agriculture', 'Construction', 'Art', 'Musique', 'Sport'
    ];
    
    // You could implement a dropdown with suggestions here
    console.log('Skills suggestions:', suggestions);
});

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Volunteer page loaded');
    
    // Load previous applications if any
    const volunteers = JSON.parse(localStorage.getItem('ongVolunteers') || '[]');
    if (volunteers.length > 0) {
        console.log(`Total volunteer applications: ${volunteers.length}`);
        console.log(`Pending applications: ${volunteers.filter(v => v.status === 'pending').length}`);
    }
});