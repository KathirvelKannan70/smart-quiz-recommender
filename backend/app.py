from flask import Flask, jsonify, request
from flask_cors import CORS
from models import SessionLocal, User, Question, Response
from rl_agent import MABAgent
from db_init import init_db
import config
import bcrypt

from sqlalchemy import select

app = Flask(__name__)
app.config["SECRET_KEY"] = config.SECRET_KEY
CORS(app)

# initialize DB and import questions if CSV exists
init_db()

agent = MABAgent()

@app.route("/api/register", methods=["POST"])
def register():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    if not (name and email and password):
        return jsonify({"error":"missing fields"}), 400
    session = SessionLocal()
    exists = session.execute(select(User).where(User.email==email)).scalar_one_or_none()
    if exists:
        session.close()
        return jsonify({"error":"email exists"}), 400
    pw_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    user = User(name=name, email=email, password_hash=pw_hash)
    session.add(user)
    session.commit()
    uid = user.id
    session.close()
    return jsonify({"user_id": uid})

@app.route("/api/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email"); password = data.get("password")
    if not (email and password):
        return jsonify({"error":"missing fields"}), 400
    session = SessionLocal()
    user = session.execute(select(User).where(User.email==email)).scalar_one_or_none()
    session.close()
    if user and bcrypt.checkpw(password.encode(), user.password_hash.encode()):
        return jsonify({"user_id": user.id, "name": user.name})
    return jsonify({"error":"invalid credentials"}), 401

@app.route("/api/start_quiz", methods=["POST"])
def start_quiz():
    data = request.json or {}
    user_id = data.get("user_id")
    topic, difficulty = agent.select_arm()
    if topic is None:
        return jsonify({"error":"no questions available"}), 404
    session = SessionLocal()
    q = session.query(Question).filter(Question.topic==topic, Question.difficulty==difficulty).order_by(Question.qno).first()
    session.close()
    if q is None:
        return jsonify({"error":"no question available"}), 404
    return jsonify({
        "qno": q.qno,
        "topic": q.topic,
        "difficulty": q.difficulty,
        "question": q.question,
        "options": {"A": q.optionA, "B": q.optionB, "C": q.optionC, "D": q.optionD}
    })

@app.route("/api/submit_answer", methods=["POST"])
def submit_answer():
    data = request.json or {}
    user_id = data.get("user_id")
    qno = data.get("qno")
    selected = data.get("selected")  # 'A'/'B'/'C'/'D' or 'SKIP'
    try:
        time_taken = float(data.get("time_taken", 0.0))
    except:
        time_taken = 0.0

    session = SessionLocal()
    q = session.get(Question, int(qno))
    if q is None:
        session.close()
        return jsonify({"error":"invalid question"}), 400

    # Reward logic from document
    if selected == "SKIP":
        reward = -2
        correct = False
    elif getattr(q, f"option{selected}") == q.answer:
        reward = 2 if time_taken < 10 else 1
        correct = True
    else:
        reward = -1
        correct = False

    resp = Response(user_id=user_id, qno=q.qno, selected=selected, correct=correct, time_taken=time_taken, reward=reward)
    session.add(resp)
    session.commit()

    # update agent persistent stats
    agent.update(q.topic, q.difficulty, reward)

    # prepare next question
    topic, difficulty = agent.select_arm()
    next_q = None
    if topic is not None:
        next_q = session.query(Question).filter(Question.topic==topic, Question.difficulty==difficulty).order_by(Question.qno).first()
    session.close()

    next_payload = None
    if next_q:
        next_payload = {
            "qno": next_q.qno,
            "topic": next_q.topic,
            "difficulty": next_q.difficulty,
            "question": next_q.question,
            "options": {"A": next_q.optionA, "B": next_q.optionB, "C": next_q.optionC, "D": next_q.optionD}
        }
    return jsonify({"reward": reward, "correct": correct, "next_question": next_payload})

@app.route("/api/dashboard/<int:user_id>", methods=["GET"])
def dashboard(user_id):
    session = SessionLocal()
    rows = session.execute(
        select(Question.topic, Response.correct, Response.reward)
        .join(Response, Response.qno == Question.qno)
        .where(Response.user_id == user_id)
    ).all()
    session.close()
    stats = {}
    for topic, correct, reward in rows:
        if topic not in stats:
            stats[topic] = {"count": 0, "correct": 0, "reward_sum": 0}
        stats[topic]["count"] += 1
        stats[topic]["correct"] += 1 if correct else 0
        stats[topic]["reward_sum"] += reward or 0
    out = []
    for t, v in stats.items():
        out.append({
            "topic": t,
            "attempts": v["count"],
            "accuracy": round(100 * v["correct"] / v["count"], 2) if v["count"] > 0 else 0,
            "avg_reward": round(v["reward_sum"] / v["count"], 2) if v["count"]>0 else 0
        })
    return jsonify({"stats": out})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000)
