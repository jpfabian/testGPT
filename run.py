from flask import *
import os
import json
import pptReader

app = Flask(__name__)
app.secret_key = "hehe" 
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)



@app.route('/')
def first():
    return render_template("V3.html")

@app.route('/recite', methods=["POST"])
def generated():
    
    
    return render_template("Answering.html" )

@app.route('/dummy', methods=["POST"])
def dummy():
    
    questions = {'questions': [{'question': 'Where does AI intelligence live?', 'answer': 'Data'}, {'question': 'What do AI systems use to make predictions?', 'answer': 'Algorithms'}, {'question': 'What type of AI runs on the internet?', 'answer': 'Cloud'}, {'question': 'What do we call AI that works on devices?', 'answer': 'Edge'}, {'question': 'What is needed for AI to learn?', 'answer': 'Data'}, {'question': 'What must be controlled for AI to be safe?', 'answer': 'Management'}, {'question': 
    'What do we use to check AI performance?', 'answer': 'Telemetry'}, {'question': 'What type of AI helps us understand decisions?', 'answer': 'Explainable'}, {'question': 'What should AI protect?', 'answer': 'Data'}, {'question': 'Who helps AI to make better choices?', 'answer': 'Human'}]}
    return render_template("Answering.html", data = questions)

@app.route('/evaluate', methods = ["GET", "POST"])
def evaluate_answer():
    question = request.args.get('question')
    correct = request.args.get('correct_answer')
    give = request.args.get('given_answer')
    result = pptReader.compare_answers(question, correct, give)
    return {
        "response" : result
    }

@app.route('/upload', methods = ["POST"])
def upload_file():
    
    
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "No selected file"}), 400

    filepath = os.path.join(UPLOAD_FOLDER, file.filename)
    file.save(filepath)
    from pptReader import read_and_generate
    result = read_and_generate(filepath)
    return render_template("Answering.html", data = result)    


# main driver function
if __name__ == '__main__':
    app.run(debug=True)