// The TMdb API key
const apiKey = "4c7a7320dd8bce2e63040a05d265fa24";
const imgBaseUrl = "https://image.tmdb.org/t/p/w500";

const searchTnput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const moviesContainer = document.getElementById("moviesContainer");
// Load popular movies on page start
document.addEventListener("DOMContentLoaded", getPopularMovies);

// search movies button
searchBtn.addEventListener("click", () => {
    const searchTerm = searchTnput.value.trim();
    if (searchTerm){
        searchMovies(searchTerm);
    }
    // if (searchTerm) {
        // const url = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${searchTerm}`;
        // try{
        //     const response = await fetch(url);
        //     const data = await response.json();
        //     if (data.results.length > 0) {
        //     displayMovies(data.results);
        //     } else {
        //     moviesContainer.innerHTML = `<p>No movies found. Try another search.</p>`;
        //     }
        // } catch(error){
        //     console.error("Error fetching movies:", error)
        // }
    // } else {
    //     moviesContainer.innerHTML = "<p>Please enter a movie title.</p>"
    // }
});

// Fetch Popular Movies
async function getPopularMovies() {
    const res = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}&language=en-US&page=1`);
    const data = await res.json();
    displayMovies(data.results);
}

// Fetch searched movies
async function searchMovies(searchTerm) {
    const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${searchTerm}`);
    const data = await res.json();
    displayMovies(data.results);
}

// Display movies in grid
function displayMovies(movies) {
    moviesContainer.innerHTML = "";
    // if (movies.length === 0) {
    //     moviesContainer.innerHTML = `<p>No movies found. Try another search.</p>`;
    //     return;
    // }
    
    movies.forEach(movie => {
        const movieElement = document.createElement("div");
        movieElement.classList.add("movie");
        
        movieElement.innerHTML = `
            <img src="${imgBaseUrl}${movie.poster_path}" alt="${movie.title}">
            <h3>${movie.title}</h3>
            <p>Rating: ${movie.vote_average}</p>
            <button onclick="getTrailers(${movie.id} ,this)">Show Trailers</button>
            <div class="trailers"></div>
        `;
        // <p>${movie.overview}</p>
        moviesContainer.appendChild(movieElement);
    });
}

//Fetch and Show All trailers available under the movie
async function getTrailers(movieId, btn) {
    const trailersContainer = btn.nextElementSibling
    // Toggle trailers if already visible
    if (trailersContainer.innerHTML !== ""){
        trailersContainer.innerHTML = "";
        btn.textContent = "Show Trailers";
        return;
    }
    
    const res = await fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${apiKey}`);
    const data = await res.json();

    const trailers = data.results.filter(video => video.type === "Trailer" &&  video.site === "YouTube");
    
    if (trailers.length > 0){
        trailersContainer.innerHTML = trailers.map(trailer => `
            <iframe width="100%" height="200"
                src="https://www.youtube.com/embed/${trailer.key}"
                frameborder="0" allowfullscreen
                title="${trailer.name}"
            ></iframe>
            `).join("");
        btn.textContent = "Hide Trailers";
    }else{
        trailersContainer.innerHTML = "<p>No trailers available for this movie.</p>";
    }
}

// Add event listener for Enter key in search input
searchTnput.addEventListener("keypress", (e) => {
    if(e.key === "Enter") {
        const searchTerm = searchTnput.value.trim();
        if (searchTerm) {
            searchMovies(searchTerm);
        }
    }
});

// Add CSS styles dynamically
const style = document.createElement("style");
style.textContent = `
    #moviesContainer {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 24px;
        border-radius: 12px;
        margin-top:24px;
        padding:32px;
        background-color: pink;
    }
    .movie {
        background-color: white;
        border-radius: 8px;
        padding: 8px;
        overflow: hidden;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        text-align: center;
        transition: transform 0.3s ease;
    }
    .movie img {
        width: 100%;
        height: auto;
        border-radius: 8px;
    }
    .movie h3 {
        margin: 12px 0;
        font-size: 1.2em;
        color: deeppink;
    }
    .trailers{
        margin-top:12px;
        display: flex;
        flex-direction: column;
        gap:10px;
    }
    .trailers iframe{
        border-radius: 8px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    .movie p{
        font-size: 0.8em;
        color: red;
    }
    .movie button {
        background-color: hotpink;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 8px 16px;
        cursor: pointer;
        margin: 12px 0;
        transition: all 0.3s ease;
    }
    .movie button:hover{
       background-color: deeppink;
       cursor: pointer;
    }
`;
document.head.appendChild(style);

// Modal HTML Structure
const modal = document.createElement("div");
modal.id = "trailerModal";
modal.style.display = "none";
modal.innerHTML = `
    <div class="modal-content">
        <span class="close-btn">&times;</span>
        <div class="trailer-carousel"></div>
j        <div class="carousel-controls"></div>
    </div>
`;
document.body.appendChild(modal);

// modal styling
const modalStyles = document.createElement("style");
modalStyle.textContent = `
    #trailerModal{
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(0,0,0,0.6);
        backdrop-filter: blur(6px);
        display: flex;
        align-items: center;
        justify-content:center;
        z-index: 9999;
    }
    #trailerModal .modal-content {
        background: white;
        border-radius: 8px;
        padding: 16px;
        width: 80%;
        max-width: 600px;
        position: relative;
        text-align: center;
        box-shadow: 0 2px 20px rgba(0,0,0,0.1);
    }
        #trailerModal . trailer-carousel iframe{
        width:100%;
        height: 315px;
        border-radius: 8px;
        box-shadow: 0 2px 10px rgba(162, 189, 11, 0.1);
        margin-bottom: 16px;
    }
        #trailerModal .carousel-controls button{
        background-color: hotpink;
         color:white;
         border-radius: 8px;
         padding:8px 16px;
         cursor:pointer;
         transsition: all 0.3s ease;
         }
        #trailerModal .carousel-coontrols button.active{
        background-color: blue;
        font-weight: bold; 
        cursor: default;
        }
    `

    document.head.appendChild(modalStyles);
    
// Function to set blur effect on body
function setBlur(active){
    document.body.style.filter = active ? "blur(4px)" : "none"
}
    // Close modal on clicking close button or outside modal content
    modal.querySelector(".close-btn").onclick = () => {
        modal.style.display = "none";
        setBlur(false);
    }

    // Show trailers in modal with carousel
async function getTrailers(movieId, btn) {
    const res = await fetch(`http://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${apiKey}`);
    const data = await res.json();
    const trailers = data.results.filter(video => video.type === "Trailer" && video.site === "Youtube");

    if (trailers.length === 0){
        showModalContent("<p>No trailers available for this movie</p>", []);
        return;
    }

    let current = 0;
    function renderCarousel(idx){
        const trailer = trailers[idx];
        modal.querySelector(".trailers-carousel").innerHTML = `
            <div>
                <iframe src="https://www.youtube.com/embed/$${trailer.key} frameborder="0" allowfullscreen"></iframe>
                    <div style="margin-top:8px; font-weight:bold;">Trailer ${idx + 1} of ${trailers.length}</div>            
                </div>
        `;
        // numbering of buttons
        const controls = trailers.map(_,i =>
            `<button class= "${i ===idx ? "active" : ""}" data-idx="${i}> ${i + 1}<//button>`
    ).join("");
    modal.querySelector(".carousel-controls").innerHTML = controls;
    // add click Listener
        modal.querySelectorAll(".carousel-control button").forEach(btn => btn.onclick = () => renderCarousel(Number(btn.CDATA_SECTION_NODE.idx))
    );
    }
    showModalContent("", trailers);
    renderCarousel(current);
}

// show modal and blur background
function showModalContent(HTML,trailers){
    modal.style.display = "flex";
    setBlur(true);
    if (html){
        modal.querySelector(".trailer-carousel").innerHTML = html;
        modal.querySelector(".carousel-controls").innerHTML = "";
    }
    
}
// present blur  on modal itself
modal.onclick = (e) => {
    if (e.target === modal){
    modal.style.display = "none";
    setBlur(false);
    }
}
// Remove old trailers from movie cards (optional, not needed anymore)
document.querySelectorAll(".trailers").forEach(el => ei.innerHTML = "");

function setBlur(active) {
    // Blur everything except modal
    document.body.style.filter = "";
    Array.from(document.body.children).forEach(child => {
        if (child !== modal) {
            child.style.filter = active ? "blur(4px)" : "";
        }
    });
}
