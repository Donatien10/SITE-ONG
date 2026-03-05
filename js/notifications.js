// Email and WhatsApp notification system for ONG Sainte Andrée

class NotificationService {
    constructor() {
        this.adminEmail = 'mfesdona025@gmail.com';
        this.adminWhatsApp = '+2250566015174';
    }

    // Send donation notification
    async sendDonationNotification(donationData) {
        try {
            // 1. Save to database
            await this.saveDonationToDB(donationData);
            
            // 2. Send email notification
            await this.sendEmailNotification('Nouveau don reçu', this.formatDonationEmail(donationData));
            
            // 3. Send WhatsApp notification
            await this.sendWhatsAppNotification(this.formatDonationWhatsApp(donationData));
            
            // 4. Send confirmation to donor
            await this.sendDonorConfirmation(donationData);
            
            console.log('Donation notification sent successfully');
            return { success: true, message: 'Notification envoyée' };
        } catch (error) {
            console.error('Error sending donation notification:', error);
            return { success: false, message: 'Erreur lors de l\'envoi de la notification' };
        }
    }

    // Send volunteer notification
    async sendVolunteerNotification(volunteerData) {
        try {
            // 1. Save to database
            await this.saveVolunteerToDB(volunteerData);
            
            // 2. Send email notification
            await this.sendEmailNotification('Nouvelle candidature bénévole', this.formatVolunteerEmail(volunteerData));
            
            // 3. Send WhatsApp notification
            await this.sendWhatsAppNotification(this.formatVolunteerWhatsApp(volunteerData));
            
            // 4. Send confirmation to volunteer
            await this.sendVolunteerConfirmation(volunteerData);
            
            console.log('Volunteer notification sent successfully');
            return { success: true, message: 'Notification envoyée' };
        } catch (error) {
            console.error('Error sending volunteer notification:', error);
            return { success: false, message: 'Erreur lors de l\'envoi de la notification' };
        }
    }

    // Save donation to database
    async saveDonationToDB(donationData) {
        const donation = {
            amount: donationData.amount,
            donor_name: donationData.donorName,
            donor_email: donationData.donorEmail,
            donor_phone: donationData.donorPhone,
            donation_type: donationData.donationType,
            donor_address: donationData.donorAddress,
            donor_message: donationData.donorMessage,
            newsletter: donationData.newsletter,
            anonymous: donationData.anonymous,
            payment_method: 'mobile_money', // Default for now
            payment_status: 'pending',
            receipt_sent: false,
            notification_sent: true
        };

        try {
            const response = await fetch('tables/donations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(donation)
            });

            if (!response.ok) {
                throw new Error('Failed to save donation');
            }

            const result = await response.json();
            console.log('Donation saved to database:', result);
            return result;
        } catch (error) {
            console.error('Error saving donation:', error);
            throw error;
        }
    }

    // Save volunteer to database
    async saveVolunteerToDB(volunteerData) {
        const volunteer = {
            name: volunteerData.name,
            email: volunteerData.email,
            phone: volunteerData.phone,
            age: volunteerData.age,
            address: volunteerData.address,
            profession: volunteerData.profession,
            availability: volunteerData.availability,
            duration: volunteerData.duration,
            mission_type: volunteerData.missionType,
            experience: volunteerData.experience,
            skills: volunteerData.skills,
            motivation: volunteerData.motivation,
            status: 'pending',
            notification_sent: true
        };

        try {
            const response = await fetch('tables/volunteers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(volunteer)
            });

            if (!response.ok) {
                throw new Error('Failed to save volunteer');
            }

            const result = await response.json();
            console.log('Volunteer saved to database:', result);
            return result;
        } catch (error) {
            console.error('Error saving volunteer:', error);
            throw error;
        }
    }

    // Send email notification
    async sendEmailNotification(subject, body) {
        // In a real application, this would call an email API
        // For now, we'll simulate the email sending
        console.log('Email notification sent:');
        console.log('To:', this.adminEmail);
        console.log('Subject:', subject);
        console.log('Body:', body);
        
        // Simulate email sending
        return new Promise((resolve) => {
            setTimeout(() => {
                console.log('Email notification completed');
                resolve({ success: true });
            }, 1000);
        });
    }

    // Send WhatsApp notification
    async sendWhatsAppNotification(message) {
        // Create WhatsApp link with pre-filled message
        const whatsappLink = `https://wa.me/${this.adminWhatsApp}?text=${encodeURIComponent(message)}`;
        
        // Open WhatsApp in new tab (user will need to send manually)
        window.open(whatsappLink, '_blank');
        
        console.log('WhatsApp notification link generated:', whatsappLink);
        return { success: true, link: whatsappLink };
    }

    // Format donation email
    formatDonationEmail(donationData) {
        return `
NOUVEAU DON REÇU - ONG Sainte Andrée

Montant: ${donationData.amount.toLocaleString()} FCFA
Type: ${donationData.donationType}
Date: ${new Date().toLocaleDateString('fr-FR')}

Informations du donateur:
- Nom: ${donationData.anonymous ? 'Anonyme' : donationData.donorName}
- Email: ${donationData.anonymous ? 'Anonyme' : donationData.donorEmail}
- Téléphone: ${donationData.donorPhone}
- Adresse: ${donationData.donorAddress}

Options:
- Newsletter: ${donationData.newsletter ? 'Oui' : 'Non'}
- Anonyme: ${donationData.anonymous ? 'Oui' : 'Non'}

Message: ${donationData.donorMessage || 'Aucun message'}

Statut: En attente de traitement

---
Ceci est un message automatique du système de notification de l'ONG Sainte Andrée.
        `;
    }

    // Format donation WhatsApp message
    formatDonationWhatsApp(donationData) {
        return `Nouveau don reçu! 🎉

💰 Montant: ${donationData.amount.toLocaleString()} FCFA
👤 Donateur: ${donationData.anonymous ? 'Anonyme' : donationData.donorName}
📧 Email: ${donationData.anonymous ? 'Anonyme' : donationData.donorEmail}
📱 Téléphone: ${donationData.donorPhone}

Type: ${donationData.donationType}
Date: ${new Date().toLocaleDateString('fr-FR')}

✅ Notification envoyée automatiquement`;
    }

    // Format volunteer email
    formatVolunteerEmail(volunteerData) {
        return `
NOUVELLE CANDIDATURE BÉNÉVOLE - ONG Sainte Andrée

Informations du candidat:
- Nom: ${volunteerData.name}
- Email: ${volunteerData.email}
- Téléphone: ${volunteerData.phone}
- Âge: ${volunteerData.age} ans
- Adresse: ${volunteerData.address}
- Profession: ${volunteerData.profession}

Disponibilité:
- Type: ${volunteerData.availability}
- Durée: ${volunteerData.duration}

Mission souhaitée: ${volunteerData.missionType}
Expérience: ${volunteerData.experience}

Compétences:
${volunteerData.skills || 'Aucune compétence particulière mentionnée'}

Motivation:
${volunteerData.motivation}

Options:
- Newsletter: ${volunteerData.newsletter ? 'Oui' : 'Non'}

Statut: En attente de traitement

---
Ceci est un message automatique du système de notification de l'ONG Sainte Andrée.
        `;
    }

    // Format volunteer WhatsApp message
    formatVolunteerWhatsApp(volunteerData) {
        return `Nouvelle candidature bénévole! 👥

👤 Nom: ${volunteerData.name}
📧 Email: ${volunteerData.email}
📱 Téléphone: ${volunteerData.phone}
🎂 Âge: ${volunteerData.age} ans

💼 Profession: ${volunteerData.profession}
⏰ Disponibilité: ${volunteerData.availability}
📅 Durée: ${volunteerData.duration}
🎯 Mission: ${volunteerData.missionType}

✅ Candidature en attente de traitement`;
    }

    // Send confirmation to donor
    async sendDonorConfirmation(donationData) {
        const subject = 'Confirmation de votre don - ONG Sainte Andrée';
        const body = `
Cher(e) ${donationData.donorName},

Nous vous remercions chaleureusement pour votre généreux don de ${donationData.amount.toLocaleString()} FCFA à l'ONG Sainte Andrée.

Votre contribution nous permettra de continuer nos missions humanitaires et d'aider les personnes dans le besoin.

Détails de votre don:
- Montant: ${donationData.amount.toLocaleString()} FCFA
- Type: ${donationData.donationType}
- Date: ${new Date().toLocaleDateString('fr-FR')}

Un reçu fiscal vous sera envoyé dans les prochains jours.

Avec toute notre gratitude,
L'équipe de l'ONG Sainte Andrée

Contact: +225 07 58 00 18 24
Email: mfesdona025@gmail.com
        `;

        // Simulate sending email to donor
        console.log('Donor confirmation email would be sent to:', donationData.donorEmail);
        console.log('Subject:', subject);
        console.log('Body:', body);
    }

    // Send confirmation to volunteer
    async sendVolunteerConfirmation(volunteerData) {
        const subject = 'Confirmation de candidature bénévole - ONG Sainte Andrée';
        const body = `
Cher(e) ${volunteerData.name},

Nous avons bien reçu votre candidature pour devenir bénévole à l'ONG Sainte Andrée.

Nous vous remercions pour votre intérêt et votre motivation à rejoindre notre équipe.

Votre candidature sera étudiée et nous vous contacterons dans un délai de 7 jours ouvrables pour un entretien de motivation.

Type de mission souhaitée: ${volunteerData.missionType}
Disponibilité: ${volunteerData.availability}
Durée d'engagement: ${volunteerData.duration}

Nous avons hâte de collaborer avec vous pour faire la différence !

Cordialement,
L'équipe de l'ONG Sainte Andrée

Contact: +225 07 58 00 18 24
Email: mfesdona025@gmail.com
        `;

        // Simulate sending email to volunteer
        console.log('Volunteer confirmation email would be sent to:', volunteerData.email);
        console.log('Subject:', subject);
        console.log('Body:', body);
    }
}

// Create notification service instance
const notificationService = new NotificationService();

// Export for use in other files
window.notificationService = notificationService;