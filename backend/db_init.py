from models import Base, engine, SessionLocal, Question, ArmStat
import pandas as pd
import csv

def init_db():
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    # load sample CSV if provided
    try:
        df = pd.read_csv("sample_questions.csv")
        for _, row in df.iterrows():
            qno = int(row['qno'])
            if session.get(Question, qno) is None:
                q = Question(
                    qno=qno,
                    topic=row['topic'],
                    difficulty=row['difficulty'].lower(),
                    question=row['question'],
                    optionA=row.get('optionA', ''),
                    optionB=row.get('optionB', ''),
                    optionC=row.get('optionC', ''),
                    optionD=row.get('optionD', ''),
                    answer=row['answer']
                )
                session.add(q)
        session.commit()
    except FileNotFoundError:
        print("No sample_questions.csv found — skipping question import.")
    session.close()

if __name__ == "__main__":
    init_db()
    print("DB initialized.")
