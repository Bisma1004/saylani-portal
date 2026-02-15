// 1️⃣ Firebase Imports
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, addDoc, collection, query, where, serverTimestamp, onSnapshot } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// 2️⃣ Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyCRbgtfQSjZTNRxgQPbU6Ad6V_PQ9fUckI",
    authDomain: "saylani-mass-it-hub.firebaseapp.com",
    projectId: "saylani-mass-it-hub",
    storageBucket: "saylani-mass-it-hub.firebasestorage.app",
    messagingSenderId: "210307007594",
    appId: "1:210307007594:web:648ab2a51e815b7cc5b613",
    measurementId: "G-DEMWMK9T6K"
};

// 3️⃣ Firebase Initialization
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
console.log("Firebase Connected");

// 4️⃣ Status Badge Function
function getBadge(status) {
    if (status === "Pending" || status === "Submitted") return `<span class="badge bg-warning">${status}</span>`;
    if (status === "In Progress") return `<span class="badge bg-primary">${status}</span>`;
    if (status === "Resolved" || status === "Approved" || status === "Returned") return `<span class="badge bg-success">${status}</span>`;
    return `<span class="badge bg-secondary">${status}</span>`;
}

// 5️⃣ Signup Logic
const signupForm = document.getElementById('signup-form');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            alert("Signup successful!");
            window.location.href = "dashboard.html";
        } catch (error) {
            alert(error.message);
        }
    });
}

// 6️⃣ Login Logic
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            await signInWithEmailAndPassword(auth, email, password);
            alert("Login successful!");
            window.location.href = "dashboard.html";
        } catch (error) {
            alert(error.message);
        }
    });
}

// 7️⃣ Form Submissions
const lostFoundForm = document.getElementById('lostfound-form');
if (lostFoundForm) {
    lostFoundForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('item-title').value;
        const description = document.getElementById('item-description').value;

        try {
            await addDoc(collection(db, "lost_found_items"), {
                userId: auth.currentUser.uid,
                title,
                description,
                status: "Pending",
                createdAt: serverTimestamp()
            });
            alert("Item posted successfully!");
            lostFoundForm.reset();
        } catch (error) {
            alert(error.message);
        }
    });
}

const complaintForm = document.getElementById('complaint-form');
if (complaintForm) {
    complaintForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value;

        try {
            await addDoc(collection(db, "complaints"), {
                userId: auth.currentUser.uid,
                category,
                description,
                status: "Submitted",
                createdAt: serverTimestamp()
            });
            alert("Complaint submitted successfully!");
            complaintForm.reset();
        } catch (error) {
            alert(error.message);
        }
    });
}

const volunteerForm = document.getElementById('volunteer-form');
if (volunteerForm) {
    volunteerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const eventName = document.getElementById('event').value;
        const message = document.getElementById('message').value;

        try {
            await addDoc(collection(db, "volunteers"), {
                userId: auth.currentUser.uid,
                eventName,
                message,
                status: "Pending",
                createdAt: serverTimestamp()
            });
            alert("Volunteer registration successful!");
            volunteerForm.reset();
        } catch (error) {
            alert(error.message);
        }
    });
}

// 8️⃣ Dashboard Real-Time Updates + Notifications
const lostTableBody = document.querySelector("#lost-table tbody");
const complaintTableBody = document.querySelector("#complaint-table tbody");
const volunteerTableBody = document.querySelector("#volunteer-table tbody");

// Lost Items
onSnapshot(collection(db, "lost_found_items"), snapshot => {
    if (!lostTableBody) return;
    lostTableBody.innerHTML = "";
    snapshot.forEach(doc => {
        const data = doc.data();
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${data.title}</td>
            <td>${data.description}</td>
            <td>${getBadge(data.status)}</td>
        `;
        lostTableBody.appendChild(row);

        // 🔔 Notification for status change
        if (data.status !== "Pending") {
            alert(`Lost Item "${data.title}" status updated to ${data.status}`);
        }
    });
});

// Complaints
onSnapshot(query(collection(db, "complaints"), where("userId", "==", auth.currentUser.uid)), snapshot => {
    if (!complaintTableBody) return;
    complaintTableBody.innerHTML = "";
    snapshot.forEach(doc => {
        const data = doc.data();
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${data.category}</td>
            <td>${data.description}</td>
            <td>${getBadge(data.status)}</td>
        `;
        complaintTableBody.appendChild(row);

        // 🔔 Notification for status change
        if (data.status !== "Submitted") {
            alert(`Complaint "${data.category}" status updated to ${data.status}`);
        }
    });
});

// Volunteers
onSnapshot(collection(db, "volunteers"), snapshot => {
    if (!volunteerTableBody) return;
    volunteerTableBody.innerHTML = "";
    snapshot.forEach(doc => {
        const data = doc.data();
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${data.eventName}</td>
            <td>${data.message}</td>
            <td>${getBadge(data.status)}</td>
        `;
        volunteerTableBody.appendChild(row);

        // 🔔 Notification for status change
        if (data.status !== "Pending") {
            alert(`Volunteer "${data.eventName}" status updated to ${data.status}`);
        }
    });
});
