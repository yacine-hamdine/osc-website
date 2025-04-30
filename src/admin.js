import { app } from './firebase.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, collection, getDocs, where, query, doc, updateDoc } from "firebase/firestore"; 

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
        fetch(`../admin/dashboard.html`)
        .then(response => response.text())
        .then(html => {
            // Load Dashboard
            dashboard.innerHTML = html;
            // Applyers
            document.querySelector("#showTableBtn").addEventListener('click', (ev) => {showTable(ev, "applyers")});
            document.querySelector("#showAcceptedBtn").addEventListener('click', (ev) => {showTable(ev, "applyers", "membership==Accepted")});
            document.querySelector("#showNotAcceptedBtn").addEventListener('click', (ev) => {showTable(ev, "applyers", "membership==Not Accepted")});
            // Hack2Night Applyers
            // document.querySelector("#showTableBtnH2n").addEventListener('click', (ev) => {showTable(ev, "hack2night-applyers")});
            document.querySelector("#showTableBtnH2n").addEventListener("click", () => {
                const db = getFirestore(app);

            // Convert array of objects to CSV
            function toCSV(dataArray) {
            if (dataArray.length === 0) return '';
            const headers = Object.keys(dataArray[0]);
            const csvRows = [
                headers.join(','), // header row
                ...dataArray.map(row =>
                headers.map(field => JSON.stringify(row[field] ?? '')).join(',')
                ),
            ];
            return csvRows.join('\n');
            }

            // Main export: download collection as CSV string
            async function downloadCollectionAsCSV(collectionName) {
            const snapshot = await getDocs(collection(db, collectionName));
            const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            return toCSV(data);
            }

            downloadCollectionAsCSV('hack2night-applyers').then(csv => {
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'data.csv';
            a.click();
            URL.revokeObjectURL(url);
            
            });
            });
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

/**
 * @typedef {import("./Applyer.d.ts").Applyer} Applyer
 */

/**
 * 
 * @param {"applyers"} collectionName - name of the collection in db
 * @param {`${"membership"}==${"Accepted"| "Not Accepted"}`?} filter // woah, am a genius :D (you can make this as a type, like make an Enum containing filters values)
 * @returns {Promise<Applyer[]>} - array of applyers
 */
async function getTable(collectionName, filter){

    const db = getFirestore(app);

    try{
        // Reference to the collection you want to retrieve documents from
        const table = collection(db, collectionName);
        
        let q;

        if(filter){
            q = query(table, where(filter.split("==")[0], '==', filter.split("==")[1]));
        }else{
            q = table;
        }

        const querySnapshot = await getDocs(q);

        // Check if any documents were returned
        if(querySnapshot.empty){
            console.error('No Matching Docs');
            return null; // Handle as needed
        }

        // Container for docs
        let records = [];
    
        // Loop through the documents and log the data
        
        querySnapshot.forEach((doc) => {
            records.push({
                id: doc.id,
                ...doc.data()
            });
            //console.log(`${doc.id} =>`, doc.data());
        });

        return records;
    
      }catch(error){
        console.error("Error fetching documents: ", error);
      }
}


async function showTable(ev, collectionName, filter){

    // Hide all tables first
    document.querySelectorAll('[id$="-table"]').forEach(tbl => {
        tbl.style.visibility = 'hidden';
    });

    // Show the relevant table
    const tableElement = document.getElementById(`${collectionName}-table`);
    if (tableElement) {
        tableElement.style.visibility = 'visible';
    } else {
        console.error(`Element with id "${collectionName}-table" not found in DOM.`);
        document.querySelector("#message").innerHTML = `Error: Table for "${collectionName}" not found.`;
        return;
    }

    document.querySelectorAll("#btns > div").forEach(btn => {
        btn.querySelector("button").removeAttribute("disabled");
    });
    ev.target.setAttribute("disabled", "disabled");
    document.querySelector("#message").innerHTML = "Fetching...";
    document.querySelector(`#${collectionName}-table table tbody`).innerHTML = "";

    // Get the table
    let records = await getTable(collectionName, filter);

    if(records == undefined || records == null){
        document.querySelector("#message").innerHTML = `No matching records.`;
        return;
    }

    if (collectionName === "applyers") {
        for(let id = 1; id <= records.length; id++){
            let record = records[id - 1];
            let row = `
                <tr>
                    <td><div class="showData secondary-btn" data-doc-id="${record.id}">${id}</div></td>
                    <td><div class="name">${record["first-name"]}</div></td>
                    <td><div class="surname">${record["last-name"]}</div></td>
                    <td><div>${record["date-of-birth"]}</div></td>
                    <td><div><a href="mailto:${record["email"]}" target="_blank" class="link prpl-clr email">${record["email"]}</a></div></td>
                    <td><div><a href="tel:${record["phone-number"]}" target="_blank" class="link prpl-clr">${record["phone-number"]}</a></div></td>
                    <td><div>${record["university"]}</div></td>
                    <td><div>${record["speciality"]}</div></td>
                    <td><div>${record["level"]}</div></td>
                    <td><div>${record["matricule"]}</div></td>
                    <td><div class="sub-dep">${record["sub-dep"]}</div></td>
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
                    <td><div><details><summary style="background: #ffffff; color: var(--fg-prpl); padding: 3px 7px; border-radius: 50px; cursor: pointer;">Notes</summary><div id="notes">${record["notes"] || ""}</div></details></div></td>
                    <td><div id="membership">${record["membership"] || ""}</div></td>
                </tr>
            `;
            let tr = document.createElement("tr");
            document.querySelector(`#${collectionName}-table table tbody`).appendChild(tr);
            tr.innerHTML = row;
        }
    } else if (collectionName === "hack2night-applyers") {
        for(let id = 1; id <= records.length; id++){
            let record = records[id - 1];
            let row = `
                <tr>
                    <td><div class="showData secondary-btn" data-doc-id="${record.id}">${id}</div></td>
                    <td><div class="name">${record["name"] || record["first-name"] || ""}</div></td>
                    <td><div class="email">${record["email"]}</div></td>
                    <td><div>${record["phone-number"]}</div></td>
                    <td><div>${record["university"]}</div></td>
                    <td><div>${record["speciality"]}</div></td>
                    <td><div>${record["level"]}</div></td>
                    <td><div>${record["motivations"]}</div></td>
                </tr>
            `;
            let tr = document.createElement("tr");
            document.querySelector(`#${collectionName}-table table tbody`).appendChild(tr);
            tr.innerHTML = row;
        }
    }

    document.querySelector("#message").innerHTML = `${records.length} records found. (filter: ${filter?.split("==")[1] || "none"})`;

    document.querySelectorAll(`#${collectionName}-table tr div.showData`).forEach((idDiv) => {
        idDiv.addEventListener("click", (el) => {
            el.stopPropagation();
            if (collectionName === "applyers") {
                showApplyer(parseInt(el.target.textContent));
            } else if (collectionName === "hack2night-applyers") {
                showHack2nightApplyer(parseInt(el.target.textContent));
            }
        });
    });

    // Enable Download Buttons
    document.getElementById("downloadBtns").style.display = "flex";
    document.querySelectorAll("#downloadBtns button").forEach(btn => {
        btn.addEventListener("click", (ev) =>  {
            downloadNameSurnameEmailAs(ev.target.dataset.downloadFormat, collectionName, records);
        });
    })
}

let applyers = [];

function enableSaveNotes(){
    document.querySelector("#save-notes").removeAttribute("disabled");
}

let ID, APPLYER;

function saveNotes(){
    applicationUpdate(ID, APPLYER.id, "notes", document.querySelector("#applyer-data #notes").value).then(res => {
        alert(res);
        return;
    }).catch(err => {
        console.error(err);
        return;
    });
}

function setMembership(){
    applicationUpdate(ID, APPLYER.id, "membership", document.querySelector("#ccptd form select").value).then(res => {
        alert(res);
        return;
    }).catch(err => {
        console.error(err);
        return;
    });
}   

function showApplyer(id){
    let applyerDialog = document.querySelector("dialog#applyer-data");

    let applyer = applyers[id - 1];
    
    APPLYER = applyer;
    ID = id;


    for(let field in applyer){
        if(document.querySelector(`dialog#applyer-data #${field}`) != null){
            if(field != null && field != undefined && field != "" && field != "notes" && field != "membership"){
                document.querySelector(`dialog#applyer-data #${field}`).innerHTML = applyer[field];
            }else if(field == "notes"){
                document.querySelector(`dialog#applyer-data #${field}`).value = applyer[field];
            }else if(field == "membership"){
                document.querySelector(`dialog#applyer-data #${field}`).innerHTML = applyer[field];
                document.querySelector(`dialog#applyer-data #ccptd form select`).value = applyer[field];
            }else{
                document.querySelector(`dialog#applyer-data #${field}`).innerHTML = "";
                document.querySelector(`dialog#applyer-data #${field}`).value = "";
            }
        }
    }


    applyerDialog.showModal();
    applyerDialog.addEventListener("click", e => {
        e.preventDefault();
        e.stopPropagation();
        if(e.target.classList.contains("close")){
            applyerDialog.close();
            document.querySelectorAll("dialog#applyer-data .content").forEach(el => {
                el.innerHTML = "";
            });
            document.querySelector(`dialog#applyer-data #notes`).value = "";
            document.querySelector(`dialog#applyer-data #ccptd form select`).value = "";
            document.querySelector("#applyer-data #notes").removeEventListener("input", enableSaveNotes);
            document.querySelector("#save-notes").removeEventListener("click", saveNotes);
            document.querySelector("#ccptd form button").removeEventListener("click", setMembership);
        }
    });


    // ADD NOTES ---------------------------------------------------------
    document.querySelector("#applyer-data #notes").addEventListener("input", enableSaveNotes);
    document.querySelector("#save-notes").addEventListener("click", saveNotes);


    // SET MEMBERSHIP STATUS ---------------------------------------------------------
    document.querySelector("#ccptd form button").addEventListener("click", setMembership);
}

async function applicationUpdate(id, docId, type, data){
    const db = getFirestore(app);
    const docRef = doc(db, "applyers", docId);
    try {
        await updateDoc(docRef, {
            [type]: data
        });
        document.querySelector(`#applyer-data #${type}`).innerHTML = data;
        document.querySelector(`#applyers-table table tbody tr:nth-of-type(${id}) #${type}`).innerHTML = data;
        applyers[id - 1][type] = data;
        return 'Updated Successfully';
    } catch (error) {
        console.error('Error updating:', error);
        return 'Error updating.';
    }
}

/**
 * @description a function to download the applyers data as a csv file
 * 
 * TODO: add a filter to the function to filter the data before downloading (eceque accepted, walla rejected walla all)
 */

function downloadAsTxt(separator){
    let records = [];

    document.querySelectorAll(`#applyers-table tbody tr`).forEach(row => {
        records.push(
            row.querySelector(".name").textContent
            +
            separator
            +
            row.querySelector(".surname").textContent
            +
            separator
            +
            row.querySelector(".email").textContent
        );
    });

    const list = records.join('\n');

    if(!list || list.length == 0){
        return;
    }

    // Create a Blob object with the email data
    const blob = new Blob([list], { type: 'text/plain' });

    // Create a link element to trigger the download
    const link = document.createElement('a');
    link.style.visibility = 'hidden';
    link.href = URL.createObjectURL(blob);
    link.download = 'name_surname_email.txt';

    // Append the link, click it, and then remove it
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadAsCsv(){
    /**
     * @type {(keyof Applyer)[]}
     */

    let header = Array.from(document.querySelectorAll(`#applyers-table thead tr th:not(th:first-of-type)`)).map(th => th.textContent);

    let records = [];

    records.push(header.join(";"));

    document.querySelectorAll(`#applyers-table tbody tr`).forEach(row => {
        records.push(Array.from(row.querySelectorAll("td:not(td:first-of-type)")).map(td => td.textContent.replace(/;/g, ",").replace(/\n/g, " ")).join(";"));
    });

    const list = records.join('\n');

    if(!list || list.length == 0){
        return;
    }

    // Create a Blob object with the email data
    const blob = new Blob([list], { type: 'text/csv' });

    // Create a link element to trigger the download
    const link = document.createElement('a');
    link.style.visibility = 'hidden';
    link.href = URL.createObjectURL(blob);
    link.download = 'name_surname_email.csv';

    // Append the link, click it, and then remove it
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

}

function downloadAsJson(){
    let records = [];

    document.querySelectorAll(`#applyers-table tbody tr`).forEach(row => {
        records.push({
                "first-name": row.querySelector(".name").textContent,
                "last-name": row.querySelector(".surname").textContent,
                "email": row.querySelector(".email").textContent,
                "sub-department": row.querySelector(".sub-dep").textContent
        });
    });

    const list = JSON.stringify(records, null, 2);

    if(!list || list.length == 0){
        return;
    }

    // Create a Blob object with the email data
    const blob = new Blob([list], { type: 'application/json' });

    // Create a link element to trigger the download
    const link = document.createElement('a');
    link.style.visibility = 'hidden';
    link.href = URL.createObjectURL(blob);
    link.download = 'name_surname_email.json';

    // Append the link, click it, and then remove it
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadNameSurnameEmailAs(format){
    switch(format){
        case "txt":
            downloadAsTxt(":");
        break;
        case "csv":
            downloadAsCsv();
        break;
        case "json":
            downloadAsJson();
        break;
    }
}




