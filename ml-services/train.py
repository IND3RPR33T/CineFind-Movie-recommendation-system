import os
import pickle
import pymongo
import pandas as pd
from surprise import Dataset, Reader, SVD

# --- Database Connection ---
# We need the same connection string from your Node.js .env file
# For speed, we'll just paste it here.
# ⚠️ Remember to use the URL-encoded version of your password (%40)

# PASTE YOUR FULL MONGO_URI STRING HERE:
MONGO_URI = "mongodb+srv://inderpreet0071322_db_user:Preet%402005@cluster0.g4p7cr3.mongodb.net/sih-mvp?appName=Cluster0"

MODEL_FILE_NAME = "model.pkl"

def train_model():
    print("Connecting to MongoDB...")
    try:
        client = pymongo.MongoClient(MONGO_URI)
        db = client.get_database("sih-mvp")
        interactions_collection = db.interactions
    except Exception as e:
        print(f"FATAL: Could not connect to MongoDB. Error: {e}")
        return

    print("Fetching interactions from database...")
    # Fetch all interactions
    interactions = list(interactions_collection.find({}, {
        '_id': 0, # Exclude the default _id
        'userId': 1,
        'itemId': 1,
        'rating': 1
    }))

    if not interactions:
        print("FATAL: No interactions found in the database. Did the seed script run?")
        return

    print(f"Fetched {len(interactions)} interactions.")

    # --- Train the SVD Model ---

    # 1. Load data into a pandas DataFrame
    df = pd.DataFrame(interactions)

    # 2. Define a 'Reader' for surprise, specifying the rating scale (1-5)
    reader = Reader(rating_scale=(1, 5))

    # 3. Load the DataFrame into a surprise 'Dataset'
    data = Dataset.load_from_df(df[['userId', 'itemId', 'rating']], reader)

    # 4. Build the "full trainset" (all the data)
    trainset = data.build_full_trainset()

    print("Training SVD model... (This may take a minute)")

    # 5. Initialize and train the SVD algorithm
    # SVD is a classic matrix factorization algorithm
    algo = SVD()
    algo.fit(trainset)

    print("Model training complete.")

    # --- Save the Model ---

    # 6. Save the trained model to a file using pickle
    print(f"Saving model to {MODEL_FILE_NAME}...")
    with open(MODEL_FILE_NAME, 'wb') as f:
        pickle.dump(algo, f)

    print(f"✅ Model successfully trained and saved as {MODEL_FILE_NAME}")

    client.close()


# Run the function
if __name__ == '__main__':
    train_model()