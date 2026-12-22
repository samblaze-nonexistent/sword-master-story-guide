const hour = new Date().getHours();

let greeting = "";

if(hour < 12){
    greeting = "Good Morning, Sword Master!";
}
else if(hour < 18){
    greeting = "Good Afternoon, Sword Master!";
}
else if(hour < 22){
    greeting = "Good Evening, Sword Master!";
}
else{
    greeting = "Burning the midnight oil, Sword Master?";
}

document.getElementById("greeting").textContent = greeting;


// Home search: send the query to the Heroes page.
const search = document.getElementById("search");

search.addEventListener("keydown", function(event){

    if(event.key !== "Enter") return;

    const keyword = search.value.trim();

    location.href = keyword
        ? "heroes.html?q=" + encodeURIComponent(keyword)
        : "heroes.html";

});
