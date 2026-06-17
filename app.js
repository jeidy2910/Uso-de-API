const API_KEY = "f2505491";
const BASE_URL = "https://www.omdbapi.com/";

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resultado = document.getElementById("resultado");


function crearTarjeta(data) {

    const imagen = data.Poster && data.Poster !== "N/A"
        ? data.Poster
        : "https://via.placeholder.com/350x500?text=Sin+Imagen";

    return `
    <div class="card">

        <img src="${imagen}" alt="${data.Title}">

        <div class="card-content">

            <h2>${data.Title}</h2>

            <p><strong>Año:</strong> ${data.Year || "No disponible"}</p>

            <p><strong>Tipo:</strong> ${data.Type || "No disponible"}</p>

            <p><strong>Género:</strong> ${data.Genre || "No disponible"}</p>

            <p><strong>Duración:</strong> ${data.Runtime || "No disponible"}</p>

            <p><strong>IMDb:</strong> ${data.imdbRating || "No disponible"}</p>

            <p><strong>Director:</strong> ${data.Director || "No disponible"}</p>

            <p><strong>Actores:</strong> ${data.Actors || "No disponible"}</p>

            <p><strong>País:</strong> ${data.Country || "No disponible"}</p>

            <p><strong>Premios:</strong> ${data.Awards || "No disponible"}</p>

            <p><strong>Descripción:</strong>
            ${
                data.Plot && data.Plot !== "N/A"
                ? data.Plot
                : "Información no suministrada por la API"
            }
            </p>

        </div>

    </div>
    `;
}

async function buscarSeries(query) {

    resultado.innerHTML = `<p style="text-align:center; width:100%;">Cargando información...</p>`;

    try {
        const res = await fetch(`${BASE_URL}?s=${encodeURIComponent(query)}&type=series&apikey=${API_KEY}`);
        const data = await res.json();

        if (data.Response === "False" || !data.Search) {
            resultado.innerHTML = `<p class="sin-info">⚠️ ${data.Error || "No se encontraron resultados"}</p>`;
            return;
        }

        const detalles = await Promise.all(
            data.Search.map(item =>
                fetch(`${BASE_URL}?i=${item.imdbID}&apikey=${API_KEY}`).then(r => r.json())
            )
        );

        const tarjetas = detalles
            .filter(d => d.Response !== "False")
            .map(crearTarjeta)
            .join("");

        resultado.innerHTML = tarjetas || `<p class="sin-info">⚠️ No se pudo cargar la información</p>`;

    } catch (error) {
        console.error("Error al buscar series:", error);
        resultado.innerHTML = `<p class="sin-info">⚠️ Error de conexión. Verifica tu internet o intenta más tarde.</p>`;
    }
}

function handleSearch() {
    const query = searchInput.value.trim();
    if (!query) {
        resultado.innerHTML = `<p class="sin-info">⚠️ Escribe el nombre de una serie</p>`;
        return;
    }
    buscarSeries(query);
}

searchBtn.addEventListener("click", handleSearch);

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSearch();
});


buscarSeries("Invincible");

if ("serviceWorker" in navigator) {

    navigator.serviceWorker.register("sw.js")
    .then(() => {
        console.log("Service Worker registrado");
    })
    .catch(error => {
        console.log("Error al registrar Service Worker:", error);
    });
    let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById('btnInstall');
    btn.style.display = 'block';
    btn.addEventListener('click', () => {
        btn.style.display = 'none';
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choice) => {
            if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js")
        .then(() => console.log("Service Worker registrado"))
        .catch(error => console.log("Error al registrar Service Worker:", error));
}
        });
    });
});


}
