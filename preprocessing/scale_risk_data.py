"""
Scale and split Risk Database cleaned dataset.

This script:
- Loads cleaned Risk Database data
- Separates features (X) and target (y, which is 'Risk Level')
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


def main():
    root = os.path.dirname(os.path.dirname(__file__))
    
    # Input cleaned data
    cleaned_path = os.path.join(root, 'Data', 'Risk prediction', 'Risk_Database_cleaned.csv')
    
    # Output directory
    output_dir = os.path.join(root, 'Data', 'Risk prediction')
    os.makedirs(output_dir, exist_ok=True)
    
    print("Loading cleaned Risk Database data...")
    df = pd.read_csv(cleaned_path)
    print(f"Shape: {df.shape}")
    
    # Separate features and target
    if 'Risk Level' not in df.columns:
        raise RuntimeError("Target column 'Risk Level' not found")
    
    X = df.drop(columns=['Risk Level'])
    y = df['Risk Level']
    
    print(f"Features shape: {X.shape}")
    print(f"Target shape: {y.shape}")
    print(f"Target distribution:\n{y.value_counts()}")
    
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
    
    # Save outputs
    X_train_path = os.path.join(output_dir, 'X_train_scaled.csv')
    X_test_path = os.path.join(output_dir, 'X_test_scaled.csv')
    y_train_path = os.path.join(output_dir, 'y_train.csv')
    y_test_path = os.path.join(output_dir, 'y_test.csv')
    scaler_path = os.path.join(output_dir, 'scaler_risk.joblib')
    
    X_train_scaled.to_csv(X_train_path, index=False)
    X_test_scaled.to_csv(X_test_path, index=False)
    y_train.to_csv(y_train_path, index=False)
    y_test.to_csv(y_test_path, index=False)
    joblib.dump(scaler, scaler_path)
    
    print("\nSaved:")
    print(f"  - {X_train_path}")
    print(f"  - {X_test_path}")
    print(f"  - {y_train_path}")
    print(f"  - {y_test_path}")
    print(f"  - {scaler_path}")
    print("\nRisk Database is ready for model training!")


if __name__ == '__main__':
    main()
