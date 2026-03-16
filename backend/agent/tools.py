import subprocess
from langchain_core.tools import tool


@tool
def file_read(path: str) -> str:
    """Read the contents of a file at the given absolute path."""
    try:
        with open(path, "r", encoding="utf-8") as f:
            return f.read()
    except Exception as e:
        return f"Error reading file: {e}"


@tool
def file_write(path: str, content: str) -> str:
    """Write content to a file at the given absolute path. Creates directories if needed."""
    import os

    try:
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
        return f"Successfully wrote {len(content)} chars to {path}"
    except Exception as e:
        return f"Error writing file: {e}"


@tool
def file_list(path: str) -> str:
    """List files and directories at the given path."""
    import os

    try:
        entries = os.listdir(path)
        result = []
        for entry in sorted(entries):
            full = os.path.join(path, entry)
            prefix = "[DIR] " if os.path.isdir(full) else "[FILE]"
            result.append(f"{prefix} {entry}")
        return "\n".join(result)
    except Exception as e:
        return f"Error listing directory: {e}"


@tool
def terminal_run(command: str, cwd: str = ".") -> str:
    """Run a shell command and return stdout+stderr. Use for running tests, installing packages, etc."""
    try:
        result = subprocess.run(
            command,
            shell=True,
            capture_output=True,
            text=True,
            cwd=cwd,
            timeout=30,
        )
        output = ""
        if result.stdout:
            output += result.stdout
        if result.stderr:
            output += f"\nSTDERR:\n{result.stderr}"
        output += f"\n[exit code: {result.returncode}]"
        return output.strip()
    except subprocess.TimeoutExpired:
        return "Error: Command timed out after 30 seconds"
    except Exception as e:
        return f"Error running command: {e}"


ALL_TOOLS = [file_read, file_write, file_list, terminal_run]
