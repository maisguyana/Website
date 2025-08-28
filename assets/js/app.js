// Firebase configuration (replace with your actual config)
const firebaseConfig = {
    apiKey: "AIzaSyA41d1Gg3t5CSQ1zUp600Wu3Us0_y38dDY",
    authDomain: "maisguyana-e4eed.firebaseapp.com",
    databaseURL: "https://maisguyana-e4eed.firebaseio.com",
    projectId: "maisguyana-e4eed",
    storageBucket: "maisguyana-e4eed.firebasestorage.app",
    messagingSenderId: "205024373259",
    appId: "1:205024373259:web:4a68c0971488f90773750e"
	
};

// Initialize Firebase
const app = firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// DOM elements
const authStatus = document.getElementById('auth-status');
const signinBtn = document.getElementById('signin-btn');
const signoutBtn = document.getElementById('signout-btn');
const dataTableBody = document.getElementById('data-table-body');
const addForm = document.getElementById('add-form');
const refreshBtn = document.getElementById('refresh-btn');

// Initial data
const initialData = {
    "VA000001": { Name: "Balanger" },
    "VA000002": { Name: "Tomatoes" }
};

// Authentication state listener
auth.onAuthStateChanged(user => {
    if (user) {
        authStatus.textContent = `Authenticated as: ${user.email}`;
        authStatus.className = 'alert alert-success';
        signinBtn.disabled = true;
        signoutBtn.disabled = false;
        loadData();
    } else {
        authStatus.textContent = 'Not authenticated';
        authStatus.className = 'alert alert-info';
        signinBtn.disabled = false;
        signoutBtn.disabled = true;
        dataTableBody.innerHTML = '<tr><td colspan="3" class="text-center">Please sign in to view data</td></tr>';
    }
});

// Sign in with Google
signinBtn.addEventListener('click', () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
        .then(() => {
            // Check if data exists, if not create initial data
            database.ref('products').once('value')
                .then(snapshot => {
                    if (!snapshot.exists()) {
                        database.ref('products').set(initialData)
                            .then(() => console.log('Initial data created'))
                            .catch(error => console.error('Error creating initial data:', error));
                    }
                });
        })
        .catch(error => {
            console.error('Sign in error:', error);
            alert('Authentication failed: ' + error.message);
        });
});

// Sign out
signoutBtn.addEventListener('click', () => {
    auth.signOut()
        .catch(error => {
            console.error('Sign out error:', error);
            alert('Sign out failed: ' + error.message);
        });
});

// Load data from Firebase
function loadData() {
    database.ref('products').on('value', snapshot => {
        const products = snapshot.val();
        dataTableBody.innerHTML = '';
        
        if (products) {
            Object.entries(products).forEach(([vid, product]) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${vid}</td>
                    <td contenteditable="true" data-field="Name">${product.Name}</td>
                    <td>
                        <button class="btn btn-sm btn-warning update-btn" data-vid="${vid}">Update</button>
                        <button class="btn btn-sm btn-danger delete-btn" data-vid="${vid}">Delete</button>
                    </td>
                `;
                dataTableBody.appendChild(row);
            });
            
            // Add event listeners to new buttons
            document.querySelectorAll('.update-btn').forEach(btn => {
                btn.addEventListener('click', updateProduct);
            });
            
            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', deleteProduct);
            });
        } else {
            dataTableBody.innerHTML = '<tr><td colspan="3" class="text-center">No data available</td></tr>';
        }
    });
}

// Add new product
addForm.addEventListener('submit', e => {
    e.preventDefault();
    const vid = document.getElementById('new-vid').value.trim();
    const name = document.getElementById('new-name').value.trim();
    
    if (vid && name) {
        database.ref(`products/${vid}`).set({ Name: name })
            .then(() => {
                addForm.reset();
            })
            .catch(error => {
                console.error('Error adding product:', error);
                alert('Failed to add product: ' + error.message);
            });
    }
});

// Update product
function updateProduct(e) {
    const vid = e.target.getAttribute('data-vid');
    const row = e.target.closest('tr');
    const newName = row.querySelector('[data-field="Name"]').textContent;
    
    database.ref(`products/${vid}`).update({ Name: newName })
        .catch(error => {
            console.error('Error updating product:', error);
            alert('Failed to update product: ' + error.message);
        });
}

// Delete product
function deleteProduct(e) {
    const vid = e.target.getAttribute('data-vid');
    
    if (confirm(`Are you sure you want to delete ${vid}?`)) {
        database.ref(`products/${vid}`).remove()
            .catch(error => {
                console.error('Error deleting product:', error);
                alert('Failed to delete product: ' + error.message);
            });
    }
}

// Refresh data
refreshBtn.addEventListener('click', loadData);