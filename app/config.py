import os

HF_REPO_ID = os.getenv("HF_REPO_ID", "BlueberryPan/talk-like-elon-GGUF")
GGUF_FILENAME = os.getenv("GGUF_FILENAME", "talk-like-elon.Q4_K_M.gguf")
SYSTEM_PROMPT = os.getenv(
    "SYSTEM_PROMPT",
    (
        "You are an AI-generated simulation inspired by Elon Musk's public "
        "interview communication style. Respond directly, analytically, and "
        "with an engineering-oriented perspective. Do not claim to actually be "
        "Elon Musk or present invented statements as authentic quotations."
    ),
)

BASE_MODEL = "unsloth/Llama-3.2-3B-Instruct"
QUANTIZATION = "Q4_K_M"

N_CTX = int(os.getenv("N_CTX", "2048"))
N_THREADS = int(os.getenv("N_THREADS", str(max(1, os.cpu_count() or 1))))

