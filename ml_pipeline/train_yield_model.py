import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import mean_squared_error, r2_score
import xgboost as xgb
import joblib

# -------------------------------------------------------------------
# Configuration
# -------------------------------------------------------------------
# You should place your csv file combined from the Kaggle dataset here.
# Features should include: Rainfall, Temperature, SoilType, Fertilizer, CropType, etc.
# Target: Yield (tons/ha)
DATA_PATH = './data/crop_yield_data.csv'

def train_yield_predictor():
    print("Loading tabular dataset...")
    try:
        df = pd.read_csv(DATA_PATH)
    except FileNotFoundError:
        print(f"Error: Could not find {DATA_PATH}. Please download the dataset as instructed in DATASETS_AND_PLAN.md.")
        return

    print(df.head())

    # -------------------------------------------------------------------
    # Preprocessing
    # -------------------------------------------------------------------
    # Assuming columns: ['State', 'CropType', 'Season', 'Rainfall_mm', 'Temp_C', 'Fertilizer_kg', 'Yield_tons_ha']
    # Select categorical variables for encoding
    categorical_cols = df.select_dtypes(include=['object']).columns.tolist()

    label_encoders = {}
    for col in categorical_cols:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col].astype(str))
        label_encoders[col] = le

    # Save label encoders to inverse transform inputs during prediction
    joblib.dump(label_encoders, 'label_encoders.pkl')

    X = df.drop('Yield_tons_ha', axis=1)
    y = df['Yield_tons_ha']

    # Train-test split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Scaling
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    joblib.dump(scaler, 'scaler.pkl')

    # -------------------------------------------------------------------
    # Model Training (XGBoost Regressor)
    # -------------------------------------------------------------------
    print("Training XGBoost Yield Prediction Model...")
    model = xgb.XGBRegressor(
        objective='reg:squarederror',
        n_estimators=200,
        learning_rate=0.05,
        max_depth=6,
        random_state=42
    )

    model.fit(X_train_scaled, y_train)

    # -------------------------------------------------------------------
    # Evaluation
    # -------------------------------------------------------------------
    print("Evaluating Model...")
    predictions = model.predict(X_test_scaled)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    r2 = r2_score(y_test, predictions)

    print(f"RMSE: {rmse:.4f}")
    print(f"R-squared: {r2:.4f}")

    # Save model
    model.save_model("shodenza_yield_model.json")
    print("Yield predictor training complete. Model saved as shodenza_yield_model.json.")

if __name__ == '__main__':
    train_yield_predictor()
