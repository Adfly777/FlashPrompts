from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.prebuilt import ToolNode
from langchain_core.messages import SystemMessage
import litellm

from backend.agent.tools import ALL_TOOLS
from backend.agent.prompts import SYSTEM_PROMPT


def create_agent(model: str = "openai/gpt-4o"):
    """Create a LangGraph ReAct agent with the specified model."""

    tool_schemas = [
        {
            "type": "function",
            "function": {
                "name": t.name,
                "description": t.description,
                "parameters": t.args_schema.model_json_schema() if hasattr(t.args_schema, 'model_json_schema') else t.args_schema.schema(),
            },
        }
        for t in ALL_TOOLS
    ]

    async def agent_node(state: MessagesState):
        messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]

        response = await litellm.acompletion(
            model=model,
            messages=[{"role": m.type if hasattr(m, 'type') else m["role"],
                       "content": m.content if hasattr(m, 'content') else m["content"]}
                      for m in messages],
            tools=tool_schemas,
        )

        # Convert LiteLLM response to LangChain format
        choice = response.choices[0].message
        from langchain_core.messages import AIMessage

        tool_calls = []
        if choice.tool_calls:
            import json
            for tc in choice.tool_calls:
                tool_calls.append({
                    "id": tc.id,
                    "name": tc.function.name,
                    "args": json.loads(tc.function.arguments) if isinstance(tc.function.arguments, str) else tc.function.arguments,
                })

        ai_msg = AIMessage(content=choice.content or "", tool_calls=tool_calls)
        return {"messages": [ai_msg]}

    def should_continue(state: MessagesState):
        last = state["messages"][-1]
        if hasattr(last, "tool_calls") and last.tool_calls:
            return "tools"
        return END

    graph = StateGraph(MessagesState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", ToolNode(ALL_TOOLS))
    graph.add_edge(START, "agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")

    return graph.compile()
