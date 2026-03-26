import pandas as pd
import numpy as np
from sklearn.preprocessing import LabelEncoder
import os

def preprocess_risk_data(file_path, output_path):
    """
    Preprocessing for Risk Database:
    - Handle missing values (impute numerical with mean, categorical with mode)
    - Remove duplicates
    - Encode categorical variables
    """
    print(f"Processing {file_path}...")
    if not os.path.exists(file_path):
        print(f"Error: {file_path} not found.")
        return

    df = pd.read_csv(file_path)
    print(f"Original shape: {df.shape}")
    print("Missing values before cleaning:\n", df.isnull().sum())

    # 1. Handle Missing Values
    # Impute numerical columns with mean
    numerical_cols = df.select_dtypes(include=['float64', 'int64']).columns
    for col in numerical_cols:
        if df[col].isnull().any():
            df[col] = df[col].fillna(df[col].mean())

    # Impute categorical columns with mode
    categorical_cols = df.select_dtypes(include=['object']).columns
    for col in categorical_cols:
        if df[col].isnull().any():
            df[col] = df[col].fillna(df[col].mode()[0])

    # 2. Remove duplicates
    df.drop_duplicates(inplace=True)

    print(f"After cleaning shape: {df.shape}")
    print("Missing values after cleaning:\n", df.isnull().sum())

    # 3. Encode Categorical Variables
    if 'Risk Level' in df.columns:
        print("\nEncoding 'Risk Level' column...")
        le = LabelEncoder()
        df['Risk Level'] = le.fit_transform(df['Risk Level'])
        print(f"Risk Level encoding: {dict(zip(le.classes_, le.transform(le.classes_)))}")

    print(f"\nFinal shape: {df.shape}")
    print(f"Data types:\n{df.dtypes}")
    print(f"\nFirst few rows:\n{df.head()}")
    
    # Save cleaned data
    df.to_csv(output_path, index=False)
    print(f"\nSaved cleaned data to {output_path}\n")

def preprocess_gestational_data(file_path, output_path):
    """
    Preprocessing for Gestational Diabetes (new dataset: gdm_excel_data.csv):
    - Drop 'Case Number' (identifier column)
    - Rename columns for consistency
    - Handle missing values (impute numerical with mean)
    - Remove duplicates
    """
    print(f"Processing {file_path}...")
    if not os.path.exists(file_path):
        print(f"Error: {file_path} not found.")
        return

    df = pd.read_csv(file_path)
    print(f"Original shape: {df.shape}")

    # 0. Drop identifier column
    if 'Case Number' in df.columns:
        df.drop(columns=['Case Number'], inplace=True)
        print("Dropped 'Case Number' column.")

    # Rename columns for consistency (snake_case-friendly, cleaner names)
    rename_map = {
        'No of Pregnancy': 'No_of_Pregnancy',
        'Gestation in previous Pregnancy': 'Gestation_in_previous_Pregnancy',
        'Family History': 'Family_History',
        'unexplained prenetal loss': 'Unexplained_Prenatal_Loss',
        'Large Child or Birth Default': 'Large_Child_or_Birth_Defect',
        'Sys BP': 'Sys_BP',
        'Dia BP': 'Dia_BP',
        'Sedentary Lifestyle': 'Sedentary_Lifestyle',
        'Class Label(GDM /Non GDM)': 'Prediction',
    }
    df.rename(columns=rename_map, inplace=True)
    print(f"Renamed columns: {list(df.columns)}")

    print("Missing values before cleaning:\n", df.isnull().sum())
    
    # 1. Handle Missing Values — impute numerical columns with mean
    numerical_cols = df.select_dtypes(include=['float64', 'int64']).columns
    for col in numerical_cols:
        if df[col].isnull().any():
            mean_val = df[col].mean()
            df[col] = df[col].fillna(mean_val)
            print(f"  Imputed '{col}' with mean = {mean_val:.2f}")
    
    # 2. Remove duplicates
    before = len(df)
    df.drop_duplicates(inplace=True)
    after = len(df)
    print(f"Removed {before - after} duplicates.")
    
    print(f"After cleaning shape: {df.shape}")
    print("Missing values after cleaning:\n", df.isnull().sum())

    print(f"\nFinal shape: {df.shape}")
    print(f"Data types:\n{df.dtypes}")
    print(f"\nTarget distribution:\n{df['Prediction'].value_counts()}")
    print(f"\nFirst few rows:\n{df.head()}")

    # Save cleaned data
    df.to_csv(output_path, index=False)
    print(f"\nSaved cleaned data to {output_path}\n")

if __name__ == "__main__":
    base_dir = r"c:\Users\Ana\Memoire\Data"
    
    # Process Risk Database
    risk_file = os.path.join(base_dir, "Risk prediction", "Risk_Database.csv")
    risk_output = os.path.join(base_dir, "Risk prediction", "Risk_Database_cleaned.csv")
    preprocess_risk_data(risk_file, risk_output)

    # Process Gestational Diabetes (new dataset)
    gest_file = os.path.join(base_dir, "Gestational Diabet prediction", "gdm_excel_data.csv")
    gest_output = os.path.join(base_dir, "Gestational Diabet prediction", "cleaned.csv")
    preprocess_gestational_data(gest_file, gest_output)
    
    print("="*60)
    print("CLEANING COMPLETE!")
    print("="*60)
    print("Output files:")
    print(f"1. {risk_output}")
    print(f"2. {gest_output}")
    print("\nBoth datasets are now cleaned and ready for preprocessing!")
