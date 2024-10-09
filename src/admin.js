import { app } from './firebase.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, collection, getDocs } from "firebase/firestore"; 

// Initialize Firebase Authentication
const auth = getAuth();
const authPanel = document.getElementById("admin-login-form");
const dashboard = document.querySelector("#dashboard");

// Check user authentication state and display the appropriate UI
(async function checkAuth(){
    onAuthStateChanged(auth, async (user) => {
        if(user){

            // Hide Login Screen
            authPanel.style.display = 'none';

            // Show Admin Screen
            launch(user);
        }else{
            // Show Login Screen
            return;
        }
    });
})();

async function launch(user){
    try{
        document.querySelector("#logOut").style.display = "inline-block";
        fetch(`/admin/dashboard.html`)
        .then(response => response.text())
        .then(html => {
            // Load Dashboard
            dashboard.innerHTML = html;
            document.querySelector("#showTableBtn").addEventListener('click', () => {showTable("applyers")})
        })
        .catch(error => {
            console.error('Error loading template:', error);
        });
    }catch(error){
        console.error("Error launching application:", error);
    }
}

function login(data){
    signInWithEmailAndPassword(auth, data.email, data.password)
        .then( async (userCredential) => {
            let user = userCredential.user;
            launch(user);
        })
        .catch((error) => {
            console.log(error);
            alert(error);
        });
}
async function logout(){
    signOut(auth)
        .then(() => {
            dashboard.innerHTML = "";
            authPanel.style.display = "flex";
            document.querySelector("#logOut").style.display = "none";
        })
        .catch((error) => {
            alert(error);
            authPanel.style.display = "none";
        });
}

document.querySelector("#admin-login-form form").addEventListener("submit", (e) => {
    e.preventDefault();

    // Get form data as FormData object
    const form = new FormData(e.target);
    
    // Convert FormData to a plain object
    const data = Object.fromEntries(form.entries());

    login(data);
});

document.getElementById('logOutBtn').addEventListener('click', () => {logout()});

async function getTable(collectionName){

    const db = getFirestore(app);

    try{
        // Reference to the collection you want to retrieve documents from
        const table = collection(db, collectionName);
    
        // Retrieve the documents in the collection
        const querySnapshot = await getDocs(table);

        // Container for docs
        let records = [];
    
        // Loop through the documents and log the data
        
        querySnapshot.forEach((doc) => {
            records.push(doc.data());
            //console.log(`${doc.id} =>`, doc.data());
        });

        return records;
    
      }catch(error){
        console.error("Error fetching documents: ", error);
      }
}

async function showTable(collectionName){
    // Get the table
    let records = await getTable(collectionName);

    for(let id = 1; id <= records.length; id++){
        let row = `
            <tr>
                <td><div>${id}</div></td>
                <td><div>${records[id - 1]["first-name"]}</div></td>
                <td><div>${records[id - 1]["last-name"]}</div></td>
                <td><div>${records[id - 1]["date-of-birth"]}</div></td>
                <td><div>${records[id - 1]["email"]}</div></td>
                <td><div>${records[id - 1]["phone-number"]}</div></td>
                <td><div>${records[id - 1]["university"]}</div></td>
                <td><div>${records[id - 1]["speciality"]}</div></td>
                <td><div>${records[id - 1]["level"]}</div></td>
                <td><div>${records[id - 1]["matricule"]}</div></td>
                <td><div>${records[id - 1]["discord-id"]}</div></td>
                <td><div>${records[id - 1]["instagram-id"]}</div></td>
                <td><div>${records[id - 1]["linkedin-link"]}</div></td>
                <td><div>${records[id - 1]["github-link"]}</div></td>
                <td><div>${records[id - 1]["portfolio-link"]}</div></td>
                <td><div>${records[id - 1]["has-exp"]}</div></td>
                <td><div>${records[id - 1]["exp"]}</div></td>
                <td><div>${records[id - 1]["cs-skills"]}</div></td>
                <td><div>${records[id - 1]["other-skills"]}</div></td>
                <td><div>${records[id - 1]["sub-dep"]}</div></td>
                <td><div>${records[id - 1]["motivations"]}</div></td>
            </tr>
        `; 

        let tr = document.createElement("tr");
        document.querySelector(`#${collectionName}-table table`).appendChild(tr);
        tr.innerHTML = row;
    }
}