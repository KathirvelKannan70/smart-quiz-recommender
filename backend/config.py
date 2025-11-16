import os
from dotenv import load_dotenv
load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{os.path.join(BASE_DIR, 'quiz.db')}")
SECRET_KEY = os.getenv("SECRET_KEY", "change-me")
EPSILON = float(os.getenv("EPSILON", 0.2))  # exploration prob for epsilon-greedy
