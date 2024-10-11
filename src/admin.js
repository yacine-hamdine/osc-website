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

    document.getElementById(`${collectionName}-table`).style.visibility = 'visible';

    document.querySelector("#showTable").innerHTML = "Fetching...";

    // Get the table
    let records = await getTable(collectionName);

    for(let id = 1; id <= records.length; id++){

        let record = records[id - 1];

        let row = `
            <tr>
                <td><div class="showData secondary-btn">${id}</div></td>
                <td><div>${record["first-name"]}</div></td>
                <td><div>${record["last-name"]}</div></td>
                <td><div>${record["date-of-birth"]}</div></td>
                <td><div><a href="mailto:${record["email"]}" target="_blank" class="link prpl-clr">${record["email"]}</a></div></td>
                <td><div><a href="tel:${record["phone-number"]}" target="_blank" class="link prpl-clr">${record["phone-number"]}</a></div></td>
                <td><div>${record["university"]}</div></td>
                <td><div>${record["speciality"]}</div></td>
                <td><div>${record["level"]}</div></td>
                <td><div>${record["matricule"]}</div></td>
                <td><div>${record["sub-dep"]}</div></td>
                <td><div><details><summary style="background: #ffffff; color: var(--fg-prpl); padding: 3px 7px; border-radius: 50px; cursor: pointer;">Motivations</summary>${record["motivations"]}</details></div></td>
                <td><div>${record["discord-id"]}</div></td>
                <td><div><a href="https://www.instagram.com/${(record["instagram-id"] || "").replace("@", "")}" target="_blank" class="link prpl-clr">${record["instagram-id"] || ""}</a></div></td>
                <td><div><a href="${record["linkedin-link"]}" target="_blank" class="link prpl-clr">${record["linkedin-link"] || ""}</a></div></td>
                <td><div><a href="${record["github-link"]}" target="_blank" class="link prpl-clr">${record["github-link"] || ""}</a></div></td>
                <td><div><a href="${record["portfolio-link"]}" target="_blank" class="link prpl-clr">${record["portfolio-link"] || ""}</a></div></td>
                <td><div>${record["has-exp"] || ""}</div></td>
                <td><div><details><summary style="background: #ffffff; color: var(--fg-prpl); padding: 3px 7px; border-radius: 50px; cursor: pointer;">Experience</summary>${record["exp"] || ""}</details></div></td>
                <td><div><details><summary style="background: #ffffff; color: var(--fg-prpl); padding: 3px 7px; border-radius: 50px; cursor: pointer;">CS Skills</summary>${record["cs-skills"] || ""}</details></div></td>
                <td><div><details><summary style="background: #ffffff; color: var(--fg-prpl); padding: 3px 7px; border-radius: 50px; cursor: pointer;">Other Skills</summary>${record["other-skills"] || ""}</details></div></td>
            </tr>
        `; 

        let tr = document.createElement("tr");
        document.querySelector(`#${collectionName}-table table tbody`).appendChild(tr);
        tr.innerHTML = row;

    }

    document.querySelector("#showTable").innerHTML = `<span class="orgn-clr">${records.length} records found.</span>`;

    document.querySelectorAll("tr div.showData").forEach((idDiv) => {
        idDiv.addEventListener("click", (el) => {
            showApplyer(parseInt(el.target.textContent));
        });
    });

    applyers = [...records];
}

/* ------------------------------------------------------------------------------------------------------------------ */


let applyers = [];

function showApplyer(id){

    let applyerDialog = document.querySelector("dialog#applyer-data");

    let applyer = applyers[id - 1];


    for(let field in applyer){
        if(document.querySelector(`dialog#applyer-data #${field}`) != null){
            document.querySelector(`dialog#applyer-data #${field}`).innerHTML = applyer[field];
        }
    }


    applyerDialog.showModal();
    applyerDialog.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        if(e.target.classList.contains("close")){
            applyerDialog.close();
        }
    });
}