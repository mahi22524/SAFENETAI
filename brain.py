from sentence_transformers import SentenceTransformer, util
from context_data import SCENARIOS
import torch

class CyberBrain:
    def __init__(self):
        # Using a lightweight, fast model
        print("Loading AI model...")
        self.model = SentenceTransformer('all-MiniLM-L6-v2')
        self.scenarios = SCENARIOS
        
        # Pre-compute embeddings for all pattern sentences
        self.patterns = []
        self.scenario_map = []
        
        for i, scenario in enumerate(self.scenarios):
            for pattern in scenario['patterns']:
                self.patterns.append(pattern)
                self.scenario_map.append(i)
        
        self.pattern_embeddings = self.model.encode(self.patterns, convert_to_tensor=True)
        print("AI Brain Ready.")

    def find_match(self, user_query, threshold=0.4):
        query_embedding = self.model.encode(user_query, convert_to_tensor=True)
        
        # Compute cosine similarity
        cos_scores = util.cos_sim(query_embedding, self.pattern_embeddings)[0]
        
        # Get the best match
        best_score, best_idx = torch.max(cos_scores, dim=0)
        
        if best_score >= threshold:
            scenario_idx = self.scenario_map[best_idx]
            return {
                "success": True,
                "score": float(best_score),
                "data": self.scenarios[scenario_idx]
            }
        else:
            return {
                "success": False,
                "score": float(best_score),
                "message": "I understand this may be stressful. Don’t worry — I am here to help you. Could you please provide a few more details about what happened?"
            }

# Singleton instance
brain = None

def get_brain():
    global brain
    if brain is None:
        brain = CyberBrain()
    return brain
