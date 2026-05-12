// The model folder contains the files exported by Teachable Machine.
const MODEL_URL = "./model/";

const imageInput = document.getElementById("imageInput");
const previewImage = document.getElementById("previewImage");
const statusText = document.getElementById("statusText");
const topPrediction = document.getElementById("topPrediction");
const confidenceText = document.getElementById("confidenceText");
const predictionList = document.getElementById("predictionList");

let model;
let selectedFile;
let modelIsReady = false;
let modelLoadFailed = false;

async function loadModel() {
  if (!window.tmImage) {
    throw new Error("Teachable Machine library did not load.");
  }

  const modelPath = MODEL_URL + "model.json";
  const metadataPath = MODEL_URL + "metadata.json";

  model = await tmImage.load(modelPath, metadataPath);
  modelIsReady = true;

  statusText.textContent = "Model ready";

  if (selectedFile) {
    showUploadedImage(selectedFile);
  }
}

async function predictPokemon() {
  if (modelLoadFailed) {
    statusText.textContent = "AI libraries are not loaded.";
    confidenceText.textContent = "Connect to the internet, refresh the page, then upload again.";
    return;
  }

  if (!modelIsReady) {
    statusText.textContent = "Model is still loading. Prediction will start soon...";
    return;
  }

  statusText.textContent = "Predicting...";

  try {
    const predictions = await model.predict(previewImage, false);

    predictions.sort((a, b) => b.probability - a.probability);

    const bestGuess = predictions[0];
    const percent = Math.round(bestGuess.probability * 100);

    topPrediction.textContent = bestGuess.className;
    confidenceText.textContent = `Confidence: ${percent}%`;
    statusText.textContent = "Prediction complete";

    showAllPredictions(predictions);
  } catch (error) {
    console.error(error);
    statusText.textContent = "Prediction failed. Try a smaller image.";
  }
}

function showAllPredictions(predictions) {
  predictionList.innerHTML = "";

  predictions.forEach((prediction) => {
    const percent = Math.round(prediction.probability * 100);

    const row = document.createElement("div");
    row.className = "prediction-row";

    row.innerHTML = `
      <div class="prediction-name">
        <span>${prediction.className}</span>
        <span>${percent}%</span>
      </div>
      <div class="bar">
        <div class="bar-fill" style="width: ${percent}%"></div>
      </div>
    `;

    predictionList.appendChild(row);
  });
}

function showUploadedImage(file) {
  const imageURL = URL.createObjectURL(file);

  previewImage.src = imageURL;
  previewImage.style.display = "block";

  previewImage.onload = () => {
    predictPokemon();
    URL.revokeObjectURL(imageURL);
  };
}

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (!file) {
    return;
  }

  selectedFile = file;
  showUploadedImage(file);
});

loadModel().catch((error) => {
  console.error(error);
  modelLoadFailed = true;
  statusText.textContent = "AI libraries need internet";
  topPrediction.textContent = "Waiting for an image";
  confidenceText.textContent = "Turn on internet, refresh this page, then upload a Pokemon image.";
});
