import sys
import pickle
import json

MODEL_FILE_NAME = "model.pkl"
TOP_K = 10 # Number of related movies to find

if __name__ == "__main__":
    # 1. Check for command-line argument
    if len(sys.argv) < 2:
        print("Error: Missing itemId.", file=sys.stderr)
        print("Usage: python neighbors.py <itemId>", file=sys.stderr)
        sys.exit(1)
        
    item_id_to_find = sys.argv[1]

    # 2. Load the trained model
    try:
        with open(MODEL_FILE_NAME, 'rb') as f:
            # The model was saved as a (algo, trainset) tuple
            # If you only saved `algo`, you'll need to retrain and save both
            # For now, let's assume you saved `algo`
            model = pickle.load(f)
    except FileNotFoundError:
        print(f"FATAL: Model file not found: {MODEL_FILE_NAME}", file=sys.stderr)
        sys.exit(1)
    except Exception as e:
        print(f"Error loading model: {e}", file=sys.stderr)
        sys.exit(1)

    print(f"Model {MODEL_FILE_NAME} loaded.", file=sys.stderr)

    try:
        # 3. Convert the raw item ID (e.g., "56") to the model's inner ID
        item_inner_id = model.trainset.to_inner_iid(item_id_to_find)
        
        # 4. Get the K nearest neighbors (as inner IDs)
        neighbor_inner_ids = model.get_neighbors(item_inner_id, k=TOP_K)
        
        # 5. Convert the inner IDs back to raw item IDs
        neighbor_raw_ids = [model.trainset.to_raw_iid(inner_id) for inner_id in neighbor_inner_ids]
        
        # 6. Print the result as a JSON string
        print(json.dumps(neighbor_raw_ids))
        
    except ValueError:
        # This happens if the movie (e.g., a new one) wasn't in the training set
        print(f"Error: ItemID {item_id_to_find} not found in training set.", file=sys.stderr)
        print(json.dumps([])) # Print empty array
    except Exception as e:
        print(f"Error finding neighbors: {e}", file=sys.stderr)
        print(json.dumps([])) # Print empty array