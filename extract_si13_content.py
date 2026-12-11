"""Extract lesson theory and pre-task content from the SI13 DOCX."""
import json
import re
from pathlib import Path

from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
from docx.text.paragraph import Paragraph


SOURCE = Path(__file__).with_name("Learning Progress - SI13.docx")
OUTPUT = Path(__file__).with_name("course-content.json")


def paragraph_block(paragraph):
    text = paragraph.text.strip()
    links = []
    for hyperlink in paragraph._p.xpath(".//w:hyperlink"):
        relation_id = hyperlink.get(qn("r:id"))
        label = "".join(node.text or "" for node in hyperlink.xpath(".//w:t")).strip()
        relation = paragraph.part.rels.get(relation_id) if relation_id else None
        target = relation.target_ref if relation else ""
        if label and target.startswith(("https://", "http://")):
            links.append({"label": label, "url": target})
    if not text and not links:
        return None
    match = re.match(r"Heading (\d+)", paragraph.style.name)
    if match:
        return {"type": "heading", "level": int(match.group(1)), "text": text, "links": links}
    return {"type": "paragraph", "text": text, "links": links}


def table_block(table):
    rows = []
    links = []
    for row in table.rows:
        cells = []
        for cell in row.cells:
            parts = [paragraph_block(p) for p in cell.paragraphs]
            cell_text = "\n".join(p.text.strip() for p in cell.paragraphs if p.text.strip())
            cell_links = [link for part in parts if part for link in part.get("links", [])]
            if not cell_text and cell_links:
                cell_text = "\n".join(link["label"] for link in cell_links)
            cells.append(cell_text)
            links.extend(cell_links)
        if any(cells):
            rows.append(cells)
    return {"type": "table", "rows": rows, "links": links} if rows else None


def self_check_items(blocks):
    questions, answers = {}, {}
    in_answers = False
    current_question = current_answer = None
    for block in blocks:
        text = block.get("text", "") if block["type"] != "table" else "\n".join(cell for row in block["rows"] for cell in row)
        if text.strip() == "② Shadowing":
            break
        if text.strip().casefold().strip(": ") == "đáp án":
            in_answers = True
            current_question = None
            continue
        if not in_answers:
            match = re.match(r"Câu\s+(\d+)\.\s*(.*)", text, re.S)
            if match:
                current_question = int(match.group(1))
                questions[current_question] = match.group(2).strip()
            elif current_question and text.strip() and block["type"] == "paragraph":
                questions[current_question] += "\n" + text.strip()
        else:
            match = re.match(r"Câu\s+(\d+)\s*:\s*(.*)", text, re.S)
            if match:
                current_answer = int(match.group(1))
                answers[current_answer] = match.group(2).strip()
            elif current_answer and text.strip():
                answers[current_answer] += "\n" + text.strip()
    return [{"number": number, "prompt": prompt, "answer": answers[number]} for number, prompt in questions.items() if number in answers]


def main():
    document = Document(SOURCE)
    lessons = []
    current = None
    mode = None
    current_task = None
    answer_key = False

    def add(block):
        if not block or current is None:
            return
        if current_task is not None:
            current["tasks"][current_task]["blocks"].append({**block, "answerKey": answer_key})
        elif mode == "theory":
            current["theory"].append(block)

    for item in document.iter_inner_content():
        is_paragraph = isinstance(item, Paragraph)
        is_table = isinstance(item, Table)
        text = item.text.strip() if is_paragraph else ""

        if is_paragraph and re.fullmatch(r"LESSON\s+(\d+)", text):
            number = int(text.split()[-1])
            current = {"number": number, "title": "", "subtitle": "", "theory": [], "tasks": [None, None, None, None]}
            lessons.append(current)
            mode = None
            current_task = None
            answer_key = False
            continue

        if current is None:
            continue

        level_match = re.match(r"Heading (\d+)", item.style.name) if is_paragraph else None
        level = int(level_match.group(1)) if level_match else 0

        if level == 1 and text == "A. Lý thuyết":
            mode = "theory"
            current_task = None
            continue
        if level == 1 and text == "B. Pre-class tasks":
            mode = "tasks"
            current_task = None
            continue
        if level == 1 and text.startswith("C. Live session"):
            mode = None
            current_task = None
            continue

        if level == 2 and text.startswith("Pre-class task "):
            match = re.match(r"Pre-class task\s+(\d+):\s*(.*?)(?:\s+·\s+\d+['’]?)?(?:\s+·\s+hạn.*)?$", text)
            if match:
                index = int(match.group(1)) - 1
                title = re.sub(r"\s+·\s+\d+['’]?.*$", "", match.group(2)).strip()
                current["tasks"][index] = {"title": title, "blocks": []}
                current_task = index
                answer_key = False
                continue

        if not current["title"] and level == 0 and text and not text.startswith("Đi nhanh"):
            current["title"] = text
            continue
        if current["title"] and not current["subtitle"] and level == 0 and text and not text.startswith("Đi nhanh"):
            current["subtitle"] = text
            continue

        if current_task is not None and 0 < level <= 3 and text and answer_key and text != "Đáp án":
            answer_key = False
        if current_task is not None and text.casefold().strip(": ") in {"đáp án", "đáp án tham khảo"}:
            answer_key = True

        if is_paragraph:
            add(paragraph_block(item))
        elif is_table and mode == "tasks" and current_task is not None:
            add(table_block(item))
        elif is_table and mode == "theory":
            add(table_block(item))

    for lesson in lessons:
        lesson["tasks"] = [task or {"title": f"Pre-class task {i + 1}", "blocks": []} for i, task in enumerate(lesson["tasks"])]
        lesson["selfCheck"] = self_check_items(lesson["tasks"][0]["blocks"])
    OUTPUT.write_text(json.dumps({"source": SOURCE.name, "lessons": lessons}, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Extracted {len(lessons)} lessons to {OUTPUT.name} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
