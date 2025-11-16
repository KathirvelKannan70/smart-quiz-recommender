from sqlalchemy import (Column, Integer, String, Boolean, Float, create_engine, ForeignKey)
from sqlalchemy.orm import declarative_base, sessionmaker
import config

Base = declarative_base()
engine = create_engine(config.DATABASE_URL, echo=False, future=True)
SessionLocal = sessionmaker(bind=engine, future=True)

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)

class Question(Base):
    __tablename__ = "questions"
    qno = Column(Integer, primary_key=True)            # numeric qno
    question = Column(String, nullable=False)
    optionA = Column(String)
    optionB = Column(String)
    optionC = Column(String)
    optionD = Column(String)
    answer = Column(String, nullable=False)            # 'A'/'B'/'C'/'D'
    topic = Column(String, nullable=False)
    difficulty = Column(String, nullable=False)        # easy/medium/hard

class Response(Base):
    __tablename__ = "responses"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    qno = Column(Integer, ForeignKey("questions.qno"))
    selected = Column(String)
    correct = Column(Boolean)
    time_taken = Column(Float)
    reward = Column(Float)

class ArmStat(Base):
    __tablename__ = "arm_stats"
    id = Column(Integer, primary_key=True)
    key = Column(String, unique=True)  # f"{topic}__{difficulty}"
    pulls = Column(Integer, default=0)
    reward_sum = Column(Float, default=0.0)
