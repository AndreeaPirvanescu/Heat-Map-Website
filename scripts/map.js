const API_KEY = "Chaos Developers <3";

const map = L.map('map', { minZoom: 7, maxZoom: 15 })
    .setView([45.9432, 24.9668], 7);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

const romaniaBounds = [
    [43.6, 20.3],
    [48.7, 29.7]
];

map.setMaxBounds(romaniaBounds);
map.on('drag', () => map.panInsideBounds(romaniaBounds, { animate: false }));

let clickMarker = null;

map.on("click", (e) => {
    if (clickMarker) {
        map.removeLayer(clickMarker);
    }

    clickMarker = L.marker(e.latlng, {
        icon: L.divIcon({
            className: "click-x",
            html: "✖",
            iconSize: [20, 20],
            iconAnchor: [10, 10]
        })
    }).addTo(map);
});

const sidebar = document.getElementById("sidebar");
const sidebarContent = document.getElementById("sidebar-content");
const closeSidebar = document.getElementById("closeSidebar");

closeSidebar.onclick = () => {
    sidebar.classList.add("hidden");
};

let heatLayer = null;
let pointLayer = null;
let loadingControl = null;

async function loadHeatmap() {
    const bounds = map.getBounds();

    console.log(bounds)
    console.log('South:', bounds.getSouth(), 'North:', bounds.getNorth());

    const bbox = [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth()
    ].join(",");

    const zoom = map.getZoom();
    const url = `https://zebrahack.iqnox.tech/api/heatmap?bbox=${bbox}&zoom=${zoom}`;

    showLoading(true);

    try {
        const res = await fetch(url, {
            headers: { "X-App-Key": API_KEY }
        });
        
        console.log('Status:', res.status);
        console.log('Status Text:', res.statusText);
        
        if (!res.ok) {
            const errorBody = await res.text();
            console.log('Error body:', errorBody);
            throw new Error(`Server error: ${res.status}`);
        }

        const data = await res.json();

        
        const points = data.features.map(f => {
            const [lon, lat] = f.geometry.coordinates;
            return [lat, lon, f.properties.weight || 0.5];
        });

        if (heatLayer) {
            heatLayer.setLatLngs(points);
        } else {
            heatLayer = L.heatLayer(points, {
                radius: 25,
                blur: 15,
                maxZoom: 12
            }).addTo(map);
        }

        
        if (pointLayer) {
            map.removeLayer(pointLayer);
        }

        pointLayer = L.layerGroup();

        data.features.forEach(f => {
            const [lon, lat] = f.geometry.coordinates;
            const p = f.properties;

            let operatorsHtml = "<p><em>Nu există detalii despre operatori</em></p>";

            if (p.operators && p.operators.length > 0) {
                operatorsHtml = "<ul>";
                p.operators.forEach(op => {
                    operatorsHtml += `
                        <li>
                            <strong>${op.name}</strong><br/>
                            Rol: ${op.role}<br/>
                            Transporturi: ${op.transports}
                        </li>
                    `;
                });
                operatorsHtml += "</ul>";
            }

            const marker = L.circleMarker([lat, lon], {
                radius: 10,
                fillOpacity: 0,
                opacity: 0
            });

            marker.on("click", () => {
                sidebarContent.innerHTML = `
                    <h3>Detalii zonă</h3>
                    <p><strong>Top operator:</strong> ${p.top_operator || "—"}</p>
                    <p><strong>Număr operatori:</strong> ${p.operator_count || 0}</p>
                    <hr/>
                    <h4>Operatori</h4>
                    ${operatorsHtml}
                `;

                sidebar.classList.remove("hidden");
            });

            pointLayer.addLayer(marker);
        });

        pointLayer.addTo(map);

        const companiesHtml = await loadCompanies();

    if (!sidebar.classList.contains("hidden")) {
        sidebarContent.innerHTML += `
            <hr/>
            ${companiesHtml}
     `;
    }   


    } catch (err) {
        console.error(err);
        alert("Nu s-au putut încărca datele heatmap.");
    } finally {
        showLoading(false);
    }
}

async function loadCompanies() {
    const bounds = map.getBounds();
    const bbox = [
        bounds.getWest(),
        bounds.getSouth(),
        bounds.getEast(),
        bounds.getNorth()
    ].join(",");

    const url = `https://zebrahack.iqnox.tech/api/area/companies?bbox=${bbox}`;

    try {
        const res = await fetch(url, {
            headers: { "X-App-Key": API_KEY }
        });

        if (!res.ok) throw new Error("Eroare companii");

        const data = await res.json();

        let companiesHtml = `<h3>Companii în zonă</h3>`;

        if (!data.companies || data.companies.length === 0) {
            companiesHtml += `<p><em>Nu există companii în cadru.</em></p>`;
            return companiesHtml;
        }

       
        data.companies.sort((a, b) => b.total_volume - a.total_volume);

        companiesHtml += `<div class="companies-list">`;

        data.companies.forEach(c => {
            const roleClass = c.role === "emitent" ? "role-emitent" : "role-destinatar";

            companiesHtml += `
                <div class="company-card ${roleClass}">
                    <h4>${c.name}</h4>
                    <p><strong>Rol:</strong> ${c.role}</p>
                    <p><strong>Transporturi:</strong> ${c.transport_count}</p>
                    <p><strong>Volum total:</strong> ${c.total_volume}</p>
                </div>
            `;
        });

        companiesHtml += `</div>`;

        return companiesHtml;

    } catch (err) {
        console.error(err);
        return `<p><em>Eroare la încărcarea companiilor.</em></p>`;
    }
}


map.on("moveend", loadHeatmap);
map.on("zoomend", loadHeatmap);
map.whenReady(loadHeatmap);

function showLoading(show) {
    if (show) {
        if (!loadingControl) {
            loadingControl = L.control({ position: "topright" });
            loadingControl.onAdd = () => {
                const div = L.DomUtil.create("div", "loading");
                div.innerHTML = "Se încarcă datele...";
                div.style.background = "green";
                div.style.padding = "6px 10px";
                div.style.borderRadius = "6px";
                div.style.fontSize = "14px";
                return div;
            };
            loadingControl.addTo(map);
        }
    } else {
        if (loadingControl) {
            map.removeControl(loadingControl);
            loadingControl = null;
        }
    }
}