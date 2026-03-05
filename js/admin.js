// Administration JavaScript

// Configuration
const CONFIG = {
    adminCredentials: {
        username: 'admin',
        password: 'admin2024'
    },
    apiBaseUrl: '', // URL relative pour l'API RESTful
    tables: {
        donations: 'donations',
        volunteers: 'volunteers',
        contacts: 'contacts'
    }
};

// État global
let currentUser = null;
let currentSection = 'dashboard';
let dataCache = {
    donations: [],
    volunteers: [],
    contacts: []
};

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    const path = window.location.pathname;
    
    if (path.includes('/admin/login.html')) {
        initializeLoginPage();
    } else if (path.includes('/admin/dashboard.html')) {
        if (checkAuthentication()) {
            initializeDashboard();
        } else {
            window.location.href = '/admin/login.html';
        }
    }
}

// Authentification
function initializeLoginPage() {
    const loginForm = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const passwordInput = document.getElementById('password');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    }
}

function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorElement = document.getElementById('loginError');
    
    if (username === CONFIG.adminCredentials.username && password === CONFIG.adminCredentials.password) {
        // Stocker la session
        localStorage.setItem('adminSession', JSON.stringify({
            username: username,
            loginTime: new Date().getTime()
        }));
        
        // Rediriger vers le tableau de bord
        window.location.href = '/admin/dashboard.html';
    } else {
        errorElement.textContent = 'Identifiants incorrects. Veuillez réessayer.';
        errorElement.style.display = 'block';
    }
}

function checkAuthentication() {
    const session = localStorage.getItem('adminSession');
    if (!session) return false;
    
    try {
        const sessionData = JSON.parse(session);
        const currentTime = new Date().getTime();
        const sessionTime = sessionData.loginTime;
        
        // Session expire après 24 heures (86400000 ms)
        if (currentTime - sessionTime > 86400000) {
            localStorage.removeItem('adminSession');
            return false;
        }
        
        currentUser = sessionData;
        return true;
    } catch (error) {
        return false;
    }
}

// Tableau de bord
function initializeDashboard() {
    setupNavigation();
    setupEventListeners();
    loadDashboardData();
    
    // Charger la section par défaut
    showSection('dashboard');
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    const sidebar = document.getElementById('sidebar');
    const toggleSidebar = document.getElementById('toggleSidebar');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(event) {
            event.preventDefault();
            const section = this.dataset.section;
            showSection(section);
        });
    });
    
    if (toggleSidebar) {
        toggleSidebar.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
    
    // Déconnexion
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(event) {
            event.preventDefault();
            handleLogout();
        });
    }
}

function showSection(sectionName) {
    // Masquer toutes les sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Afficher la section sélectionnée
    const targetSection = document.getElementById(sectionName);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Mettre à jour la navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNavItem = document.querySelector(`[data-section="${sectionName}"]`)?.closest('.nav-item');
    if (activeNavItem) {
        activeNavItem.classList.add('active');
    }
    
    // Mettre à jour le titre de la page
    const pageTitle = document.getElementById('pageTitle');
    const sectionTitles = {
        dashboard: 'Tableau de bord',
        donations: 'Gestion des Donations',
        volunteers: 'Gestion des Bénévoles',
        contacts: 'Gestion des Contacts',
        settings: 'Paramètres'
    };
    
    if (pageTitle) {
        pageTitle.textContent = sectionTitles[sectionName] || 'Tableau de bord';
    }
    
    currentSection = sectionName;
    
    // Charger les données de la section
    loadSectionData(sectionName);
}

function loadSectionData(sectionName) {
    switch (sectionName) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'donations':
            loadDonationsData();
            break;
        case 'volunteers':
            loadVolunteersData();
            break;
        case 'contacts':
            loadContactsData();
            break;
    }
}

async function loadDashboardData() {
    try {
        // Charger les données depuis la base de données
        const [donations, volunteers, contacts] = await Promise.all([
            fetchTableData(CONFIG.tables.donations),
            fetchTableData(CONFIG.tables.volunteers),
            fetchTableData(CONFIG.tables.contacts)
        ]);
        
        dataCache.donations = donations.data || [];
        dataCache.volunteers = volunteers.data || [];
        dataCache.contacts = contacts.data || [];
        
        updateDashboardStats();
        updateCharts();
        updateRecentActivity();
        updateBadges();
        
    } catch (error) {
        console.error('Erreur lors du chargement des données du tableau de bord:', error);
        showNotification('Erreur lors du chargement des données', 'error');
    }
}

function updateDashboardStats() {
    const totalDonations = dataCache.donations.length;
    const totalAmount = dataCache.donations.reduce((sum, donation) => {
        return sum + (parseFloat(donation.amount) || 0);
    }, 0);
    
    const totalVolunteers = dataCache.volunteers.length;
    const pendingVolunteers = dataCache.volunteers.filter(v => v.status === 'pending').length;
    
    const totalContacts = dataCache.contacts.length;
    const unreadContacts = dataCache.contacts.filter(c => c.status === 'unread').length;
    
    // Mettre à jour l'affichage
    document.getElementById('totalDonations').textContent = totalDonations;
    document.getElementById('totalAmount').textContent = `${totalAmount.toLocaleString()} FCFA`;
    document.getElementById('totalVolunteers').textContent = totalVolunteers;
    document.getElementById('pendingVolunteers').textContent = `${pendingVolunteers} en attente`;
    document.getElementById('totalContacts').textContent = totalContacts;
    document.getElementById('unreadContacts').textContent = `${unreadContacts} non lus`;
}

function updateBadges() {
    const pendingVolunteers = dataCache.volunteers.filter(v => v.status === 'pending').length;
    const unreadContacts = dataCache.contacts.filter(c => c.status === 'unread').length;
    
    const volunteersBadge = document.getElementById('volunteersBadge');
    const contactsBadge = document.getElementById('contactsBadge');
    
    if (volunteersBadge) {
        volunteersBadge.textContent = pendingVolunteers;
        volunteersBadge.style.display = pendingVolunteers > 0 ? 'block' : 'none';
    }
    
    if (contactsBadge) {
        contactsBadge.textContent = unreadContacts;
        contactsBadge.style.display = unreadContacts > 0 ? 'block' : 'none';
    }
}

// API RESTful
async function fetchTableData(tableName, page = 1, limit = 100) {
    const response = await fetch(`tables/${tableName}?page=${page}&limit=${limit}`);
    if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
    }
    return await response.json();
}

async function updateRecord(tableName, recordId, data) {
    const response = await fetch(`tables/${tableName}/${recordId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    return await response.json();
}

async function deleteRecord(tableName, recordId) {
    const response = await fetch(`tables/${tableName}/${recordId}`, {
        method: 'DELETE'
    });
    
    if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    return true;
}

// Fonctions utilitaires
function showNotification(message, type = 'info') {
    // Supprimer les notifications existantes
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    // Créer une nouvelle notification
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Afficher avec animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Masquer après 3 secondes
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 3000);
}

function handleLogout() {
    localStorage.removeItem('adminSession');
    window.location.href = '/admin/login.html';
}

function setupEventListeners() {
    // Ajouter les écouteurs d'événements pour les boutons d'export, etc.
    const exportDonationsBtn = document.getElementById('exportDonations');
    const exportVolunteersBtn = document.getElementById('exportVolunteers');
    const exportContactsBtn = document.getElementById('exportContacts');
    
    if (exportDonationsBtn) {
        exportDonationsBtn.addEventListener('click', () => exportToCSV('donations'));
    }
    
    if (exportVolunteersBtn) {
        exportVolunteersBtn.addEventListener('click', () => exportToCSV('volunteers'));
    }
    
    if (exportContactsBtn) {
        exportContactsBtn.addEventListener('click', () => exportToCSV('contacts'));
    }
}

function exportToCSV(dataType) {
    const data = dataCache[dataType];
    if (!data || data.length === 0) {
        showNotification('Aucune donnée à exporter', 'warning');
        return;
    }
    
    // Convertir les données en CSV
    const headers = Object.keys(data[0]).filter(key => !key.startsWith('gs_')).join(',');
    const csvContent = [headers, ...data.map(row => 
        Object.keys(row)
            .filter(key => !key.startsWith('gs_'))
            .map(key => `"${row[key]}"`)
            .join(',')
    )].join('\n');
    
    // Télécharger le fichier
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dataType}_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Export CSV réussi', 'success');
}

// Initialiser les fonctions manquantes
function updateCharts() {
    // À implémenter : graphiques avec Chart.js
    console.log('Mise à jour des graphiques...');
}

function updateRecentActivity() {
    // À implémenter : activité récente
    console.log('Mise à jour de l\'activité récente...');
}

function getStatusLabel(status) {
    const labels = {
        pending: 'En attente',
        approved: 'Approuvé',
        rejected: 'Rejeté',
        unread: 'Non lu',
        read: 'Lu',
        replied: 'Répondu'
    };
    return labels[status] || status;
}

function createModal(title, content) {
    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="close-modal" onclick="this.closest('.modal').remove()">&times;</button>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Fermer</button>
            </div>
        </div>
    `;
    return modal;
}

async function loadDonationsData() {
    try {
        const response = await fetchTableData(CONFIG.tables.donations);
        const donations = response.data || [];
        dataCache.donations = donations;
        
        // Afficher les données dans le tableau
        displayDonationsTable(donations);
        
        // Mettre à jour le badge
        updateBadges();
        
    } catch (error) {
        console.error('Erreur lors du chargement des donations:', error);
        showNotification('Erreur lors du chargement des donations', 'error');
    }
}

function displayDonationsTable(donations) {
    const tableBody = document.querySelector('#donationsTable tbody');
    if (!tableBody) return;
    
    // Vider le tableau
    tableBody.innerHTML = '';
    
    // Ajouter les lignes
    donations.forEach(donation => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(donation.created_at).toLocaleDateString('fr-FR')}</td>
            <td>${donation.name || 'Anonyme'}</td>
            <td>${donation.email || '-'}</td>
            <td>${parseFloat(donation.amount || 0).toLocaleString()} FCFA</td>
            <td>${donation.donation_type || 'Unique'}</td>
            <td><span class="status ${donation.status || 'approved'}">${getStatusLabel(donation.status || 'approved')}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-info btn-sm" onclick="viewDonation('${donation.id}')" title="Voir">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-success btn-sm" onclick="approveDonation('${donation.id}')" title="Approuver">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteDonation('${donation.id}')" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Ajouter les écouteurs de recherche et filtrage
    setupDonationsFilters();
}

function setupDonationsFilters() {
    const searchInput = document.getElementById('donationSearch');
    const typeSelect = document.getElementById('donationType');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterDonations);
    }
    
    if (typeSelect) {
        typeSelect.addEventListener('change', filterDonations);
    }
}

function filterDonations() {
    const searchTerm = document.getElementById('donationSearch')?.value.toLowerCase() || '';
    const typeFilter = document.getElementById('donationType')?.value || '';
    
    const filtered = dataCache.donations.filter(donation => {
        const matchesSearch = !searchTerm || 
            (donation.name?.toLowerCase().includes(searchTerm)) ||
            (donation.email?.toLowerCase().includes(searchTerm));
        
        const matchesType = !typeFilter || (donation.donation_type === typeFilter);
        
        return matchesSearch && matchesType;
    });
    
    displayDonationsTable(filtered);
}

async function approveDonation(donationId) {
    try {
        await updateRecord(CONFIG.tables.donations, donationId, { status: 'approved' });
        showNotification('Don approuvé avec succès', 'success');
        loadDonationsData();
    } catch (error) {
        console.error('Erreur lors de l\'approbation:', error);
        showNotification('Erreur lors de l\'approbation du don', 'error');
    }
}

async function deleteDonation(donationId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette donation ?')) {
        return;
    }
    
    try {
        await deleteRecord(CONFIG.tables.donations, donationId);
        showNotification('Don supprimé avec succès', 'success');
        loadDonationsData();
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showNotification('Erreur lors de la suppression du don', 'error');
    }
}

function viewDonation(donationId) {
    const donation = dataCache.donations.find(d => d.id === donationId);
    if (!donation) return;
    
    // Créer et afficher une modal avec les détails
    const modal = createModal('Détails de la donation', `
        <div class="donation-details">
            <p><strong>Nom:</strong> ${donation.name || 'Anonyme'}</p>
            <p><strong>Email:</strong> ${donation.email || 'Non fourni'}</p>
            <p><strong>Téléphone:</strong> ${donation.phone || 'Non fourni'}</p>
            <p><strong>Montant:</strong> ${parseFloat(donation.amount || 0).toLocaleString()} FCFA</p>
            <p><strong>Type:</strong> ${donation.donation_type || 'Unique'}</p>
            <p><strong>Adresse:</strong> ${donation.address || 'Non fournie'}</p>
            <p><strong>Message:</strong> ${donation.message || 'Aucun message'}</p>
            <p><strong>Don anonyme:</strong> ${donation.anonymous ? 'Oui' : 'Non'}</p>
            <p><strong>Newsletter:</strong> ${donation.newsletter ? 'Oui' : 'Non'}</p>
            <p><strong>Date:</strong> ${new Date(donation.created_at).toLocaleDateString('fr-FR')}</p>
        </div>
    `);
    
    document.body.appendChild(modal);
    modal.classList.add('active');
}

async function loadVolunteersData() {
    try {
        const response = await fetchTableData(CONFIG.tables.volunteers);
        const volunteers = response.data || [];
        dataCache.volunteers = volunteers;
        
        // Afficher les données dans le tableau
        displayVolunteersTable(volunteers);
        
        // Mettre à jour le badge
        updateBadges();
        
    } catch (error) {
        console.error('Erreur lors du chargement des bénévoles:', error);
        showNotification('Erreur lors du chargement des bénévoles', 'error');
    }
}

function displayVolunteersTable(volunteers) {
    const tableBody = document.querySelector('#volunteersTable tbody');
    if (!tableBody) return;
    
    // Vider le tableau
    tableBody.innerHTML = '';
    
    // Ajouter les lignes
    volunteers.forEach(volunteer => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(volunteer.created_at).toLocaleDateString('fr-FR')}</td>
            <td>${volunteer.name || 'N/A'}</td>
            <td>${volunteer.email || 'N/A'}</td>
            <td>${volunteer.phone || 'N/A'}</td>
            <td>${volunteer.age || 'N/A'}</td>
            <td>${volunteer.availability || 'N/A'}</td>
            <td><span class="status ${volunteer.status || 'pending'}">${getStatusLabel(volunteer.status || 'pending')}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-info btn-sm" onclick="viewVolunteer('${volunteer.id}')" title="Voir">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-success btn-sm" onclick="approveVolunteer('${volunteer.id}')" title="Approuver">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="rejectVolunteer('${volunteer.id}')" title="Rejeter">
                        <i class="fas fa-times"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteVolunteer('${volunteer.id}')" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Ajouter les écouteurs de recherche et filtrage
    setupVolunteersFilters();
}

function setupVolunteersFilters() {
    const searchInput = document.getElementById('volunteerSearch');
    const statusSelect = document.getElementById('volunteerStatus');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterVolunteers);
    }
    
    if (statusSelect) {
        statusSelect.addEventListener('change', filterVolunteers);
    }
}

function filterVolunteers() {
    const searchTerm = document.getElementById('volunteerSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('volunteerStatus')?.value || '';
    
    const filtered = dataCache.volunteers.filter(volunteer => {
        const matchesSearch = !searchTerm || 
            (volunteer.name?.toLowerCase().includes(searchTerm)) ||
            (volunteer.email?.toLowerCase().includes(searchTerm)) ||
            (volunteer.profession?.toLowerCase().includes(searchTerm));
        
        const matchesStatus = !statusFilter || (volunteer.status === statusFilter);
        
        return matchesSearch && matchesStatus;
    });
    
    displayVolunteersTable(filtered);
}

async function approveVolunteer(volunteerId) {
    try {
        await updateRecord(CONFIG.tables.volunteers, volunteerId, { status: 'approved' });
        showNotification('Bénévole approuvé avec succès', 'success');
        
        // Envoyer un email de notification (simulation)
        const volunteer = dataCache.volunteers.find(v => v.id === volunteerId);
        if (volunteer && volunteer.email) {
            console.log(`Email de confirmation envoyé à ${volunteer.email}`);
        }
        
        loadVolunteersData();
    } catch (error) {
        console.error('Erreur lors de l\'approbation:', error);
        showNotification('Erreur lors de l\'approbation du bénévole', 'error');
    }
}

async function rejectVolunteer(volunteerId) {
    if (!confirm('Êtes-vous sûr de vouloir rejeter ce bénévole ?')) {
        return;
    }
    
    try {
        await updateRecord(CONFIG.tables.volunteers, volunteerId, { status: 'rejected' });
        showNotification('Bénévole rejeté avec succès', 'success');
        loadVolunteersData();
    } catch (error) {
        console.error('Erreur lors du rejet:', error);
        showNotification('Erreur lors du rejet du bénévole', 'error');
    }
}

async function deleteVolunteer(volunteerId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce bénévole ?')) {
        return;
    }
    
    try {
        await deleteRecord(CONFIG.tables.volunteers, volunteerId);
        showNotification('Bénévole supprimé avec succès', 'success');
        loadVolunteersData();
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showNotification('Erreur lors de la suppression du bénévole', 'error');
    }
}

function viewVolunteer(volunteerId) {
    const volunteer = dataCache.volunteers.find(v => v.id === volunteerId);
    if (!volunteer) return;
    
    // Créer et afficher une modal avec les détails
    const modal = createModal('Détails du bénévole', `
        <div class="volunteer-details">
            <p><strong>Nom:</strong> ${volunteer.name || 'N/A'}</p>
            <p><strong>Email:</strong> ${volunteer.email || 'N/A'}</p>
            <p><strong>Téléphone:</strong> ${volunteer.phone || 'N/A'}</p>
            <p><strong>Âge:</strong> ${volunteer.age || 'N/A'}</p>
            <p><strong>Profession:</strong> ${volunteer.profession || 'N/A'}</p>
            <p><strong>Disponibilité:</strong> ${volunteer.availability || 'N/A'}</p>
            <p><strong>Durée:</strong> ${volunteer.duration || 'N/A'}</p>
            <p><strong>Types de missions:</strong> ${volunteer.mission_types || 'N/A'}</p>
            <p><strong>Expérience:</strong> ${volunteer.experience || 'Aucune expérience'}</p>
            <p><strong>Compétences:</strong> ${volunteer.skills || 'Aucune compétence spécifique'}</p>
            <p><strong>Message:</strong> ${volunteer.message || 'Aucun message'}</p>
            <p><strong>Statut:</strong> ${getStatusLabel(volunteer.status || 'pending')}</p>
            <p><strong>Date d'inscription:</strong> ${new Date(volunteer.created_at).toLocaleDateString('fr-FR')}</p>
        </div>
    `);
    
    document.body.appendChild(modal);
    modal.classList.add('active');
}

async function loadContactsData() {
    try {
        const response = await fetchTableData(CONFIG.tables.contacts);
        const contacts = response.data || [];
        dataCache.contacts = contacts;
        
        // Afficher les données dans le tableau
        displayContactsTable(contacts);
        
        // Mettre à jour le badge
        updateBadges();
        
    } catch (error) {
        console.error('Erreur lors du chargement des contacts:', error);
        showNotification('Erreur lors du chargement des contacts', 'error');
    }
}

function displayContactsTable(contacts) {
    const tableBody = document.querySelector('#contactsTable tbody');
    if (!tableBody) return;
    
    // Vider le tableau
    tableBody.innerHTML = '';
    
    // Ajouter les lignes
    contacts.forEach(contact => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(contact.created_at).toLocaleDateString('fr-FR')}</td>
            <td>${contact.name || 'N/A'}</td>
            <td>${contact.email || 'N/A'}</td>
            <td>${contact.subject || 'Sans objet'}</td>
            <td><div class="message-preview">${(contact.message || '').substring(0, 100)}${(contact.message || '').length > 100 ? '...' : ''}</div></td>
            <td><span class="status ${contact.status || 'unread'}">${getStatusLabel(contact.status || 'unread')}</span></td>
            <td>
                <div class="table-actions">
                    <button class="btn btn-info btn-sm" onclick="viewContact('${contact.id}')" title="Voir">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-success btn-sm" onclick="markAsRead('${contact.id}')" title="Marquer comme lu">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn btn-primary btn-sm" onclick="replyToContact('${contact.id}')" title="Répondre">
                        <i class="fas fa-reply"></i>
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="deleteContact('${contact.id}')" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
    
    // Ajouter les écouteurs de recherche et filtrage
    setupContactsFilters();
}

function setupContactsFilters() {
    const searchInput = document.getElementById('contactSearch');
    const statusSelect = document.getElementById('contactStatus');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterContacts);
    }
    
    if (statusSelect) {
        statusSelect.addEventListener('change', filterContacts);
    }
}

function filterContacts() {
    const searchTerm = document.getElementById('contactSearch')?.value.toLowerCase() || '';
    const statusFilter = document.getElementById('contactStatus')?.value || '';
    
    const filtered = dataCache.contacts.filter(contact => {
        const matchesSearch = !searchTerm || 
            (contact.name?.toLowerCase().includes(searchTerm)) ||
            (contact.email?.toLowerCase().includes(searchTerm)) ||
            (contact.subject?.toLowerCase().includes(searchTerm)) ||
            (contact.message?.toLowerCase().includes(searchTerm));
        
        const matchesStatus = !statusFilter || (contact.status === statusFilter);
        
        return matchesSearch && matchesStatus;
    });
    
    displayContactsTable(filtered);
}

async function markAsRead(contactId) {
    try {
        await updateRecord(CONFIG.tables.contacts, contactId, { status: 'read' });
        showNotification('Message marqué comme lu', 'success');
        loadContactsData();
    } catch (error) {
        console.error('Erreur lors du marquage:', error);
        showNotification('Erreur lors du marquage du message', 'error');
    }
}

async function replyToContact(contactId) {
    const contact = dataCache.contacts.find(c => c.id === contactId);
    if (!contact) return;
    
    // Créer une modal pour la réponse
    const modal = createModal(`Répondre à ${contact.name}`, `
        <form id="replyForm">
            <div class="form-group">
                <label for="replySubject">Objet</label>
                <input type="text" id="replySubject" value="Re: ${contact.subject}" required>
            </div>
            <div class="form-group">
                <label for="replyMessage">Message</label>
                <textarea id="replyMessage" rows="6" required placeholder="Votre réponse..."></textarea>
            </div>
            <div class="form-group">
                <label>
                    <input type="checkbox" id="copyToSender" checked>
                    M'envoyer une copie de ce message
                </label>
            </div>
        </form>
    `);
    
    // Ajouter les boutons personnalisés
    const footer = modal.querySelector('.modal-footer');
    footer.innerHTML = `
        <button class="btn btn-secondary" onclick="this.closest('.modal').remove()">Annuler</button>
        <button class="btn btn-primary" onclick="sendReply('${contactId}')">Envoyer</button>
    `;
    
    document.body.appendChild(modal);
    modal.classList.add('active');
}

async function sendReply(contactId) {
    const contact = dataCache.contacts.find(c => c.id === contactId);
    if (!contact) return;
    
    const subject = document.getElementById('replySubject').value;
    const message = document.getElementById('replyMessage').value;
    const copyToSender = document.getElementById('copyToSender').checked;
    
    if (!subject || !message) {
        alert('Veuillez remplir tous les champs');
        return;
    }
    
    try {
        // Simulation de l'envoi d'email
        console.log(`Email envoyé à ${contact.email}`);
        console.log(`Objet: ${subject}`);
        console.log(`Message: ${message}`);
        
        // Marquer le message comme répondu
        await updateRecord(CONFIG.tables.contacts, contactId, { status: 'replied' });
        
        // Fermer la modal
        document.querySelector('.modal.active').remove();
        
        showNotification('Réponse envoyée avec succès', 'success');
        loadContactsData();
        
    } catch (error) {
        console.error('Erreur lors de l\'envoi de la réponse:', error);
        showNotification('Erreur lors de l\'envoi de la réponse', 'error');
    }
}

async function deleteContact(contactId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce message ?')) {
        return;
    }
    
    try {
        await deleteRecord(CONFIG.tables.contacts, contactId);
        showNotification('Message supprimé avec succès', 'success');
        loadContactsData();
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        showNotification('Erreur lors de la suppression du message', 'error');
    }
}

function viewContact(contactId) {
    const contact = dataCache.contacts.find(c => c.id === contactId);
    if (!contact) return;
    
    // Marquer automatiquement comme lu
    if (contact.status === 'unread') {
        markAsRead(contactId);
    }
    
    // Créer et afficher une modal avec les détails
    const modal = createModal('Détails du message', `
        <div class="contact-details">
            <p><strong>Nom:</strong> ${contact.name || 'N/A'}</p>
            <p><strong>Email:</strong> ${contact.email || 'N/A'}</p>
            <p><strong>Téléphone:</strong> ${contact.phone || 'N/A'}</p>
            <p><strong>Objet:</strong> ${contact.subject || 'Sans objet'}</p>
            <p><strong>Message:</strong></p>
            <div class="message-content">${contact.message || 'Aucun message'}</div>
            <p><strong>Statut:</strong> ${getStatusLabel(contact.status || 'unread')}</p>
            <p><strong>Date:</strong> ${new Date(contact.created_at).toLocaleDateString('fr-FR')}</p>
        </div>
    `);
    
    document.body.appendChild(modal);
    modal.classList.add('active');
}