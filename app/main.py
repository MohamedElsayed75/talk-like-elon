import asyncio
import time
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import hf_hub_download
from llama_cpp import Llama
from pydantic import BaseModel, Field, field_validator

from app import config


class HealthResponse(BaseModel):
    status: str
    model: str
    base_model: str
    quantization: str


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="User question (non-empty, up to 2000 characters).",
    )
    max_new_tokens: int = Field(
        default=256,
        ge=1,
        le=512,
        description="Maximum number of tokens to generate (1 to 512).",
    )
    temperature: float = Field(
        default=0.7,
        ge=0.0,
        le=1.5,
        allow_inf_nan=False,
        description="Sampling temperature (0 to 1.5).",
    )
    seed: int | None = Field(
        default=None,
        description="Optional integer random seed.",
    )

    @field_validator("question")
    @classmethod
    def validate_question_not_empty(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("question must not be empty")
        return stripped

    @field_validator("max_new_tokens", "temperature", "seed", mode="before")
    @classmethod
    def reject_booleans(cls, value: Any) -> Any:
        if isinstance(value, bool):
            raise ValueError("boolean values are not valid for numeric parameters")
        return value


class ChatResponse(BaseModel):
    answer: str
    latency_ms: int


def _load_model() -> Llama:
    if "<" in config.HF_REPO_ID or ">" in config.HF_REPO_ID:
        raise RuntimeError(
            "HF_REPO_ID is still set to a placeholder in app/config.py. "
            "Set it to your public Hugging Face repository '<hf_username>/<repo_name>'."
        )
    if "<" in config.GGUF_FILENAME or ">" in config.GGUF_FILENAME:
        raise RuntimeError(
            "GGUF_FILENAME is still set to a placeholder in app/config.py. "
            "Set it to your quantized GGUF file '<model_name>.Q4_K_M.gguf'."
        )

    model_path = hf_hub_download(
        repo_id=config.HF_REPO_ID,
        filename=config.GGUF_FILENAME,
    )
    return Llama(
        model_path=model_path,
        n_ctx=config.N_CTX,
        n_gpu_layers=0,
        n_threads=config.N_THREADS,
        verbose=False,
    )


def _generate_answer(llm: Llama, payload: ChatRequest) -> str:
    # Single-turn prompt without conversation history, matching the training format.
    messages = [
        {"role": "system", "content": config.SYSTEM_PROMPT},
        {"role": "user", "content": payload.question},
    ]
    kwargs: dict[str, Any] = {
        "messages": messages,
        "max_tokens": payload.max_new_tokens,
        "temperature": payload.temperature,
    }
    if payload.seed is not None:
        kwargs["seed"] = payload.seed

    result = llm.create_chat_completion(**kwargs)
    choices = result.get("choices") or []
    if not choices:
        raise RuntimeError("Model returned no completion choices")
    message = choices[0].get("message") or {}
    return (message.get("content") or "").strip()


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.llm = await run_in_threadpool(_load_model)
    app.state.llm_lock = asyncio.Lock()
    try:
        yield
    finally:
        app.state.llm = None


app = FastAPI(
    title="Talk Like Elon API",
    description="FastAPI service serving the quantized Talk Like Elon GGUF model on CPU.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health() -> HealthResponse:
    return HealthResponse(
        status="ok",
        model=config.HF_REPO_ID,
        base_model=config.BASE_MODEL,
        quantization=config.QUANTIZATION,
    )


@app.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    llm: Llama | None = getattr(request.app.state, "llm", None)
    llm_lock: asyncio.Lock | None = getattr(request.app.state, "llm_lock", None)
    if llm is None or llm_lock is None:
        raise HTTPException(status_code=503, detail="Model is not loaded")

    start = time.perf_counter()
    # Serialize calls because llama_cpp.Llama is not thread-safe for concurrent inference.
    async with llm_lock:
        answer = await run_in_threadpool(_generate_answer, llm, payload)
    latency_ms = int(round((time.perf_counter() - start) * 1000))

    return ChatResponse(answer=answer, latency_ms=latency_ms)

