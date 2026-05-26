import os
import pandas as pd
from sqlalchemy import create_engine, text
from dotenv import load_dotenv
from transform import (
    load_raw, build_dim_patients, build_dim_doctors,
    build_dim_hospitals, build_dim_date, build_facts
)

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '..', '.env'))

DATABASE_URL = os.getenv("DATABASE_URL")

def get_engine():
    engine = create_engine(DATABASE_URL)
    print("✅ Connected to Supabase!")
    return engine

def load_table(df, table_name, engine, id_col):
    cols = [c for c in df.columns if c != id_col]
    df_to_load = df[cols]
    df_to_load.to_sql(
        table_name,
        engine,
        if_exists='append',
        index=False,
        chunksize=500
    )
    print(f"✅ Loaded {len(df_to_load)} rows into {table_name}")

def run():
    print("🔄 Starting ETL load to Supabase...\n")

    engine = get_engine()

    # Clear existing data in correct order
    with engine.connect() as conn:
        conn.execute(text("TRUNCATE fact_billing, fact_visits, dim_date, dim_hospitals, dim_doctors, dim_patients RESTART IDENTITY CASCADE"))
        conn.commit()
        print("🗑️  Cleared existing data\n")

    # Transform
    df = load_raw()
    dim_patients  = build_dim_patients(df)
    dim_doctors   = build_dim_doctors(df)
    dim_hospitals = build_dim_hospitals(df)
    dim_date      = build_dim_date(df)
    fact_visits, fact_billing = build_facts(df, dim_patients, dim_doctors, dim_hospitals, dim_date)

    print("\n📤 Loading into Supabase...\n")

    # Load dimensions first
    load_table(dim_patients,  'dim_patients',  engine, 'patient_id')
    load_table(dim_doctors,   'dim_doctors',   engine, 'doctor_id')
    load_table(dim_hospitals, 'dim_hospitals', engine, 'hospital_id')
    load_table(dim_date,      'dim_date',      engine, 'date_id')

    # Load facts after dimensions
    load_table(fact_visits,   'fact_visits',   engine, 'visit_id')
    load_table(fact_billing,  'fact_billing',  engine, 'billing_id')

    print("\n🎉 ETL complete! All data loaded into Supabase.")

if __name__ == "__main__":
    run()