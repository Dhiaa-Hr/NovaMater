"""
Scale and split Gestational Diabetes cleaned dataset.

This script:
- Loads cleaned Gestational Diabetes data
- Separates features (X) and target (y)
- Splits into train/test sets (80/20)
- Scales numeric features using StandardScaler
- Saves:
  - X_train_scaled.csv, X_test_scaled.csv
  - y_train.csv, y_test.csv
  - scaler.joblib (for future transformations)
"""
import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
import joblib
from collections import Counter
from imblearn.over_sampling import SMOTE


def main():
    root = os.path.dirname(os.path.dirname(__file__))
    
    # Input cleaned data (new dataset)
    cleaned_path = os.path.join(root, 'Data', 'Gestational Diabet prediction', 'cleaned.csv')
    
    # Output directory
    output_dir = os.path.join(root, 'Data', 'Gestational Diabet prediction')
    os.makedirs(output_dir, exist_ok=True)
    
    # Scaler output goes to models/ directory
    models_dir = os.path.join(root, 'models')
    os.makedirs(models_dir, exist_ok=True)
    
    print("Loading cleaned Gestational Diabetes data...")
    df = pd.read_csv(cleaned_path)
    print(f"Shape: {df.shape}")
    print(f"Columns: {list(df.columns)}")
    
    # Separate features and target
    if 'Prediction' not in df.columns:
        raise RuntimeError("Target column 'Prediction' not found")
    
    X = df.drop(columns=['Prediction'])
    y = df['Prediction']
    
    feature_names = list(X.columns)
    print(f"\nFeatures ({len(feature_names)}): {feature_names}")
    print(f"Target shape: {y.shape}")
    print(f"Target distribution:\n{y.value_counts()}")
    print(f"Target ratio: {y.value_counts(normalize=True).round(4).to_dict()}")
    
    # Split into train/test (80/20)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\nTrain set size: {X_train.shape[0]}")
    print(f"Test set size: {X_test.shape[0]}")
    print(f"Train target distribution:\n{y_train.value_counts()}")
    print(f"Test target distribution:\n{y_test.value_counts()}")
    
    # Scale numeric features
    print("\nScaling numeric features...")
    numeric_cols = X_train.select_dtypes(include=[np.number]).columns.tolist()
    
    scaler = StandardScaler()
    X_train_scaled = X_train.copy()
    X_test_scaled = X_test.copy()
    
    X_train_scaled[numeric_cols] = scaler.fit_transform(X_train[numeric_cols])
    X_test_scaled[numeric_cols] = scaler.transform(X_test[numeric_cols])
    
    print(f"Scaled columns: {numeric_cols}")
    
    # Apply SMOTE on the TRAINING set to balance classes
    print("\nApplying SMOTE to training set to balance classes...")
    sm = SMOTE(random_state=42)
    X_train_res, y_train_res = sm.fit_resample(X_train_scaled, y_train)
    print("Resampled train shapes:", X_train_res.shape, y_train_res.shape)
    print("Resampled train distribution:\n", Counter(y_train_res))

    # Save outputs
    train_balanced_path = os.path.join(output_dir, 'train_balanced.csv')
    train_scaled_path = os.path.join(output_dir, 'train_scaled.csv')
    test_scaled_path = os.path.join(output_dir, 'test_scaled.csv')
    scaler_path = os.path.join(models_dir, 'scaler_gestational.joblib')
    feature_list_path = os.path.join(models_dir, 'feature_list_gmd.json')
    
    # Save balanced training set (SMOTE-resampled)
    train_balanced_df = pd.DataFrame(X_train_res, columns=feature_names)
    train_balanced_df['Prediction'] = y_train_res.values
    train_balanced_df.to_csv(train_balanced_path, index=False)
    
    # Save scaled train set (without SMOTE, for reference)
    train_scaled_df = X_train_scaled.copy()
    train_scaled_df['Prediction'] = y_train.values
    train_scaled_df.to_csv(train_scaled_path, index=False)
    
    # Save scaled test set
    test_scaled_df = X_test_scaled.copy()
    test_scaled_df['Prediction'] = y_test.values
    test_scaled_df.to_csv(test_scaled_path, index=False)
    
    # Save scaler
    joblib.dump(scaler, scaler_path)
    
    # Save feature list for the backend
    import json
    with open(feature_list_path, 'w') as f:
        json.dump({"features": feature_names}, f, indent=2)
    
    print("\nSaved:")
    print(f"  - {train_balanced_path}  (SMOTE-balanced train set)")
    print(f"  - {train_scaled_path}  (scaled train set)")
    print(f"  - {test_scaled_path}  (scaled test set)")
    print(f"  - {scaler_path}  (StandardScaler)")
    print(f"  - {feature_list_path}  (feature list for backend)")
    print(f"\nFeature list: {feature_names}")
    print("\nGestational Diabetes dataset is ready for model training!")


if __name__ == '__main__':
    main()
