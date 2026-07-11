const button = document.querySelector("#enter");

button.addEventListener("click",()=>{

    document.body.classList.add("fade");

    setTimeout(()=>{

        window.location="hall.html";

    },1200);

});


const snow = document.getElementById("snow");

for(let i=0;i<80;i++){

    const s=document.createElement("span");

    s.classList.add("flake");

    s.style.left=Math.random()*100+"vw";

    s.style.animationDuration=
        5+Math.random()*10+"s";

    s.style.animationDelay=
        Math.random()*10+"s";

    s.style.opacity=Math.random();

    s.style.transform=
        `scale(${Math.random()})`;

    snow.appendChild(s);

}