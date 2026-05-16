import json
import difflib
import asyncio
from pptx import Presentation
from g4f.client import Client


def read_and_generate(file_path):
    prs = Presentation(file_path)

    text_runs = ""

    for slide in prs.slides:
        for shape in slide.shapes:
            if not shape.has_text_frame:
                continue
            for paragraph in shape.text_frame.paragraphs:
                for run in paragraph.runs:
                    text_runs += run.text
    return generate(text_runs)


def generate(text):
    client = Client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{
            "role": "user",
            "content": f"create 20 simple questions (Identification and Multiple Choice) for grade 12 and simple one words answers on Identification, and single letter (A, B, C, or D) on multiple-choice  if the answer is wrong don't show it in json format about this topic: {text}"
        }],
        web_search=False
    )
    return json.loads(str(response.choices[0].message.content).split("```")[1].replace("json", ""))


def compare_answers(question, correct_answer, given_answer_by_user):
    if not question or not correct_answer:
        return "❌ Missing data: Unable to compare answers."

    correct = correct_answer.strip().lower()
    user_ans = given_answer_by_user.strip().lower()

    similarity = difflib.SequenceMatcher(None, correct, user_ans).ratio()
    percentage = round(similarity * 100)

    return f"{percentage}% match (Correct Answer: {correct_answer})"


def compare_answers_ai(question, correct_answer, given_answer_by_user):
    client = Client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{
            "role": "user",
            "content": (
                f"Return ONLY percentage match between these answers. Do not explain.\n"
                f"Question: {question}\n"
                f"Correct Answer: {correct_answer}\n"
                f"User Answer: {given_answer_by_user}"
            )
        }],
        web_search=False
    )
    return response.choices[0].message.content


def main():
    result = read_and_generate('ppts/IS101-Week-8 (1).pptx')
    print("📚 Generated Questions:")
    print(json.dumps(result, indent=2))

    try:
        if 'Identification' in result and result['Identification']:
            sample_question = result['Identification'][0].get('question', '')
            correct_answer = result['Identification'][0].get('answer', '')
            user_answer = "sample"

            if sample_question and correct_answer:
                feedback = compare_answers(sample_question, correct_answer, user_answer)
                print("\n🧠 User Answer Check:")
                print(feedback)

                ai_feedback = compare_answers_ai(sample_question, correct_answer, user_answer)
                print("\n🤖 AI Answer Check:")
                print(ai_feedback)
            else:
                print("⚠️ Missing 'question' or 'answer' in 'Identification' section.")
        else:
            print("⚠️ 'Identification' section not found or is empty.")
    except Exception as e:
        print("⚠️ Error comparing answers:", e)


if __name__ == "__main__":
    main()
