// Define all event objects
const internationalMonthEvents = {
    "10": {
        event: "Pink October",
        description: "Breast Cancer Awareness Month",
        icon: "/assets/icons/flags/pink_october_icon.svg",
        link: "/infohub/pink-october.html"
    }
};

const internationalDays = {
    "01-01": { event: "New Year's Day", description: "Celebration of the Gregorian New Year", icon: "/assets/icons/flags/new_year_icon.svg" },
    "03-08": { event: "International Women's Day", description: "Celebration of women and gender equality", icon: "/assets/icons/flags/womens_day_icon.svg" },
    "05-01": { event: "Labor Day", description: "International Workers' Day", icon: "/assets/icons/flags/labor_day_icon.svg" },
    "10-10": { event: "Mental Health Day", description: "International Mental Health Awareness Day", icon: "/assets/icons/flags/mental_health_day_icon.svg", link: "/infohub/mental-health-day.html" }
};

const algerianDays = {
    "01-12": { event: "Yennayer (Amazigh New Year)", description: "Amazigh (Berber) New Year celebration", icon: "/assets/icons/flags/yennayer_icon.svg" },
    "07-05": { event: "Independence Day", description: "Commemoration of Algeria's independence from France (1962)", icon: "/assets/icons/flags/independence_day_icon.svg" },
    "11-01": { event: "November Revolution Day", description: "Commemoration of the start of the Algerian War of Independence (1954)", icon: "/assets/icons/flags/revolution_day_icon.svg" }
};

const islamicDays = {
    "01/09": { event: "Start of Ramadan", description: "First day of fasting during the holy month of Ramadan", icon: "/assets/icons/flags/ramadan_icon.svg" },
    "01/10": { event: "Eid al-Fitr", description: "Celebration marking the end of Ramadan", icon: "/assets/icons/flags/eid_al_fitr_icon.svg" },
    "10/12": { event: "Eid al-Adha", description: "Festival of Sacrifice", icon: "/assets/icons/flags/eid_al_adha_icon.svg" },
    "01/01": { event: "Islamic New Year", description: "Start of the Islamic calendar", icon: "/assets/icons/flags/hijri_new_year_icon.svg" },
    "12/03": { event: "Mawlid al-Nabi", description: "Celebration of the birth of the Prophet Muhammad", icon: "/assets/icons/flags/mawlid_icon.svg" }
};

// Helper function to generate event HTML
function createEventHTML(event) {
    const linkTagStart = event.link ? `<a href="${event.link}" target="_blank">` : '';
    const linkTagEnd = event.link ? `</a>` : '';
    return `
        ${linkTagStart}
            <img src="${event.icon}" alt="${event.description} logo" title="${event.event}">
        ${linkTagEnd}
    `;
}

// Get Hijri date only once for today
function getHijriDate() {
    return new Intl.DateTimeFormat('en-TN-u-ca-islamic', { day: 'numeric', month: 'numeric', year: 'numeric' })
        .format(new Date())
        .split('/');
}

// Display highest-priority event for today
function displayEventForToday() {
    const today = new Date();
    const todayKey = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const hijriTodayKey = `${getHijriDate()[0]}/${getHijriDate()[1]}`;

    // Check in priority order: Islamic > national > international
    if (islamicDays[hijriTodayKey]) {
        return createEventHTML(islamicDays[hijriTodayKey]);
    } 
    if (algerianDays[todayKey]) {
        return createEventHTML(algerianDays[todayKey]);
    } 
    if (internationalDays[todayKey]) {
        return createEventHTML(internationalDays[todayKey]);
    }
    return '';  // No event for today
}

// Display month event only if no daily event
function displayMonthEvent() {
    const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
    if (internationalMonthEvents[currentMonth]) {
        return createEventHTML(internationalMonthEvents[currentMonth]);
    }
    return '';  // No month event
}

// Append highest-priority event to the flag container
const flagContainer = document.querySelector("#flag span");
if (flagContainer) {
    // Attempt to get today's highest-priority event
    const todayEventHTML = displayEventForToday();

    // If no today event exists, fall back to the month event
    flagContainer.innerHTML = todayEventHTML || displayMonthEvent();
}
