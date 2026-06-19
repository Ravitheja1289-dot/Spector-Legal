import re

def chunk_document(text: str, max_tokens: int = 700, overlap: int = 100) -> list[str]:
    words = re.findall(r'\S+', text)
    word_chunk_size = int(max_tokens * 0.75)
    word_overlap = int(overlap * 0.75)
    chunks = []
    i = 0
    while i < len(words):
        chunk_words = words[i:i + word_chunk_size]
        chunk_text = " ".join(chunk_words)
        if chunk_text.strip():
            chunks.append(chunk_text)
        i += max(1, (word_chunk_size - word_overlap))
    return chunks
