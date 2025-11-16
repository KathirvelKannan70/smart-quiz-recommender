# Simple epsilon-greedy Multi-Armed Bandit with persistent arm stats from DB.
import random
from models import SessionLocal, ArmStat, Question
import config
from sqlalchemy import select

class MABAgent:
    def __init__(self, epsilon=None):
        self.epsilon = epsilon if epsilon is not None else config.EPSILON

    def _arm_key(self, topic, difficulty):
        return f"{topic}__{difficulty}"

    def select_arm(self):
        """
        Choose an arm (topic,difficulty) using epsilon-greedy.
        Returns (topic, difficulty)
        """
        session = SessionLocal()
        # build list of arms from distinct topic/difficulty in questions
        q = session.execute(select(Question.topic, Question.difficulty).distinct()).all()
        arms = [(row[0], row[1]) for row in q]
        if random.random() < self.epsilon:
            session.close()
            return random.choice(arms)
        # exploit: pick arm with highest average reward
        best = None
        best_val = float("-inf")
        for (topic, difficulty) in arms:
            key = self._arm_key(topic, difficulty)
            stat = session.execute(select(ArmStat).where(ArmStat.key == key)).scalar_one_or_none()
            if stat and stat.pulls > 0:
                avg = stat.reward_sum / stat.pulls
            else:
                avg = 0.0
            if avg > best_val:
                best_val = avg
                best = (topic, difficulty)
        session.close()
        return best if best else random.choice(arms)

    def update(self, topic, difficulty, reward):
        session = SessionLocal()
        key = self._arm_key(topic, difficulty)
        stat = session.execute(select(ArmStat).where(ArmStat.key == key)).scalar_one_or_none()
        if stat is None:
            stat = ArmStat(key=key, pulls=1, reward_sum=reward)
            session.add(stat)
        else:
            stat.pulls += 1
            stat.reward_sum += reward
        session.commit()
        session.close()
