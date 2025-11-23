

const themeToggle = document.querySelector(".theme-toggle");
const body = document.body;
const promptInput = document.getElementById("promptInput");
const countSelect = document.getElementById("Count-select");
const formatSelect = document.getElementById("imageFormat");
const generateBtn = document.querySelector(".generate-btn");
const galleryGrid = document.querySelector(".gallery-grid");
const promptBtn = document.querySelector(".prompt-btn");

let token = 'your_api_key_here'; // Replace with your actual Hugging Face token

const randomPrompts = [
  "A futuristic city skyline at sunset",
  "A cat dressed as an astronaut",
  "A dreamy forest with glowing trees",
  "A fantasy castle floating in the sky",
  "Cyberpunk robot warrior in Tokyo",

  //Artistic & Surreal
  "A floating city in the sky with glowing waterfalls",
  "A cat made of galaxies, sitting on a moon",
  "A surreal desert with melting clocks and floating pyramids",
  "A neon cyberpunk alley in the rain, 2085 Tokyo",
  "A tree with leaves made of butterflies, glowing at night",

  // Nature & Landscapes
  "A peaceful mountain lake during sunrise, with mist and birds flying",
  "A dense jungle with ancient ruins and golden light peeking through",
  "An underwater coral reef full of colorful fish and marine life",
  "A fantasy forest with giant mushrooms and glowing plants",
  "A snowy village at night with warm glowing windows",

  // Sci-Fi & Futuristic
  "A futuristic robot market on Mars, with alien visitors",
  "A flying car chase through a neon-lit cyber city",
  "A space station orbiting Saturn with Earth visible in the distance",
  

  // Fantasy & Mythical
  "A white dragon flying above a medieval castle at sunset",
  "An elven warrior in a glowing enchanted forest",
  "A magical library floating in the clouds",
  "A wizard casting a spell with energy spiraling from his hands",
  "A knight riding a unicorn across a rainbow bridge",

  // Cute & Whimsical
  "A panda astronaut floating in space with a boba tea",
  "A group of puppies having a birthday party with hats and cake",
  "A smiling avocado surfing on a wave",
  "A bunny reading a book under a mushroom umbrella",
  "A cartoon sun drinking coffee in the morning",

  // Realistic & Historical
  "A street scene in 1920s Paris with vintage cars and fashion",
  "An ancient Egyptian market with people trading goods",
  "A samurai walking through a bamboo forest in Edo Japan",
  "A Renaissance artist painting in a sunlit studio",
  "A medieval blacksmith forging a sword in his workshop"
];

// Theme toggle
themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark-theme");
  const icon = themeToggle.querySelector("i");
  icon.classList.toggle("fa-moon");
  icon.classList.toggle("fa-sun");
});

// Random prompt button
promptBtn.addEventListener("click", () => {
  const random = randomPrompts[Math.floor(Math.random() * randomPrompts.length)];
  promptInput.value = random;
});

// Generate image from API
async function generateImage(prompt) {
  const response = await fetch(
    "https://router.huggingface.co/nscale/v1/images/generations",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      method: "POST",
      body: JSON.stringify({
        response_format: "b64_json",
        prompt: prompt,
        model: "stabilityai/stable-diffusion-xl-base-1.0"
      }),
    }
  );

  const result = await response.json();
  console.log("API Response:", result);

  const base64Image = result?.data?.[0]?.b64_json;

  if (!base64Image) {
    throw new Error("No image returned in base64 format.");
  }

  return `data:image/png;base64,${base64Image}`;
}

// Generate button click handler
generateBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();
  const count = parseInt(countSelect.value);
  const format = formatSelect.value;

  if (!prompt || !count || !format) {
    alert("Please fill in all fields (prompt, count, and format).");
    return;
  }

  galleryGrid.innerHTML = ""; // Clear previous images

  for (let i = 0; i < count; i++) {
    const imgCard = document.createElement("div");
    imgCard.className = "img-card loading";

    imgCard.innerHTML = `
      <div class="status-container">
        <div class="spinner"></div>
        <p class="status-text">Generating image ${i + 1} of ${count}...</p>
      </div>
    `;
    galleryGrid.appendChild(imgCard);

    try {
      const imageUrl = await generateImage(prompt);
    
      imgCard.classList.remove("loading");
      imgCard.innerHTML = `
        <img src="${imageUrl}" class="result-image" alt="Generated Image ${i + 1}" />
        <div class="image-overlay">
          <button class="img-download-btn" title="Download">
            <i class="fa-solid fa-download"></i>
          </button>
        </div>
      `;
    
      const downloadBtn = imgCard.querySelector(".img-download-btn");
      downloadBtn.addEventListener("click", () => {
        const link = document.createElement("a");
        link.href = imageUrl;
        link.download = `generated-image-${i + 1}.${format}`;
        document.body.appendChild(link); // ensure it's in the DOM
        link.click();
        document.body.removeChild(link); // clean up
      });
    }
    catch (error) {
      imgCard.classList.remove("loading");
      imgCard.classList.add("error");
      imgCard.innerHTML = `
        <div class="status-container">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <p class="status-text">Error: ${error.message}</p>
        </div>
      `;
      console.error("Image generation error:", error);
    }
  }
});