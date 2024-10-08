import { app } from './firebase.js';
import { getAuth, signInAnonymously } from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc} from 'firebase/firestore';

async function signIn(){
    const auth = getAuth(app);
    try{
        const userCredential = await signInAnonymously(auth);
        const user = userCredential.user;
        console.log("Anonymous user signed in:", user.uid);
        return user;
    }catch(error){
        console.error("Error signing in anonymously:", error);
        return null;
    }
}

const connect = signIn();

function sanitize(data){
    for(let field in data){
        if(field.pattern){

        }
    }
}

async function register(data){

    if(!connect){
        return `Error Connecting User. Try Again Later`;
    }

    const db = getFirestore(app);

    const user = data;//await sanitize(data);

    const docRef = doc(db, 'applyers', user.email); // Reference to the document
    const docSnap = await getDoc(docRef); // Fetch the document

    if(docSnap.exists()){
        console.log('Email already subscribed');
        return `User Already Registered With Email ${user.email}` // Handle as needed
    }else{
        try {
            await setDoc(docRef, user); // Write the data to the document
            // Edit UI
            form.innerHTML = '<div><h2 style="width: 100%;"><span class="stitle">REGISTRATION</span> <span class="title prpl-clr">SUCCESSFUL</span> <span class="title orgn-clr">!</span></h2><h2 class="subtitle">You will receive an email from us in the next days insha-allah.</h2></div><div style="max-width: 100%;"><img src="../assets/illustrations/success.svg" style="width: 100%;" alt="success"></div>';
            
            return 'Registered Successfully !';
        } catch (error) {
            console.error('Error subscribing user:', error);
            return 'Error registering, try again later';
        }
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