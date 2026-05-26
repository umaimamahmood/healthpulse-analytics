import pandas as pd
import os

# Load the raw Kaggle dataset
RAW_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'healthcare_dataset.csv')

def load_raw_data():
    df = pd.read_csv(RAW_PATH)
    print(f"✅ Loaded {len(df)} rows from raw dataset")
    print(f"Columns: {list(df.columns)}")
    return df

if __name__ == "__main__":
    df = load_raw_data()
    print(df.head())