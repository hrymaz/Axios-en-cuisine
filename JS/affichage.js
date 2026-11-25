
import { searchRecipe, validateRecipe } from "./validation.js";

const recipesContainer = document.querySelector("#recipes");
const cunter = document.querySelector("#cunter");

const input = document.querySelector("#recherche");
const button = document.querySelector("#btnSearch");

const form = document.querySelector("#recipeForm");
const submitBtn = document.querySelector("#submitBtn");
const successMsg = document.querySelector("#successMsg");

function updateCounter() {
  cunter.textContent =
    "Nombre de recettes : " + recipesContainer.children.length;
}


function createRecipeCard(recipe) {
  const div = document.createElement("div");
  div.classList.add(
    "bg-white",
    "p-4",
    "rounded-2xl",
    "shadow-md",
    "hover:shadow-lg",
    "transition",
    "duration-300"
  );

  const img = document.createElement("img");
  img.src = recipe.image || "https://placehold.co/600x400?text=No+Image";
  img.classList.add("w-full", "h-48", "object-cover", "rounded-xl");

  const h2 = document.createElement("h2");
  h2.textContent = recipe.name;
  h2.classList.add("text-xl", "font-bold", "text-gray-800", "mt-3");

  const h3 = document.createElement("h3");
  h3.textContent = "Difficulty : " + recipe.difficulty;
  h3.classList.add("text-sm", "text-gray-600", "mt-2");

  const h4 = document.createElement("h4");
  h4.textContent = "Prep Time : " +
    (recipe.prepTimeMinutes || recipe.time) + " min";
  h4.classList.add("text-sm", "text-gray-600", "mt-1");

  const h5 = document.createElement("h5");
  h5.textContent = "Cuisine : " + (recipe.cuisine || recipe.cooking);
  h5.classList.add("text-sm", "text-gray-600", "mt-1");

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Supprimer";
  deleteBtn.classList.add(
    "bg-red-500",
    "hover:bg-red-600",
    "text-white",
    "text-sm",
    "font-semibold",
    "px-4",
    "py-2",
    "rounded-lg",
    "mt-4",
    "transition",
    "duration-200"
  );

  deleteBtn.addEventListener("click", () => {
    div.remove();
    updateCounter();
  });

  div.append(img, h2, h3, h4, h5, deleteBtn);

  return div;
}

// Display Recipes
function displayRecipes(recipes) {
  recipesContainer.textContent = "";

  recipes.forEach((recipe) => {
    const card = createRecipeCard(recipe);
    recipesContainer.append(card);
  });

  updateCounter();
}

// Get Recipes
async function fodeBailla() {
  try {
    const response = await API.get("recipes?limit=12");
    const recipes = response.data.recipes;

    displayRecipes(recipes);
  } catch (error) {
    console.log(error);
  }
}

fodeBailla();

// Search Recipes
button.addEventListener("click", async () => {
  try {
    const search = input.value.trim();

    if (!search) {
      fodeBailla();
      return;
    }

    const result = await searchRecipe(search);

    if (result.status === "good") {
      displayRecipes(result.data.recipes);
    }
  } catch (error) {
    console.log(error);
  }
});


async function addrecipe(recipe) {
  try {
    const response = await API.post("recipes/add", recipe);

    return {
      status: "good",
      data: response.data,
    };
  } catch (error) {
    return {
      status: "bad",
      errorMessage: String(error),
    };
  }
}


function numm() {
  form.addEventListener("submit", async (element) => {
    element.preventDefault();

    successMsg.textContent = "";

    const name = document.querySelector("#name").value.trim();
    const cooking = document.querySelector("#cooking").value.trim();
    const difficulty = document.querySelector("#difficulty").value;
    const time = Number(document.querySelector("#time").value);

    const valied = validateRecipe(name, cooking, difficulty, time);

    if (!valied) return;

    const newrecipe = {
      name,
      cooking,
      difficulty,
      time,
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      const result = await addrecipe(newrecipe);

      if (result.status === "bad") {
        successMsg.style.color = "red";
        successMsg.textContent = "Failed to add recipe.";
        console.error(result.errorMessage);
        return;
      }

      const card = createRecipeCard({
        ...result.data,
        cooking,
        time,
      });

      recipesContainer.prepend(card);
      updateCounter();

      successMsg.style.color = "green";
      successMsg.textContent = "Recipe added successfully!";

      form.reset();

    } catch (error) {
      console.error(error);
      successMsg.style.color = "red";
      successMsg.textContent = "Something went wrong.";

    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Add Recipe";
    }
  });
}

numm();
