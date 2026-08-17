// auth.js
// Handles registration, login, logout and route protection using localStorage.
// NOTE: This is a front-end only demo auth system (no backend/server).
// Passwords are stored in localStorage in plain text purely for demo purposes.

const USERS_KEY = "elearn_users";
const SESSION_KEY = "elearn_currentUser";


// ---------- Helpers ----------

function getUsers(){
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

function saveUsers(users){
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser(){
    return JSON.parse(localStorage.getItem(SESSION_KEY));
}

function setCurrentUser(user){
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearCurrentUser(){
    localStorage.removeItem(SESSION_KEY);
}

function showError(el, message){
    if(!el) return;
    el.textContent = message;
    el.classList.add("show");
}

function hideError(el){
    if(!el) return;
    el.classList.remove("show");
}


// ---------- Registration ----------

function handleRegister(event){

    event.preventDefault();

    const nameInput = document.getElementById("regName");
    const emailInput = document.getElementById("regEmail");
    const passwordInput = document.getElementById("regPassword");
    const confirmInput = document.getElementById("regConfirm");
    const errorBox = document.getElementById("regError");

    hideError(errorBox);

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    if(!name || !email || !password || !confirm){
        showError(errorBox, "Please fill in all fields.");
        return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailPattern.test(email)){
        showError(errorBox, "Please enter a valid email address.");
        return;
    }

    if(password.length < 6){
        showError(errorBox, "Password must be at least 6 characters.");
        return;
    }

    if(password !== confirm){
        showError(errorBox, "Passwords do not match.");
        return;
    }

    const users = getUsers();

    const alreadyExists = users.some(u => u.email === email);
    if(alreadyExists){
        showError(errorBox, "An account with this email already exists.");
        return;
    }

    users.push({ name, email, password });
    saveUsers(users);

    // Redirect to login with a success flag
    window.location.href = "Login.html?registered=1";
}


// ---------- Login ----------

function handleLogin(event){

    event.preventDefault();

    const emailInput = document.getElementById("loginEmail");
    const passwordInput = document.getElementById("loginPassword");
    const errorBox = document.getElementById("loginError");

    hideError(errorBox);

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if(!email || !password){
        showError(errorBox, "Please enter both email and password.");
        return;
    }

    const users = getUsers();
    const matchedUser = users.find(u => u.email === email && u.password === password);

    if(!matchedUser){
        showError(errorBox, "Invalid email or password.");
        return;
    }

    setCurrentUser({ name: matchedUser.name, email: matchedUser.email });

    window.location.href = "Dashboard.html";
}


// ---------- Logout ----------

function handleLogout(){
    clearCurrentUser();
    window.location.href = "Login.html";
}


// ---------- Route protection (call on protected pages) ----------

function requireAuth(){
    const user = getCurrentUser();
    if(!user){
        window.location.href = "Login.html";
        return null;
    }
    return user;
}


// ---------- Show "registered successfully" banner on Login page ----------

function showRegisteredBanner(){
    const params = new URLSearchParams(window.location.search);
    if(params.get("registered") === "1"){
        const successBox = document.getElementById("loginSuccess");
        if(successBox){
            successBox.textContent = "Account created successfully! Please log in.";
            successBox.classList.add("show");
        }
    }
}


// ---------- Inject logged-in user name + logout link into nav (protected pages) ----------

function renderUserNav(){
    const user = getCurrentUser();
    const nav = document.getElementById("mainNav");

    if(!nav || !user) return;

    const badge = document.createElement("span");
    badge.className = "user-badge";
    badge.textContent = "👤 " + user.name;
    badge.style.padding = "6px 10px";

    const logoutLink = document.createElement("a");
    logoutLink.href = "#";
    logoutLink.textContent = "Logout";
    logoutLink.className = "logout-link";
    logoutLink.addEventListener("click", function(e){
        e.preventDefault();
        handleLogout();
    });

    nav.appendChild(badge);
    nav.appendChild(logoutLink);
}
