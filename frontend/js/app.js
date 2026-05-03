// API Configuration
const API_URL = 'http://localhost:5000/api';

// Global state
let token = localStorage.getItem('token');
let currentUser = null;
let currentView = 'dashboard';

// Dashboard data cache
let dashboardStats = null;
let clients = [];
let properties = [];
let pipelines = [];
let payments = [];

// ========== Helper Functions ==========

function showLoading() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="loading-container">
            <div class="loader"></div>
            <p>Loading NASEW CRM System...</p>
        </div>
    `;
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    return errorDiv;
}

async function apiCall(endpoint, options = {}) {
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'x-auth-token': token
        }
    };
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...defaultOptions,
        ...options,
        headers: { ...defaultOptions.headers, ...options.headers }
    });
    
    if (response.status === 401) {
        logout();
        throw new Error('Session expired. Please login again.');
    }
    
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Request failed');
    }
    
    return data;
}

// ========== Authentication ==========

async function login(username, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Login failed');
        }
        
        token = data.token;
        currentUser = data.user;
        localStorage.setItem('token', token);
        
        await loadDashboardData();
        renderDashboard();
        return true;
    } catch (err) {
        showLoginError(err.message);
        return false;
    }
}

function logout() {
    token = null;
    currentUser = null;
    localStorage.removeItem('token');
    renderLogin();
}

function showLoginError(message) {
    const errorDiv = document.getElementById('loginError');
    if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
    }
}

// ========== Data Loading ==========

async function loadDashboardData() {
    try {
        dashboardStats = await apiCall('/dashboard/stats');
        clients = await apiCall('/clients');
        properties = await apiCall('/properties');
        pipelines = await apiCall('/pipelines');
        payments = await apiCall('/payments');
    } catch (err) {
        console.error('Error loading data:', err);
    }
}

// ========== Render Functions ==========

function renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <h1>🏢 NASEW CRM</h1>
                    <p>Customer Relationship Management System</p>
                </div>
                <form id="loginForm">
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" id="username" placeholder="Enter your username" required>
                    </div>
                    <div class="form-group">
                        <label>Password</label>
                        <input type="password" id="password" placeholder="Enter your password" required>
                    </div>
                    <div id="loginError" class="error-message" style="display:none"></div>
                    <button type="submit" class="btn">Sign In</button>
                </form>
                <div class="credentials-hint">
                    <p>Demo Credentials:</p>
                    <p>Admin: admin / Admin@123</p>
                    <p>Manager: manager / Manager@123</p>
                    <p>Sales Agent: agent1 / Agent@123</p>
                    <p>Operations: ops_officer / Ops@123</p>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        await login(username, password);
    });
}

function renderDashboard() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <div class="dashboard">
            <nav class="navbar">
                <div class="navbar-content">
                    <div class="logo">
                        <h2>NASEW Real Estate</h2>
                        <span>CRM System</span>
                    </div>
                    <div class="nav-menu">
                        <button class="nav-item ${currentView === 'dashboard' ? 'active' : ''}" onclick="navigateTo('dashboard')">
                            <i class="fas fa-chart-line"></i> Dashboard
                        </button>
                        <button class="nav-item ${currentView === 'clients' ? 'active' : ''}" onclick="navigateTo('clients')">
                            <i class="fas fa-users"></i> Clients (${clients.length})
                        </button>
                        <button class="nav-item ${currentView === 'properties' ? 'active' : ''}" onclick="navigateTo('properties')">
                            <i class="fas fa-building"></i> Properties (${properties.length})
                        </button>
                        <button class="nav-item ${currentView === 'pipelines' ? 'active' : ''}" onclick="navigateTo('pipelines')">
                            <i class="fas fa-chart-simple"></i> Pipeline
                        </button>
                        <button class="nav-item ${currentView === 'payments' ? 'active' : ''}" onclick="navigateTo('payments')">
                            <i class="fas fa-credit-card"></i> Payments
                        </button>
                    </div>
                    <div class="user-info">
                        <span class="user-name"><i class="fas fa-user-circle"></i> ${currentUser?.fullname} (${currentUser?.role})</span>
                        <button class="logout-btn" onclick="logout()"><i class="fas fa-sign-out-alt"></i></button>
                    </div>
                </div>
            </nav>
            <div class="main-content" id="mainContent"></div>
        </div>
    `;
    
    renderCurrentView();
}

function renderCurrentView() {
    if (currentView === 'dashboard') renderDashboardView();
    else if (currentView === 'clients') renderClientsView();
    else if (currentView === 'properties') renderPropertiesView();
    else if (currentView === 'pipelines') renderPipelinesView();
    else if (currentView === 'payments') renderPaymentsView();
}

function renderDashboardView() {
    const container = document.getElementById('mainContent');
    
    const stats = dashboardStats || { totalClients: 0, availableProperties: 0, activeDeals: 0, pendingPayments: 0 };
    
    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Total Clients</h3>
                    <div class="stat-number">${stats.totalClients}</div>
                </div>
                <div class="stat-icon"><i class="fas fa-users"></i></div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Available Properties</h3>
                    <div class="stat-number">${stats.availableProperties}</div>
                </div>
                <div class="stat-icon"><i class="fas fa-building"></i></div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Active Deals</h3>
                    <div class="stat-number">${stats.activeDeals}</div>
                </div>
                <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Pending Payments</h3>
                    <div class="stat-number">${stats.pendingPayments}</div>
                </div>
                <div class="stat-icon"><i class="fas fa-credit-card"></i></div>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Recent Clients</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddClientModal()">
                    <i class="fas fa-plus"></i> Add Client
                </button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Lead Source</th></tr>
                    </thead>
                    <tbody>
                        ${clients.slice(0, 5).map(client => `
                            <tr>
                                <td>${client.firstName} ${client.lastName}</td>
                                <td>${client.email}</td>
                                <td>${client.phone}</td>
                                <td><span class="badge badge-${client.status === 'Customer' ? 'success' : 'info'}">${client.status}</span></td>
                                <td>${client.leadSource}</td>
                            </tr>
                        `).join('')}
                        ${clients.length === 0 ? '<tr><td colspan="5" style="text-align:center">No clients yet</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
        
        <div class="card">
            <div class="card-header">
                <h3>Featured Properties</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddPropertyModal()">
                    <i class="fas fa-plus"></i> Add Property
                </button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>ID</th><th>Title</th><th>Location</th><th>Price (ETB)</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        ${properties.slice(0, 5).map(prop => `
                            <tr>
                                <td>${prop.propertyId}</td>
                                <td>${prop.title}</td>
                                <td>${prop.location?.address || prop.location || 'N/A'}</td>
                                <td>${prop.price.toLocaleString()}</td>
                                <td><span class="badge badge-${prop.status === 'Available' ? 'success' : 'warning'}">${prop.status}</span></td>
                            </tr>
                        `).join('')}
                        ${properties.length === 0 ? '<tr><td colspan="5" style="text-align:center">No properties yet</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderClientsView() {
    const container = document.getElementById('mainContent');
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h3><i class="fas fa-users"></i> Client Management</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddClientModal()">
                    <i class="fas fa-plus"></i> New Client
                </button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>Name</th><th>Email</th><th>Phone</th><th>Lead Source</th><th>Status</th><th>Assigned Agent</th><th>Created</th></tr>
                    </thead>
                    <tbody>
                        ${clients.map(client => `
                            <tr>
                                <td><strong>${client.firstName} ${client.lastName}</strong></td>
                                <td>${client.email}</td>
                                <td>${client.phone}</td>
                                <td>${client.leadSource}</td>
                                <td><span class="badge badge-${client.status === 'Customer' ? 'success' : client.status === 'Lead' ? 'info' : 'warning'}">${client.status}</span></td>
                                <td>${client.assignedAgentId?.fullname || 'Unassigned'}</td>
                                <td>${new Date(client.createdAt).toLocaleDateString()}</td>
                            </tr>
                        `).join('')}
                        ${clients.length === 0 ? '<tr><td colspan="7" style="text-align:center">No clients found. Click "New Client" to add one.</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderPropertiesView() {
    const container = document.getElementById('mainContent');
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h3><i class="fas fa-building"></i> Property Management</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddPropertyModal()">
                    <i class="fas fa-plus"></i> New Property
                </button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>ID</th><th>Title</th><th>Type</th><th>Location</th><th>Size (m²)</th><th>Price (ETB)</th><th>Bed/Bath</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        ${properties.map(prop => `
                            <tr>
                                <td>${prop.propertyId}</td>
                                <td><strong>${prop.title}</strong></td>
                                <td>${prop.propertyType}</td>
                                <td>${prop.location?.address || prop.location || 'N/A'}</td>
                                <td>${prop.size || 'N/A'}</td>
                                <td>${prop.price.toLocaleString()}</td>
                                <td>${prop.bedrooms || 0}/${prop.bathrooms || 0}</td>
                                <td><span class="badge badge-${prop.status === 'Available' ? 'success' : prop.status === 'Reserved' ? 'warning' : 'danger'}">${prop.status}</span></td>
                            </tr>
                        `).join('')}
                        ${properties.length === 0 ? '<tr><td colspan="8" style="text-align:center">No properties found</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderPipelinesView() {
    const container = document.getElementById('mainContent');
    
    const stages = ['Inquiry', 'Site Visit', 'Negotiation', 'Reservation', 'Contract', 'Payment', 'Closed'];
    const stageColors = {
        'Inquiry': 'info', 'Site Visit': 'primary', 'Negotiation': 'warning',
        'Reservation': 'info', 'Contract': 'primary', 'Payment': 'warning', 'Closed': 'success'
    };
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h3><i class="fas fa-chart-simple"></i> Sales Pipeline</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddPipelineModal()">
                    <i class="fas fa-plus"></i> New Deal
                </button>
            </div>
            <div class="pipeline-container">
                ${stages.map(stage => `
                    <div class="pipeline-stage">
                        <div class="stage-header">
                            ${stage} 
                            <span class="badge badge-${stageColors[stage]}">${pipelines.filter(p => p.currentStage === stage).length}</span>
                        </div>
                        <div class="stage-cards">
                            ${pipelines.filter(p => p.currentStage === stage).map(pipeline => `
                                <div class="pipeline-card" onclick="viewPipelineDetails('${pipeline._id}')">
                                    <div><strong>${pipeline.clientId?.firstName} ${pipeline.clientId?.lastName}</strong></div>
                                    <div style="font-size:12px; color:#666;">${pipeline.propertyId?.title}</div>
                                    <div style="font-size:12px; margin-top:8px;">
                                        <span class="badge badge-info">${pipeline.probability}%</span>
                                    </div>
                                </div>
                            `).join('')}
                            ${pipelines.filter(p => p.currentStage === stage).length === 0 ? 
                                '<div style="color:#999; text-align:center; padding:20px;">No deals</div>' : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderPaymentsView() {
    const container = document.getElementById('mainContent');
    
    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h3><i class="fas fa-credit-card"></i> Payment Tracking</h3>
                <button class="btn btn-primary" style="width:auto; padding:8px 16px;" onclick="openAddPaymentModal()">
                    <i class="fas fa-plus"></i> Record Payment
                </button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr><th>Payment ID</th><th>Client</th><th>Property</th><th>Amount (ETB)</th><th>Type</th><th>Status</th><th>Payment Date</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                        ${payments.map(payment => `
                            <tr>
                                <td>${payment.paymentId || 'N/A'}</td>
                                <td>${payment.clientId?.firstName} ${payment.clientId?.lastName}</td>
                                <td>${payment.propertyId?.title}</td>
                                <td>${payment.amount.toLocaleString()}</td>
                                <td>${payment.transactionType || 'Booking'}</td>
                                <td><span class="badge badge-${payment.status === 'Paid' ? 'success' : 'warning'}">${payment.status}</span></td>
                                <td>${payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString() : 'Pending'}</td>
                                <td>
                                    ${payment.status === 'Pending' && (currentUser?.role === 'Admin' || currentUser?.role === 'Operations Officer') ? 
                                        `<button class="btn btn-primary" style="width:auto; padding:4px 8px; font-size:12px;" onclick="validatePayment('${payment._id}')">Validate</button>` : 
                                        '<span class="badge badge-success">Validated</span>'}
                                </td>
                            </tr>
                        `).join('')}
                        ${payments.length === 0 ? '<tr><td colspan="8" style="text-align:center">No payment records</td></tr>' : ''}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// ========== Modal Functions ==========

function openAddClientModal() {
    const modalHtml = `
        <div class="modal active" id="clientModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Client</h3>
                    <button class="close-modal" onclick="closeModal('clientModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="addClientForm">
                        <div class="form-row">
                            <label>First Name *</label>
                            <input type="text" id="firstName" required>
                        </div>
                        <div class="form-row">
                            <label>Last Name *</label>
                            <input type="text" id="lastName" required>
                        </div>
                        <div class="form-row">
                            <label>Email *</label>
                            <input type="email" id="email" required>
                        </div>
                        <div class="form-row">
                            <label>Phone *</label>
                            <input type="tel" id="phone" required>
                        </div>
                        <div class="form-row">
                            <label>Lead Source</label>
                            <select id="leadSource">
                                <option value="Website">Website</option>
                                <option value="Phone Call">Phone Call</option>
                                <option value="Social Media">Social Media</option>
                                <option value="Referral">Referral</option>
                                <option value="Walk-in">Walk-in</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal('clientModal')">Cancel</button>
                    <button class="btn btn-primary" onclick="submitNewClient()">Create Client</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function openAddPropertyModal() {
    const modalHtml = `
        <div class="modal active" id="propertyModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Add New Property</h3>
                    <button class="close-modal" onclick="closeModal('propertyModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="addPropertyForm">
                        <div class="form-row">
                            <label>Property ID *</label>
                            <input type="text" id="propertyId" placeholder="e.g., NAS-APT-001" required>
                        </div>
                        <div class="form-row">
                            <label>Title *</label>
                            <input type="text" id="title" required>
                        </div>
                        <div class="form-row">
                            <label>Property Type *</label>
                            <select id="propertyType" required>
                                <option value="Apartment">Apartment</option>
                                <option value="Villa">Villa</option>
                                <option value="Commercial">Commercial</option>
                                <option value="Land">Land</option>
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Location</label>
                            <input type="text" id="location" placeholder="e.g., Bole, Addis Ababa">
                        </div>
                        <div class="form-row">
                            <label>Price (ETB) *</label>
                            <input type="number" id="price" required>
                        </div>
                        <div class="form-row">
                            <label>Size (m²)</label>
                            <input type="number" id="size">
                        </div>
                        <div class="form-row">
                            <label>Bedrooms</label>
                            <input type="number" id="bedrooms">
                        </div>
                        <div class="form-row">
                            <label>Bathrooms</label>
                            <input type="number" id="bathrooms">
                        </div>
                        <div class="form-row">
                            <label>Description</label>
                            <textarea id="description" rows="3"></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal('propertyModal')">Cancel</button>
                    <button class="btn btn-primary" onclick="submitNewProperty()">Create Property</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function openAddPipelineModal() {
    const modalHtml = `
        <div class="modal active" id="pipelineModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Create New Deal</h3>
                    <button class="close-modal" onclick="closeModal('pipelineModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="addPipelineForm">
                        <div class="form-row">
                            <label>Client *</label>
                            <select id="clientId" required>
                                <option value="">Select Client</option>
                                ${clients.map(c => `<option value="${c._id}">${c.firstName} ${c.lastName}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Property *</label>
                            <select id="propertyId" required>
                                <option value="">Select Property</option>
                                ${properties.map(p => `<option value="${p._id}">${p.title} - ${p.price.toLocaleString()} ETB</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Initial Stage</label>
                            <select id="currentStage">
                                <option value="Inquiry">Inquiry</option>
                                <option value="Site Visit">Site Visit</option>
                                <option value="Negotiation">Negotiation</option>
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Estimated Value (ETB)</label>
                            <input type="number" id="estimatedValue">
                        </div>
                        <div class="form-row">
                            <label>Notes</label>
                            <textarea id="notes" rows="3"></textarea>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal('pipelineModal')">Cancel</button>
                    <button class="btn btn-primary" onclick="submitNewPipeline()">Create Deal</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function openAddPaymentModal() {
    const modalHtml = `
        <div class="modal active" id="paymentModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Record Payment</h3>
                    <button class="close-modal" onclick="closeModal('paymentModal')">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="addPaymentForm">
                        <div class="form-row">
                            <label>Payment ID *</label>
                            <input type="text" id="paymentId" placeholder="e.g., PAY-001" required>
                        </div>
                        <div class="form-row">
                            <label>Client *</label>
                            <select id="clientId" required>
                                <option value="">Select Client</option>
                                ${clients.map(c => `<option value="${c._id}">${c.firstName} ${c.lastName}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Property *</label>
                            <select id="propertyId" required>
                                <option value="">Select Property</option>
                                ${properties.map(p => `<option value="${p._id}">${p.title}</option>`).join('')}
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Transaction Type</label>
                            <select id="transactionType">
                                <option value="Reservation">Reservation</option>
                                <option value="Booking">Booking</option>
                                <option value="Installment">Installment</option>
                                <option value="Final Settlement">Final Settlement</option>
                            </select>
                        </div>
                        <div class="form-row">
                            <label>Amount (ETB) *</label>
                            <input type="number" id="amount" required>
                        </div>
                        <div class="form-row">
                            <label>Payment Method</label>
                            <select id="paymentMethod">
                                <option value="Bank Transfer">Bank Transfer</option>
                                <option value="Cash">Cash</option>
                                <option value="Cheque">Cheque</option>
                                <option value="Mobile Money">Mobile Money</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary" onclick="closeModal('paymentModal')">Cancel</button>
                    <button class="btn btn-primary" onclick="submitNewPayment()">Record Payment</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.remove();
}

// ========== Submit Functions ==========

async function submitNewClient() {
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const leadSource = document.getElementById('leadSource').value;
    
    if (!firstName || !lastName || !email || !phone) {
        alert('Please fill in all required fields');
        return;
    }
    
    try {
        await apiCall('/clients', {
            method: 'POST',
            body: JSON.stringify({ firstName, lastName, email, phone, leadSource })
        });
        closeModal('clientModal');
        await loadDashboardData();
        renderCurrentView();
        alert('Client added successfully!');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

async function submitNewProperty() {
    const propertyId = document.getElementById('propertyId').value;
    const title = document.getElementById('title').value;
    const propertyType = document.getElementById('propertyType').value;
    const location = document.getElementById('location').value;
    const price = parseFloat(document.getElementById('price').value);
    const size = parseInt(document.getElementById('size').value);
    const bedrooms = parseInt(document.getElementById('bedrooms').value);
    const bathrooms = parseInt(document.getElementById('bathrooms').value);
    const description = document.getElementById('description').value;
    
    if (!propertyId || !title || !price) {
        alert('Please fill in all required fields');
        return;
    }
    
    try {
        await apiCall('/properties', {
            method: 'POST',
            body: JSON.stringify({ propertyId, title, propertyType, location, price, size, bedrooms, bathrooms, description })
        });
        closeModal('propertyModal');
        await loadDashboardData();
        renderCurrentView();
        alert('Property added successfully!');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

async function submitNewPipeline() {
    const clientId = document.getElementById('clientId').value;
    const propertyId = document.getElementById('propertyId').value;
    const currentStage = document.getElementById('currentStage').value;
    const estimatedValue = parseFloat(document.getElementById('estimatedValue').value);
    const notes = document.getElementById('notes').value;
    
    if (!clientId || !propertyId) {
        alert('Please select both client and property');
        return;
    }
    
    try {
        await apiCall('/pipelines', {
            method: 'POST',
            body: JSON.stringify({ clientId, propertyId, currentStage, estimatedValue, notes })
        });
        closeModal('pipelineModal');
        await loadDashboardData();
        renderCurrentView();
        alert('Deal created successfully!');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

async function submitNewPayment() {
    const paymentId = document.getElementById('paymentId').value;
    const clientId = document.getElementById('clientId').value;
    const propertyId = document.getElementById('propertyId').value;
    const transactionType = document.getElementById('transactionType').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const paymentMethod = document.getElementById('paymentMethod').value;
    
    if (!paymentId || !clientId || !propertyId || !amount) {
        alert('Please fill in all required fields');
        return;
    }
    
    try {
        await apiCall('/payments', {
            method: 'POST',
            body: JSON.stringify({ paymentId, clientId, propertyId, transactionType, amount, paymentMethod })
        });
        closeModal('paymentModal');
        await loadDashboardData();
        renderCurrentView();
        alert('Payment recorded successfully!');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

async function validatePayment(paymentId) {
    if (!confirm('Validate this payment?')) return;
    
    try {
        await apiCall(`/payments/${paymentId}/validate`, { method: 'PATCH' });
        await loadDashboardData();
        renderCurrentView();
        alert('Payment validated successfully!');
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

async function viewPipelineDetails(pipelineId) {
    try {
        const pipeline = await apiCall(`/pipelines/${pipelineId}`);
        const newStage = prompt(`Current stage: ${pipeline.currentStage}\nEnter new stage (Inquiry, Site Visit, Negotiation, Reservation, Contract, Payment, Closed):`);
        
        if (newStage && newStage !== pipeline.currentStage) {
            await apiCall(`/pipelines/${pipelineId}/stage`, {
                method: 'PATCH',
                body: JSON.stringify({ stage: newStage })
            });
            await loadDashboardData();
            renderCurrentView();
            alert('Pipeline stage updated!');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    }
}

// ========== Navigation ==========

function navigateTo(view) {
    currentView = view;
    renderDashboard();
}

// ========== Initialization ==========

// Make functions global for onclick handlers
window.navigateTo = navigateTo;
window.logout = logout;
window.openAddClientModal = openAddClientModal;
window.openAddPropertyModal = openAddPropertyModal;
window.openAddPipelineModal = openAddPipelineModal;
window.openAddPaymentModal = openAddPaymentModal;
window.closeModal = closeModal;
window.submitNewClient = submitNewClient;
window.submitNewProperty = submitNewProperty;
window.submitNewPipeline = submitNewPipeline;
window.submitNewPayment = submitNewPayment;
window.validatePayment = validatePayment;
window.viewPipelineDetails = viewPipelineDetails;

// Start the app
if (token) {
    showLoading();
    apiCall('/auth/me')
        .then(user => {
            currentUser = user;
            return loadDashboardData();
        })
        .then(() => {
            renderDashboard();
        })
        .catch(() => {
            token = null;
            localStorage.removeItem('token');
            renderLogin();
        });
} else {
    renderLogin();
}