# Shodenza-v2 Machine Learning Pipeline and Dataset Plan

This document outlines the best available datasets online to train a custom deep learning model for evaluating images to detect Plant Diseases, Herbs (300+ species), and identifying their properties, as well as structured data models for predicting Crop/Herb Yield and Weather.

## 1. Datasets for Training

### A. Herb Image Recognition (300+ Species) & Properties
To recognize 300+ different herbs, a combined dataset approach is required because most curated datasets cap around 100-200 species.

1. **MED 117 (Mendeley Data/PMC)**
   - **Content:** Leaf samples of 117 medicinal species from India (~77,500 image frames).
   - **Link:** Mendeley Data/NIH PMC
2. **VNPlant-200 Dataset**
   - **Content:** 200 distinct categories of medicinal plants with 17,973 images.
   - **Link:** ResearchGate / GitHub
3. **Indian Medicinal Plant Image Dataset (Kaggle)**
   - **Content:** Images of 80 distinct Indian leaf varieties known for medicinal properties.
   - **Link:** [Kaggle Dataset](https://www.kaggle.com/)
4. **OpenPlant Database**
   - **Content:** 1,167 plant species (includes medicinal) with >600k images.
5. **Properties Data:**
   - **Amidha Ayurveda Herb Database (Figshare):** JSON dataset of over 700 Ayurvedic herbs including therapeutic properties, Rasas, Dosha effects.
   - **IMPPAT (Indian Medicinal Plants, Phytochemistry And Therapeutics):** Database of 1,742 Indian plants, 9,596 Phytochemicals, and 1,124 Therapeutic uses.

### B. Disease Detection (Plants & Herbs)
1. **New Plant Diseases Dataset (Augmented)**
   - **Content:** 87K+ RGB images of healthy and diseased crop leaves across 38 different classes.
   - **Link:** [Kaggle Dataset](https://www.kaggle.com/datasets/vipoooool/new-plant-diseases-dataset)
2. **PlantVillage Dataset**
   - **Content:** 50,000+ images of 14 crops and 38 disease classes.

### C. Yield Production Prediction & Weather Prediction
1. **Agricultural Crop Yield in Indian States Dataset (1997-2020)**
   - **Content:** Crop types, crop years, seasons, states, area, production, annual rainfall, fertilizer & pesticide usage.
   - **Link:** [Kaggle Dataset](https://www.kaggle.com/)
2. **Agriculture Crop Yield (1 Million Samples)**
   - **Content:** Region, soil type, crop type, rainfall, temp, fertilizers, weather conditions, and yield.
   - **Link:** [Kaggle Dataset](https://www.kaggle.com/)

---

## 2. Machine Learning Architecture Plan

Due to the fundamental difference in input data types, you cannot use a single AI model for all these tasks. You need a **Multi-Model Pipeline System**:

1. **Vision Subsystem (Images -> Disease / Species / Properties):**
   - A CNN (e.g., ResNet50, EfficientNet, or ConvNeXt) or a Vision Transformer (ViT) fine-tuned on the merged Herb + Disease datasets.
   - **Output:** Predicted Class (e.g., "Tulsi - Healthy", "Neem - Fungal Infection").
   - **Post-processing:** The predicted class is used as a key to look up properties from the `Amidha Ayurveda Herb Database` JSON.
2. **Yield & Weather Subsystem (Sensor/Tabular Data -> Numbers):**
   - A Gradient Boosting Model (e.g., XGBoost, LightGBM) or an LSTM/Transformer for time-series.
   - Takes in soil data, current weather, and region.
   - **Output:** Predicted Yield (tons/ha) and incoming Weather forecasting.

## 3. How to Train Your Custom Model
In this `ml_pipeline` folder, two training scripts are provided.
- `train_vision_model.py`: For training the CNN on herb and disease images.
- `train_yield_model.py`: For training XGBoost on CSV data for yield and weather impacts.

### Setup Instructions
Open a new terminal and run:
```bash
cd ml_pipeline
python -m venv venv
venv\Scripts\activate   # For Windows
pip install -r requirements.txt
```
Then download your datasets into a structured `data/` folder and run the training scripts.
