import glob
import importlib
import os

from db import SessionLocal, LearningClass, LearningSubject, LearningTopic

# Class 4 Mathematics story chapters. Backbone: NCERT "Maths Mela" (2025, 14 chapters). Extras at the end
# cover what ICSE and state boards (Maharashtra Balbharati, Tamil Nadu Samacheer Kalvi) teach in Class 4
# that Maths Mela does not have as a chapter of its own. Topics without a lesson show as "coming soon".
CLASS4_MATH_CHAPTERS = [
    "Shapes Around Us",
    "Hide and Seek",
    "Patterns Around Us",
    "Thousands Around Us",              # also Roman numerals (ICSE)
    "Sharing and Measuring",            # fractions
    "Measuring Length",
    "The Cleanest Village",             # addition and subtraction in real life
    "Weigh it, Pour it",                # weight and capacity
    "Equal Groups",                     # multiplication and division
    "Elephants, Tigers, and Leopards",  # large numbers, comparing, data
    "Fun with Symmetry",
    "Ticking Clocks and Turning Calendar",
    "The Transport Museum",             # adding and subtracting large numbers, distance
    "Data Handling",
    "Money",                            # state boards, ICSE
    "Multiplying and Dividing Bigger Numbers",  # written methods: ICSE, state boards
    "Factors and Multiples",            # ICSE
    "Perimeter and Area",               # Maharashtra, ICSE
]


def get_class4_math(db):
    class_4 = db.query(LearningClass).filter_by(level=4).first()
    if not class_4:
        class_4 = LearningClass(level=4, name="Class 4")
        db.add(class_4)
        db.flush()
    math_subject = db.query(LearningSubject).filter_by(name="Mathematics", class_id=class_4.id).first()
    if not math_subject:
        math_subject = LearningSubject(name="Mathematics", class_id=class_4.id)
        db.add(math_subject)
        db.flush()
    return math_subject


def get_class4_topic(db, name):
    math_subject = get_class4_math(db)
    topic = db.query(LearningTopic).filter_by(name=name, subject_id=math_subject.id).first()
    if not topic:
        topic = LearningTopic(subject_id=math_subject.id, name=name, board_type="BOTH")
        db.add(topic)
    topic.order_idx = CLASS4_MATH_CHAPTERS.index(name) + 1
    db.flush()
    return topic


def seed_class4_structure():
    db = SessionLocal()
    try:
        for name in CLASS4_MATH_CHAPTERS:
            get_class4_topic(db, name)
        db.commit()
        print(f"Seeded Class 4 Mathematics structure ({len(CLASS4_MATH_CHAPTERS)} chapters)")
    except Exception as e:
        db.rollback()
        print(f"Error seeding Class 4 structure: {e}")
    finally:
        db.close()


def seed_class4_chapters():
    """Seeds the chapter list, then every seed_class4_story_<chapter>.py in this folder."""
    seed_class4_structure()
    here = os.path.dirname(os.path.abspath(__file__))
    for path in sorted(glob.glob(os.path.join(here, "seed_class4_story_*.py"))):
        name = os.path.splitext(os.path.basename(path))[0]
        getattr(importlib.import_module(name), name)()


if __name__ == "__main__":
    seed_class4_structure()
