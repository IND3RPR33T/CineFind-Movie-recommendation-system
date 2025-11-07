import sys
import pickle
import pymongo
import json

# --- Constants ---
MODEL_FILE_NAME = "model.pkl"

# PASTE YOUR FULL MONGO_URI STRING HERE:
MONGO_URI = "mongodb+srv://inderpreet0071322_db_user:Preet%402005@cluster0.g4p7cr3.mongodb.net/sih-mvp?appName=Cluster0"

# --- Helper Function: Get Database Connection ---
def get_db():
    """Connects to MongoDB and returns the database object."""
    try:
        client = pymongo.MongoClient(MONGO_URI)
        db = client.get_database("sih-mvp")
        return db, client
    except Exception as e:
        print(f"FATAL: Could not connect to MongoDB. Error: {e}", file=sys.stderr)
        sys.exit(1)

# --- Main Prediction Logic ---
def get_recommendations(user_id, model):
    """Generates top 10 recommendations for a given user."""

    # 1. Connect to DB
    db, client = get_db()
    items_collection = db.items
    interactions_collection = db.interactions

    # 2. Get list of all item IDs
    try:
        all_item_ids = items_collection.distinct("itemId")
    except Exception as e:
        print(f"Error fetching all item IDs: {e}", file=sys.stderr)
        client.close()
        return []

    # 3. Get list of items the user has *already rated*
    try:
        rated_item_ids = interactions_collection.distinct("itemId", {"userId": user_id})
    except Exception as e:
        print(f"Error fetching rated item IDs: {e}", file=sys.stderr)
        client.close()
        return []

    # 4. Create "candidate list" (all items - rated items)
    candidate_item_ids = list(set(all_item_ids) - set(rated_item_ids))

    if not candidate_item_ids:
        print(f"No candidate items found for user {user_id}.", file=sys.stderr)
        client.close()
        return []

    # 5. Loop through candidates and get predictions
    print(f"Generating predictions for {len(candidate_item_ids)} items...", file=sys.stderr)
    predictions = []
    for item_id in candidate_item_ids:
        # model.predict() returns a Prediction object
        prediction = model.predict(uid=user_id, iid=item_id)
        predictions.append((item_id, prediction.est)) # (itemId, estimated_rating)

    # 6. Sort by estimated rating (highest first)
    predictions.sort(key=lambda x: x[1], reverse=True)

    # 7. Get the top 10 item IDs
    top_10_item_ids = [item_id for item_id, score in predictions[:10]]

    client.close()
    return top_10_item_ids

# --- Script Execution ---
if __name__ == "__main__":
    # 1. Check for command-line argument
    if len(sys.argv) < 2:
        print("Error: Missing userId.", file=sys.stderr)
        print("Usage: python predict.py <userId>", file=sys.stderr)
        sys.exit(1)

    user_id_to_predict = sys.argv[1]

    # 2. Load the trained model
    try:
        with open(MODEL_FILE_NAME, 'rb') as f:
            model = pickle.load(f)
    except FileNotFoundError:
        print(f"FATAL: Model file not found: {MODEL_FILE_NAME}", file=sys.stderr)
        print("Please run train.py first.", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"Error loading model: {e}", file=sys.stderr)
        sys.exit(1)

    print(f"Model {MODEL_FILE_NAME} loaded.", file=sys.stderr)

    # 3. Get recommendations
    recommendations = get_recommendations(user_id_to_predict, model)

    # 4. Print the result as a JSON string to *stdout*
    # This is the *only* thing Node.js will capture
    print(json.dumps(recommendations))