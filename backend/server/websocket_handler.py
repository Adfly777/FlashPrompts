import json
import traceback
from fastapi import WebSocket, WebSocketDisconnect
from langchain_core.messages import HumanMessage

from backend.agent.graph import create_agent


async def handle_websocket(websocket: WebSocket):
    """Handle a WebSocket connection from the frontend."""
    await websocket.accept()

    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") != "chat_message":
                continue

            content = data.get("content", "")
            model = data.get("model", "openai/gpt-4o")
            conversation_id = data.get("conversation_id", "")

            try:
                agent = create_agent(model=model)

                # Stream agent events
                async for event in agent.astream_events(
                    {"messages": [HumanMessage(content=content)]},
                    version="v2",
                ):
                    kind = event.get("event", "")

                    if kind == "on_chat_model_stream":
                        chunk = event.get("data", {}).get("chunk")
                        if chunk and hasattr(chunk, "content") and chunk.content:
                            await websocket.send_json({
                                "type": "token",
                                "content": chunk.content,
                            })

                    elif kind == "on_tool_start":
                        await websocket.send_json({
                            "type": "tool_call",
                            "tool": event.get("name", ""),
                            "args": event.get("data", {}).get("input", {}),
                        })

                    elif kind == "on_tool_end":
                        output = event.get("data", {}).get("output", "")
                        if hasattr(output, "content"):
                            output = output.content
                        await websocket.send_json({
                            "type": "tool_result",
                            "tool": event.get("name", ""),
                            "result": str(output),
                        })

                await websocket.send_json({
                    "type": "done",
                    "conversation_id": conversation_id,
                })

            except Exception as e:
                await websocket.send_json({
                    "type": "error",
                    "message": f"{type(e).__name__}: {str(e)}",
                })
                traceback.print_exc()

    except WebSocketDisconnect:
        pass
    except Exception:
        traceback.print_exc()
