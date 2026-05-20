
document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("header-bar").innerHTML = `
        <header class="main-header">
            <div class="logo">
                <img src="logo.jpeg" alt="logo">
            </div>

            <h1 class="title">Harta punctelor cu activitate intensă</h1>

            <nav class="nav-bar">
                <button class="nav-btn" scr="index.html" id="btn-acasa">Acasă</button>
                <button class="nav-btn" src="map.html" id="btn-harta">Hartă</button>
            </nav>

        </header>
    `;

document.getElementById("btn-acasa").onclick = function() {
    window.location.href = "index.html";
};
document.getElementById("btn-harta").onclick = function() {
    window.location.href = "map.html";
};

    const style = document.createElement("style");
    style.innerHTML = `
    #header-bar header {
        display: grid;
        grid-template-columns: auto 1fr;
        column-gap: 5px;
        align-items: center;
        padding: 15px 30px;
    }

    .title {
        grid-column: 2;
        margin: 0;
    }

    .nav-bar {
        grid-column: 2;
        display: flex;
        gap: 10px;
        margin-top: 10px;
    }

    .logo img {
        height: 200px;
    }

    .nav-btn {
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        background-color: rgb(24, 189, 106);
        color: white;
        cursor: pointer;
        font-size: 15px;
    }

    .nav-btn:hover {
        background-color: rgb(112, 207, 116);
    }

@media (max-width: 700px) {
    #header-bar header {
        padding: 10px 15px;
        grid-template-columns: auto 1fr;
        row-gap: 5px;
    }

    .logo img {
        height: 100px; 
    }

    .title {
        font-size: 1.2rem;
    }

    .nav-bar {
        margin-top: 5px;
        gap: 5px;
    }

    .nav-btn {
        padding: 6px 12px;
        font-size: 12px;
    }

    `;

    
    document.head.appendChild(style);
});
