# Related Open-Source Projects & Repositories

This document compiles a list of related open-source projects across GitHub and other platforms that align with the goals of the **Shodenza** project: Plant disease detection, Crop yield prediction, Weather forecasting, and Medicinal Herb identification. Reviewing these repositories can provide valuable insights into model architectures, dataset handling, and deployment strategies.

## 1. Plant Disease Detection (Computer Vision)
These projects focus on identifying diseases in plants using deep learning (CNNs, ViTs) from leaf images.

*   **[spMohanty/PlantVillage-Dataset](https://github.com/spMohanty/PlantVillage-Dataset)**
    *   **Description:** This is the underlying work for the famous PlantVillage dataset. It contains early baselines for classifying plant diseases using Deep Learning architectures (AlexNet, GoogLeNet).
    *   **Tech Stack:** Python, TensorFlow/Keras, Caffe.
*   **[pratikkayal/PlantDoc-Dataset](https://github.com/pratikkayal/PlantDoc-Dataset)**
    *   **Description:** A comprehensive dataset and methodology for Visual Plant Disease Detection. This repository provides foundational models and benchmarks.
    *   **Tech Stack:** Python, Deep Learning.
*   **[imskr/Plant_Disease_Detection](https://github.com/imskr/Plant_Disease_Detection)**
    *   **Description:** A complete pipeline featuring a web application and a deep learning model for classifying leaf diseases. Great reference for deploying ML models quickly.
    *   **Tech Stack:** Python, PyTorch/TensorFlow, Web UI.

## 2. Crop Yield Production Prediction
These projects utilize historical data, weather, fertilizer/pesticides, and soil conditions to predict agricultural yield.

*   **[Gladiator07/Harvestify](https://github.com/Gladiator07/Harvestify)**
    *   **Description:** Harvestify is an ML-based web application that recommends the best crop to grow, fertilizers to use, and predicts crop yield based on environmental variables. An excellent architectural reference for combining tabular ML with web interfaces.
    *   **Tech Stack:** Python, Flask, Scikit-learn, Random Forest/XGBoost.
*   **[JiaxuanYou/crop_yield_prediction](https://github.com/JiaxuanYou/crop_yield_prediction)**
    *   **Description:** A well-known machine learning project for Crop Yield Prediction using Deep Learning, utilizing Gaussian processes and LSTM/CNN structures over environmental data.
    *   **Tech Stack:** Python, PyTorch, Pandas.

## 3. Agricultural Weather Prediction
These projects focus on weather forecasting specifically tailored for agricultural use cases, utilizing remote sensing and IoT.

*   **[microsoft/FarmVibes.AI](https://github.com/microsoft/farmvibes-ai)**
    *   **Description:** A massive, enterprise-grade open-source project by Microsoft focusing on sustainable agriculture. It includes pipelines for weather prediction, yield estimation, and farm management using satellite imagery, IoT sensor data, and ML. *Highly recommended for learning enterprise IoT simulation.*
    *   **Tech Stack:** Python, Kubernetes, Geospatial tools (GDAL), Deep Learning.
*   **[openmeteo/open-meteo](https://github.com/open-meteo/open-meteo)**
    *   **Description:** While not strictly an ML forecasting *training* repo, Open-Meteo is an open-source weather API that aggregates global weather forecasts. It's the standard for feeding live current and historical weather data into ML models.

## 4. Medicinal Plant / Herb Detection (Computer Vision)
Projects focused specifically on the identification of Ayurvedic and medicinal plants, which usually involve fine-grained visual categorization.

*   **[Logeshwaran-KS/Medicinal-Plants-Detection-Using-Deep-Learning](https://github.com/Logeshwaran-KS/Medicinal-Plants-Detection-Using-Deep-Learning)**
    *   **Description:** A research-oriented repository utilizing the Xception architecture to identify various Indian medicinal plants based on leaf imagery.
    *   **Tech Stack:** Python, TensorFlow, Keras.
*   **[Its-YashSoni/Medicinal-Plant-Identification](https://github.com/Its-YashSoni/Medicinal-Plant-Identification)**
    *   **Description:** AI-powered Medicinal Plant Identification utilizing machine learning for quick and accurate recognition of plant leaves.
    *   **Tech Stack:** Python, Deep Learning.

---

## 5. End-to-End Blockchain & Agriculture Supply Chain Projects
Since Shodenza is more than just AI—it's a comprehensive platform tracking herbs using Next.js, IoT, and Blockchain (Hardhat/Solidity)—these repositories align perfectly with your backend infrastructure and smart contract needs.

*   **[kerala-blockchain-academy/AgroChain](https://github.com/kerala-blockchain-academy/AgroChain)**
    *   **Description:** An agricultural supply chain DApp built for tracking farm products. It offers end-to-end traceability and demonstrates supply chain smart contracts perfectly align with EVM setups.
    *   **Tech Stack:** Solidity, Truffle/Hardhat, React, Web3.js.
    *   **Relevance:** Blueprint for structuring your `HerbChain.sol` smart contracts.
*   **[parikshith078/supply_chain](https://github.com/parikshith078/supply_chain)**
    *   **Description:** Blockchain-based supply chain tracking software specifically for agricultural products. Shows how to track goods across transit states.
    *   **Relevance:** Secure tracking of IoT hardware checkpoints mapping to blockchain records.
*   **[Vechain/Thor](https://github.com/vechain/thor)**
    *   **Description:** The leading enterprise blockchain for supply chain management. While you are using local EVM/viem, looking at VeChain’s open-source repositories and case studies provides the industry standard for how real-world logistics (quality control, tampering) are verified chronologically.

## 6. Real-time IoT & Edge AI for Agriculture
These projects bridge the gap between your physical sensor models (Shodenza IoT Simulator) and the web app dashboard.

*   **[microsoft/FarmVibes.AI](https://github.com/microsoft/farmvibes-ai)**
    *   **Description:** A massive, enterprise-grade open-source project by Microsoft focusing on sustainable agriculture. It includes pipelines for weather prediction, yield estimation and farm management using satellite imagery, IoT sensor data and ML.
    *   **Tech Stack:** Python, Kubernetes, Geospatial tools (GDAL), Deep Learning.
    *   **Relevance:** *Highly recommended for learning enterprise IoT simulation and weather routing.*
*   **[open-meteo/open-meteo](https://github.com/openmeteo/open-meteo)**
    *   **Description:** Open-Meteo is an open-source weather API that aggregates global weather forecasts. Since you already integrate Open-Meteo in Shodenza, looking at their GitHub can help you build local caching layers for latency optimization.

## 7. Cutting-Edge Frameworks to Consider for Shodenza
Instead of starting from zero for every module, the Shodenza platform should leverage these modern AI/Web frameworks:

*   **[ultralytics/ultralytics (YOLOv8 & YOLOv11)](https://github.com/ultralytics/ultralytics)**
    *   **Why use it?** If you want your app to scan the plant live through the camera in real-time (drawing boxes around the leaf or diseased areas), this is the fastest, most state-of-the-art framework.
*   **[huggingface/transformers](https://github.com/huggingface/transformers)**
    *   **Why use it?** For utilizing Vision Transformers (ViT). ViTs often outperform CNNs on highly complex datasets (like distinguishing between 300+ visually similar green herbs).

## Recommended Engineering Strategy for Shodenza
Since your project requires multiple highly specific tasks ranging from AI to Smart Contracts, do not try to fork and copy one single repository. Instead:

1. **Backend / Traceability:** Analyze Ethereum/Hardhat based supply chain schemas (like AgriChain examples) to refine your `contracts/` and Drizzle-Neon PostgreSQL schemas.
2. **Web / Yield:** Use **Harvestify's** architectural approach for connecting tabular ML scripts with your Next.js Route Handlers.
3. **IoT & Weather:** Adapt **Microsoft FarmVibes'** methodology for structuring, caching, and securely scaling your weather & IoT simulation endpoints.
4. **Computer Vision:** Build a custom **PyTorch / Vision Transformer** model inspired by the *Plant Disease* repositories, trained specifically on the massive Indian Herb datasets outlined in `DATASETS_AND_PLAN.md`.
