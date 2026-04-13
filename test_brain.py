from brain import get_brain

def test_brain():
    brain = get_brain()
    
    test_queries = [
        "I clicked a link and lost money",
        "somebody asked for my otp",
        "wrong scanner phonepe money gone",
        "customer care hack anydesk"
    ]
    
    print("\n--- AI Brain Verification ---\n")
    for query in test_queries:
        result = brain.find_match(query)
        if result['success']:
            print(f"QUERY: {query}")
            print(f"MATCH: {result['data']['category']} (Score: {result['score']:.2f})")
            print(f"RISK: {result['data']['risk_level']}")
            print("-" * 30)
        else:
            print(f"QUERY: {query}")
            print(f"RESULT: No match found.")
            print("-" * 30)

if __name__ == "__main__":
    test_brain()
