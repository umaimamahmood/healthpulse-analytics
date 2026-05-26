import pandas as pd
import os
from datetime import datetime

RAW_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'healthcare_dataset.csv')

def load_raw():
    df = pd.read_csv(RAW_PATH)
    df.columns = [c.strip().lower().replace(' ', '_') for c in df.columns]
    return df

def build_dim_patients(df):
    patients = df[['name', 'age', 'gender', 'blood_type']].drop_duplicates().reset_index(drop=True)
    patients.columns = ['name', 'age', 'gender', 'blood_type']
    patients['patient_id'] = patients.index + 1
    print(f"✅ dim_patients: {len(patients)} rows")
    return patients

def build_dim_doctors(df):
    doctors = df[['doctor', 'medical_condition']].drop_duplicates().reset_index(drop=True)
    doctors.columns = ['doctor_name', 'department']
    doctors['doctor_id'] = doctors.index + 1
    print(f"✅ dim_doctors: {len(doctors)} rows")
    return doctors

def build_dim_hospitals(df):
    hospitals = df[['hospital']].drop_duplicates().reset_index(drop=True)
    hospitals.columns = ['hospital_name']
    hospitals['hospital_id'] = hospitals.index + 1
    print(f"✅ dim_hospitals: {len(hospitals)} rows")
    return hospitals

def build_dim_date(df):
    dates = pd.concat([
        pd.to_datetime(df['date_of_admission']),
        pd.to_datetime(df['discharge_date'])
    ]).drop_duplicates().reset_index(drop=True)

    dim_date = pd.DataFrame()
    dim_date['full_date'] = dates
    dim_date['day'] = dates.dt.day
    dim_date['month'] = dates.dt.month
    dim_date['month_name'] = dates.dt.strftime('%B')
    dim_date['quarter'] = dates.dt.quarter
    dim_date['year'] = dates.dt.year
    dim_date['day_of_week'] = dates.dt.strftime('%A')
    dim_date['is_weekend'] = dates.dt.dayofweek >= 5
    dim_date['date_id'] = dim_date.index + 1
    dim_date = dim_date.drop_duplicates(subset='full_date').reset_index(drop=True)
    print(f"✅ dim_date: {len(dim_date)} rows")
    return dim_date

def build_facts(df, dim_patients, dim_doctors, dim_hospitals, dim_date):
    merged = df.copy()
    merged.columns = [c.strip().lower().replace(' ', '_') for c in merged.columns]

    # Map foreign keys
    merged = merged.merge(dim_patients[['patient_id', 'name']], left_on='name', right_on='name', how='left')
    merged = merged.merge(dim_doctors[['doctor_id', 'doctor_name']], left_on='doctor', right_on='doctor_name', how='left')
    merged = merged.merge(dim_hospitals[['hospital_id', 'hospital_name']], left_on='hospital', right_on='hospital_name', how='left')

    dim_date['full_date'] = pd.to_datetime(dim_date['full_date'])
    merged['date_of_admission'] = pd.to_datetime(merged['date_of_admission'])
    merged['discharge_date'] = pd.to_datetime(merged['discharge_date'])

    merged = merged.merge(dim_date[['date_id', 'full_date']], left_on='date_of_admission', right_on='full_date', how='left').rename(columns={'date_id': 'admission_date_id'})
    merged = merged.merge(dim_date[['date_id', 'full_date']], left_on='discharge_date', right_on='full_date', how='left').rename(columns={'date_id': 'discharge_date_id'})

    merged['length_of_stay_days'] = (merged['discharge_date'] - merged['date_of_admission']).dt.days

    fact_visits = merged[[
        'patient_id', 'doctor_id', 'hospital_id',
        'admission_date_id', 'discharge_date_id',
        'medical_condition', 'admission_type', 'room_number',
        'medication', 'test_results', 'length_of_stay_days'
    ]].reset_index(drop=True)
    fact_visits['visit_id'] = fact_visits.index + 1
    print(f"✅ fact_visits: {len(fact_visits)} rows")

    fact_billing = merged[[
        'patient_id', 'insurance_provider', 'billing_amount'
    ]].reset_index(drop=True)
    fact_billing['visit_id'] = fact_visits['visit_id']
    fact_billing['billing_id'] = fact_billing.index + 1
    print(f"✅ fact_billing: {len(fact_billing)} rows")

    return fact_visits, fact_billing

if __name__ == "__main__":
    print("🔄 Starting transformation...")
    df = load_raw()
    dim_patients = build_dim_patients(df)
    dim_doctors  = build_dim_doctors(df)
    dim_hospitals = build_dim_hospitals(df)
    dim_date     = build_dim_date(df)
    fact_visits, fact_billing = build_facts(df, dim_patients, dim_doctors, dim_hospitals, dim_date)
    print("\n🎉 Transformation complete!")