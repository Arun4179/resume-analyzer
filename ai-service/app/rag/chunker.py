import re
from typing import List

class DocumentChunker:
    """
    RAG Document Chunker for splitting Resumes and Job Descriptions into clean, 
    overlapping semantic text blocks.
    """
    def __init__(self, chunk_size: int = 300, chunk_overlap: int = 50):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap

    def clean_text(self, text: str) -> str:
        if not text:
            return ""
        # Normalize whitespace and strip special non-printable control characters
        text = re.sub(r'[\r\t\f\v]', ' ', text)
        text = re.sub(r'\n+', '\n', text)
        text = re.sub(r' +', ' ', text)
        return text.strip()

    def chunk_text(self, text: str, source_doc: str = "doc") -> List[dict]:
        cleaned = self.clean_text(text)
        if not cleaned:
            return []

        words = cleaned.split(" ")
        chunks = []
        chunk_id = 0

        i = 0
        while i < len(words):
            chunk_words = words[i : i + self.chunk_size]
            chunk_text = " ".join(chunk_words)
            
            chunks.append({
                "id": f"{source_doc}_chunk_{chunk_id}",
                "text": chunk_text,
                "source": source_doc,
                "start_word": i,
                "end_word": i + len(chunk_words)
            })
            
            chunk_id += 1
            i += (self.chunk_size - self.chunk_overlap)
            if self.chunk_size <= self.chunk_overlap:
                break

        return chunks
