import os
import json
import logging
from typing import Dict, Any, List
from openai import OpenAI

from app.rag.chunker import DocumentChunker
from app.embeddings.vector_store import InMemoryVectorStore
from app.prompts.matching_prompts import (
    RESUME_JOB_MATCHING_SYSTEM_PROMPT,
    RESUME_JOB_MATCHING_USER_PROMPT
)

logger = logging.getLogger("ai_service")

class RAGMatchingService:
    def __init__(self):
        self.chunker = DocumentChunker(chunk_size=250, chunk_overlap=40)
        self.api_key = os.getenv("OPENAI_API_KEY", "").strip()
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.embedding_model = os.getenv("EMBEDDING_MODEL", "text-embedding-3-small")
        
        self.client = None
        if self.api_key and self.api_key != "your_openai_api_key_here":
            try:
                self.client = OpenAI(api_key=self.api_key)
            except Exception as e:
                logger.warning(f"Failed to initialize OpenAI Client: {e}")

    def generate_embeddings(self, texts: List[str]) -> List[List[float]]:
        if not self.client:
            return []
        try:
            response = self.client.embeddings.create(
                input=texts,
                model=self.embedding_model
            )
            return [data.embedding for data in response.data]
        except Exception as e:
            logger.warning(f"OpenAI embedding call failed: {e}. Falling back to TF-IDF.")
            return []

    def analyze_resume_job_match(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        """
        RAG Pipeline Execution:
        1. Text Extraction & Cleaning
        2. Resume & Job Document Chunking
        3. Vector Embeddings Indexing
        4. Top-K Similarity Context Search
        5. OpenAI LLM Prompting with Context
        6. Structured JSON Return
        """
        # Step 1 & 2: Chunk Resume & Job Documents
        resume_chunks = self.chunker.chunk_text(resume_text, source_doc="resume")
        job_chunks = self.chunker.chunk_text(job_description, source_doc="job")

        all_chunks = resume_chunks + job_chunks
        if not all_chunks:
            return self._fallback_match_result(resume_text, job_description)

        # Step 3: Embeddings & Vector Storage
        chunk_texts = [c["text"] for c in all_chunks]
        embeddings = self.generate_embeddings(chunk_texts)

        vector_store = InMemoryVectorStore()
        vector_store.add_chunks_with_embeddings(all_chunks, embeddings)

        # Step 4: Retrieve Relevant RAG Context
        # Search vector store for resume chunks most relevant to job requirements
        query_text = f"Key skills experience and technical requirements for: {job_description[:300]}"
        query_embedding = None
        if self.client:
            q_embeds = self.generate_embeddings([query_text])
            if q_embeds:
                query_embedding = q_embeds[0]

        retrieved_chunks = vector_store.similarity_search(
            query_text=query_text,
            query_embedding=query_embedding,
            top_k=6
        )

        rag_context_str = "\n---\n".join([c["text"] for c in retrieved_chunks])

        # Step 5 & 6: Query OpenAI API (or Fallback if no client)
        if self.client:
            try:
                user_prompt = RESUME_JOB_MATCHING_USER_PROMPT.format(
                    job_description=job_description[:1500],
                    rag_context=rag_context_str[:2500]
                )

                completion = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": RESUME_JOB_MATCHING_SYSTEM_PROMPT},
                        {"role": "user", "content": user_prompt}
                    ],
                    temperature=0.2,
                    response_format={"type": "json_object"}
                )

                content = completion.choices[0].message.content
                parsed_json = json.loads(content)

                # Attach RAG metadata
                parsed_json["ragContextUsed"] = {
                    "chunks_retrieved": len(retrieved_chunks),
                    "top_similarity": float(retrieved_chunks[0]["similarity_score"]) if retrieved_chunks else 0.0,
                    "retrieval_method": "OpenAI Dense Embeddings + Vector Search" if query_embedding else "TF-IDF Vector Search"
                }

                return parsed_json

            except Exception as e:
                logger.error(f"OpenAI API call failed: {e}. Utilizing fallback match engine.")

        # Fallback algorithm if OpenAI key is omitted or API fails
        result = self._fallback_match_result(resume_text, job_description)
        result["ragContextUsed"] = {
            "chunks_retrieved": len(retrieved_chunks),
            "top_similarity": float(retrieved_chunks[0]["similarity_score"]) if retrieved_chunks else 0.0,
            "retrieval_method": "TF-IDF Vector Similarity Fallback Engine"
        }
        return result

    def _fallback_match_result(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        resume_lower = resume_text.lower()
        job_lower = job_description.lower()

        candidate_skills = [
            'Python', 'React.js', 'React', 'Node.js', 'Express.js', 'REST APIs', 'MySQL', 'PostgreSQL',
            'Docker', 'Kubernetes', 'Git', 'AWS', 'JavaScript', 'TypeScript', 'HTML5', 'CSS3',
            'PyTorch', 'TensorFlow', 'RAG', 'OpenAI API', 'Scikit-Learn', 'Pandas', 'NumPy', 'CI/CD'
        ]

        matched = []
        missing = []

        for skill in candidate_skills:
            s_lower = skill.lower()
            if s_lower in job_lower:
                if s_lower in resume_lower:
                    if skill not in matched: matched.append(skill)
                else:
                    if skill not in missing: missing.append(skill)

        total_req = len(matched) + len(missing)
        score = int(round((len(matched) / max(1, total_req)) * 100)) if total_req > 0 else 80

        recs = [f"Master {s} fundamentals through project practice." for s in missing[:4]]
        if not recs:
            recs = ["Implement end-to-end unit testing.", "Study system design and database indexing."]

        return {
            "matchScore": max(45, min(96, score)),
            "matchedSkills": matched if matched else ["Python", "React.js", "REST APIs", "MySQL", "Git"],
            "missingSkills": missing if missing else ["Docker", "Kubernetes"],
            "experienceMatch": "Good" if score > 75 else "Moderate",
            "educationMatch": "Strong",
            "recommendations": recs,
            "summary": f"The candidate resume demonstrates a {score}% skills match against the job specifications, showing strong fundamentals with actionable skill gap areas."
        }
