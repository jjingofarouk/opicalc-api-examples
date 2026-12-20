"""Local Gradio interface for synthetic OpiCalc reference queries."""
import json
import gradio as gr
from opicalc import OpiCalc


def search_reference(query: str) -> str:
    query = query.strip()
    if not query or len(query) > 100:
        return "Enter a drug name of up to 100 characters."
    return json.dumps(OpiCalc().drugs.search(query, limit=5), indent=2)


def build_app():
    return gr.Interface(
        fn=search_reference,
        inputs=gr.Textbox(label="Drug name", value="amoxicillin", max_lines=1),
        outputs=gr.Code(label="Reference results", language="json"),
        title="OpiCalc drug reference search",
        description="Use synthetic searches only. Keep API credentials on the server.",
        flagging_mode="never",
    )


if __name__ == "__main__":
    build_app().launch(server_name="127.0.0.1", share=False)
