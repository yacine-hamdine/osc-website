const internationalMonthEvents = {
    "10": {
        event: "Pink October",
        description: "Breast Cancer Awareness Month",
        icon: "/assets/icons/flags/pink_october_icon.svg" // Placeholder for SVG
    },
}

const internationalDays = {
    "01-01": {
        event: "New Year's Day",
        description: "Celebration of the Gregorian New Year",
        icon: "/assets/icons/flags/new_year_icon.svg" // Placeholder for SVG
    },
    "03-08": {
        event: "International Women's Day",
        description: "Celebration of women and gender equality",
        icon: "/assets/icons/flags/womens_day_icon.svg" // Placeholder for SVG
    },
    "05-01": {
        event: "Labor Day",
        description: "International Workers' Day",
        icon: "/assets/icons/flags/labor_day_icon.svg" // Placeholder for SVG
    },
    "10-10": {
        event: "Mental Health Day",
        description: "International Mental Health Awarness Day",
        icon: "/assets/icons/flags/mental_health_day_icon.svg" // Placeholder for SVG
    }
}

const algerianDays = {
    "01-12": {
        event: "Yennayer (Amazigh New Year)",
        description: "Amazigh (Berber) New Year celebration",
        icon: "/assets/icons/flags/yennayer_icon.svg" // Placeholder for SVG
    },
    "07-05": {
        event: "Independence Day",
        description: "Commemoration of Algeria's independence from France (1962)",
        icon: "/assets/icons/flags/independence_day_icon.svg" // Placeholder for SVG
    },
    "11-01": {
        event: "November Revolution Day",
        description: "Commemoration of the start of the Algerian War of Independence (1954)",
        icon: "/assets/icons/flags/revolution_day_icon.svg" // Placeholder for SVG
    }
};

const islamicDays = {
    "01/09": {
        event: "Start of Ramadan",
        description: "First day of fasting during the holy month of Ramadan",
        icon: "/assets/icons/flags/ramadan_icon.svg" // Placeholder for SVG
    },
    "01/10": {
        event: "Eid al-Fitr",
        description: "Celebration marking the end of Ramadan",
        icon: "/assets/icons/flags/eid_al_fitr_icon.svg" // Placeholder for SVG
    },
    "10/12": {
        event: "Eid al-Adha",
        description: "Festival of Sacrifice",
        icon: "/assets/icons/flags/eid_al_adha_icon.svg" // Placeholder for SVG
    },
    "01/01": {
        event: "Islamic New Year",
        description: "Start of the Islamic calendar",
        icon: "/assets/icons/flags/hijri_new_year_icon.svg" // Placeholder for SVG
    },
    "12/03": {
        event: "Mawlid al-Nabi",
        description: "Celebration of the birth of the Prophet Muhammad",
        icon: "/assets/icons/flags/mawlid_icon.svg" // Placeholder for SVG
    }
}

function getHijriDate(){
    const hijriDate = new Intl.DateTimeFormat('en-TN-u-ca-islamic', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric'
    }).format(new Date());

    return hijriDate;
}

const flag = document.createElement("div");

function displayMonthEvent() {
    const currentMonth = new Date().getMonth() + 1; // Get the current month (1-12)
    const monthKey = String(currentMonth).padStart(2, '0');

    if(internationalMonthEvents[monthKey]){
        const event = internationalMonthEvents[monthKey];
        flag.innerHTML = `
            <img src="${event.icon}" alt="${event.description} logo" title="${event.event}">
        `;
        document.querySelector("#flag span").appendChild(flag);
    }
}

displayMonthEvent();

function displayEventForToday() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const dateKey = `${month}-${day}`;

    if(internationalDays[dateKey]){
        const event = internationalDays[dateKey];
        flag.innerHTML = `
            <img src="${event.icon}" alt="${event.description} logo" title="${event.event}">
        `;
        document.querySelector("#flag span").appendChild(flag);
    }

    if(algerianDays[dateKey]){
        const event = algerianDays[dateKey];
        flag.innerHTML = `
            <img src="${event.icon}" alt="${event.description} logo" title="${event.event}">
        `;
        document.querySelector("#flag span").appendChild(flag);
    }


    let hijriDate = getHijriDate().split("/");
    let hijriDateKey = `${hijriDate[0]}/${hijriDate[1]}`;

    if(islamicDays[hijriDateKey]){
        const event = islamicDays[hijriDateKey];
        flag.innerHTML = `
            <img src="${event.icon}" alt="${event.description} logo" title="${event.event}">
        `;
        document.querySelector("#flag span").appendChild(flag);
    }
}

displayEventForToday();
