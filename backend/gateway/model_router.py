import os
import litellm

# Suppress verbose logging
litellm.suppress_debug_info = True


def get_available_models():
    """Return list of configured models based on available API keys."""
    models = []

    if os.environ.get("OPENAI_API_KEY"):
        models.append({"id": "openai/gpt-4o", "name": "GPT-4o", "provider": "openai"})
        models.append({"id": "openai/gpt-4o-mini", "name": "GPT-4o Mini", "provider": "openai"})

    if os.environ.get("ANTHROPIC_API_KEY"):
        models.append({"id": "anthropic/claude-sonnet-4", "name": "Claude Sonnet", "provider": "anthropic"})

    if os.environ.get("GEMINI_API_KEY"):
        models.append({"id": "gemini/gemini-2.0-flash", "name": "Gemini Flash", "provider": "google"})

    # Ollama is always available if running locally
    models.append({"id": "ollama/llama3.2", "name": "Llama 3.2 (Local)", "provider": "ollama"})

    return models


async def stream_completion(messages: list, model: str = "openai/gpt-4o", tools=None):
    """Stream a completion from any supported model via LiteLLM."""
    kwargs = {
        "model": model,
        "messages": messages,
        "stream": True,
    }

    if tools:
        kwargs["tools"] = tools

    response = await litellm.acompletion(**kwargs)
    async for chunk in response:
        yield chunk
