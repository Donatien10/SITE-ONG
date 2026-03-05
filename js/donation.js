// Donation page functionality with database integration
let selectedAmount = 0;

// Amount button selection
document.querySelectorAll('.amount-btn').forEach(button => {
    button.addEventListener('click', function() {
        const amount = this.getAttribute('data-amount');
        const customAmountInput = document.getElementById('customAmount');
        
        // Remove active class from all buttons
        document.querySelectorAll('.amount-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active class to clicked button
        this.classList.add('active');
        
        if (amount === 'other') {
            customAmountInput.style.display = 'block';
            customAmountInput.focus();
            selectedAmount = 0;
        } else {
            customAmountInput.style.display = 'none';
            selectedAmount = parseInt(amount);
        }
    });
});

// Custom amount input
document.getElementById('customAmount').addEventListener('input', function() {
    selectedAmount = parseInt(this.value) || 0;
});

// Form submission with database integration
document.getElementById('donationForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const finalAmount = selectedAmount || parseInt(document.getElementById('customAmount').value) || 0;
    const donorName = document.getElementById('donorName').value;
    const donorEmail = document.getElementById('donorEmail').value;
    const donorPhone = document.getElementById('donorPhone').value;
    const donationType = document.getElementById('donationType').value;
    const donorAddress = document.getElementById('donorAddress').value;
    const donorMessage = document.getElementById('donorMessage').value;
    const newsletter = document.getElementById('newsletter').checked;
    const anonymous = document.getElementById('anonymous').checked;
    
    // Validation
    if (finalAmount <= 0) {
        alert('Veuillez sélectionner un montant à donner.');
        return;
    }
    
    if (!donorName || !donorEmail) {
        alert('Veuillez remplir tous les champs obligatoires.');
        return;
    }
    
    if (!isValidEmail(donorEmail)) {
        alert('Veuillez entrer une adresse email valide.');
        return;
    }
    
    // Show loading state
    const submitButton = this.querySelector('button[type="submit"]');
    const originalButtonText = submitButton.textContent;
    submitButton.textContent = 'Traitement en cours...';
    submitButton.disabled = true;
    
    try {
        // Prepare donation data
        const donationData = {
            amount: finalAmount,
            donorName: anonymous ? 'Anonyme' : donorName,
            donorEmail: anonymous ? 'Anonyme' : donorEmail,
            donorPhone: donorPhone,
            donationType: donationType,
            donorAddress: donorAddress || 'Yopougon, Abidjan',
            donorMessage: donorMessage,
            newsletter: newsletter,
            anonymous: anonymous,
            date: new Date().toISOString()
        };
        
        // Send notification (this will save to DB and send emails/WhatsApp)
        const result = await window.notificationService.sendDonationNotification(donationData);
        
        if (result.success) {
            // Show thank you modal
            showThankYouModal(donationData);
            
            // Reset form
            this.reset();
            selectedAmount = 0;
            document.querySelectorAll('.amount-btn').forEach(btn => btn.classList.remove('active'));
            document.getElementById('customAmount').style.display = 'none';
        } else {
            alert('Erreur: ' + result.message);
        }
        
    } catch (error) {
        console.error('Error processing donation:', error);
        alert('Une erreur est survenue lors du traitement de votre don. Veuillez réessayer.');
    } finally {
        // Reset button
        submitButton.textContent = originalButtonText;
        submitButton.disabled = false;
    }
});

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Show thank you modal
function showThankYouModal(donationData) {
    const modal = document.getElementById('thankYouModal');
    const modalContent = modal.querySelector('.thank-you-content');
    
    // Update modal content
    modalContent.innerHTML = `
        <i class="fas fa-heart thank-you-icon"></i>
        <h2>Merci pour votre générosité !</h2>
        <p>Votre don de <strong>${donationData.amount.toLocaleString()} FCFA</strong> a été enregistré avec succès.</p>
        <p>Un reçu a été envoyé à votre adresse email.</p>
        <button class="btn btn-primary" onclick="closeThankYouModal()">Fermer</button>
    `;
    
    modal.style.display = 'block';
}

// Close thank you modal
function closeThankYouModal() {
    document.getElementById('thankYouModal').style.display = 'none';
}

// Close modal when clicking the X or outside the modal
document.addEventListener('click', function(e) {
    const modal = document.getElementById('thankYouModal');
    const closeBtn = modal.querySelector('.close');
    
    if (e.target === modal || e.target === closeBtn) {
        modal.style.display = 'none';
    }
});

// Payment method simulation
document.querySelectorAll('.payment-icons i').forEach(icon => {
    icon.addEventListener('click', function() {
        const method = this.classList.value;
        let methodName = '';
        
        if (method.includes('visa')) methodName = 'Visa';
        else if (method.includes('mastercard')) methodName = 'Mastercard';
        else if (method.includes('mobile')) methodName = 'Mobile Money';
        else if (method.includes('money')) methodName = 'Espèces';
        
        alert(`Méthode de paiement sélectionnée : ${methodName}`);
    });
});

// Newsletter subscription
document.getElementById('newsletter').addEventListener('change', function() {
    if (this.checked) {
        console.log('Newsletter subscription enabled');
    } else {
        console.log('Newsletter subscription disabled');
    }
});

// Anonymous donation
document.getElementById('anonymous').addEventListener('change', function() {
    const nameInput = document.getElementById('donorName');
    const emailInput = document.getElementById('donorEmail');
    
    if (this.checked) {
        nameInput.placeholder = 'Votre nom (restera anonyme)';
        emailInput.placeholder = 'Votre email (restera anonyme)';
    } else {
        nameInput.placeholder = 'Votre nom';
        emailInput.placeholder = 'Votre email';
    }
});

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    console.log('Donation page loaded with database integration');
    
    // Load previous donations if any
    fetch('tables/donations')
        .then(response => response.json())
        .then(data => {
            console.log(`Total donations in database: ${data.total || 0}`);
        })
        .catch(error => {
            console.error('Error loading donations:', error);
        });
});