import { app } from './firebase.js';
import { getAuth, signInAnonymously, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc, collection, getDocs, where, query} from 'firebase/firestore';


const auth = getAuth(app);
async function signIn(){
    try{
        const userCredential = await signInAnonymously(auth);
        const user = userCredential.user;
        return user;
    }catch(error){
        console.error("Error signing in anonymously:", error);
        return null;
    }
}

const inputsLimits = {
    firstName: 30,
    lastName: 30,
    email: 50,
    phoneNumber: 18,
    university: 40,
    speciality: 35,
    matricule: 20,
    discordId: 30,
    instagramId: 30,
    linkedinLink: 100,
    githubLink: 150,
    portfolioLink: 200,
    exp: 200,
    csSkills: 200,
    otherSkills: 200,
    motivations: 300
}

async function sanitize(data){
    const sanitizedData = {};
    for(let field in data){
        if(inputsLimits[field] && data[field].length > inputsLimits[field]){
            data[field] = data[field].substring(0, inputsLimits[field]);  
        }
        if(data[field]){
            sanitizedData[field] = data[field]
                .replace(/</g, "&lt;") // Escape < 
                .replace(/>/g, "&gt;") // Escape > 
                .replace(/&/g, "&amp;") // Escape & 
                .replace(/'/g, "&#39;") // Escape single quotes 
                .replace(/"/g, "&#34;"); // Escape double quotes
        }
    }
    return sanitizedData;
}

async function register(data){

    const db = getFirestore(app);
    const applyers = collection(db, "applyers");

    const user = await sanitize(data);

    // Query to check if the email already exists
    const q = query(applyers, where('email', '==', user.email));
    const querySnapshot = await getDocs(q);

    // Check if any documents were returned
    if (!querySnapshot.empty) {
        console.log('Email already subscribed');
        return `User Already Registered With Email ${user.email}` // Handle as needed
    }

    // If the email doesn't exist, add a new document
    try{
        // Sign in user anonymously
        const connect = await signIn();

        if(!connect){
            return `Error Connecting User. Try Again Later`;
        }

        const docRef = doc(db, "applyers", connect.uid);
        await setDoc(docRef, user); // Write the data to the document
        // Edit UI
        form.innerHTML = '<div><h2 style="width: 100%;"><span class="subtitle">REGISTRATION</span> <span class="subtitle prpl-clr">SUCCESSFUL</span> <span class="subtitle orgn-clr">!</span></h2><h2 class="text">You will receive an email from us in next days insha-allah.</h2></div><div style="max-width: 100%;"><img src="../assets/illustrations/success.svg" style="width: 100%;" alt="success"></div>';
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });

        // Sign out the current anonymous user
        signOut(auth).then(() => {
            console.log("User signed out successfully.");
        }).catch((error) => {
            console.error("Error signing out:", error);
        });
        
        return 'Registered Successfully !';
    }catch(error){
        console.error('Error registering user:', error);
        return 'Error registering, try again later';
    }
    
}

const form = document.querySelector("#form form");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    // Get form data as FormData object
    const form = new FormData(e.target);
    
    // Convert FormData to a plain object
    const data = Object.fromEntries(form.entries());

    register(data).then(res => {
        if(res != "Registered Successfully !"){
            alert(res);
        }
    }).catch(err => {
        alert(err);
    });
})