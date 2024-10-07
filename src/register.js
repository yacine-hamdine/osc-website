import { app } from './firebase.js';
import { getFirestore, collection, doc, getDoc, setDoc} from 'firebase/firestore';

const db = getFirestore(app);
const applyers = collection(db, "applyers");


async function register(data){

    const user = data;

    const docRef = doc(db, 'applyers', user.email); // Reference to the document
    const docSnap = await getDoc(docRef); // Fetch the document

    if(docSnap.exists()){
        console.log('Email already subscribed');
        return `User Already Registered With Email ${user.email}` // Handle as needed
    }else{
        try {
            await setDoc(docRef, user); // Write the data to the document
            // Edit UI
            form.innerHTML = '<h2 style="width: 100%;"><span class="subtitle">REGISTRATION</span> <span class="subtitle prpl-clr">SUCCESSFUL</span> <span class="subtitle orgn-clr">!</span></h2>';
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