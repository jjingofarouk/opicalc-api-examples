import { Action, ActionPanel, Detail, Form, getPreferenceValues, useNavigation } from "@raycast/api";

type Preferences = { apiKey: string };

export default function SearchDrugs() {
  const { push } = useNavigation();
  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Search References" onSubmit={(values: { query: string }) => {
            const query = values.query.trim();
            if (query) push(<SearchResults query={query} />);
          }} />
        </ActionPanel>
      }
    >
      <Form.TextField id="query" title="Drug name" placeholder="Enter a non-identifying drug name" />
      <Form.Description text="Use reference terms only. Requests count against your API plan." />
    </Form>
  );
}

import { useEffect, useState } from "react";
function SearchResults({ query }: { query: string }) {
  const { apiKey } = getPreferenceValues<Preferences>();
  const [content, setContent] = useState("Loading reference results…");
  useEffect(() => {
    const controller = new AbortController();
    const url = new URL("https://www.opicalc.com/api/v1/drugs/search");
    url.searchParams.set("q", query);
    fetch(url, { headers: { "X-API-Key": apiKey }, redirect: "error", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(data => setContent("\`\`\`json\n" + JSON.stringify(data, null, 2).replace(/\`\`\`/g, "") + "\n\`\`\`"))
      .catch(error => { if (!controller.signal.aborted) setContent("Search failed. Check the API key, plan and connection. " + (String(error.message).startsWith("HTTP ") ? error.message : "")); });
    return () => controller.abort();
  }, [apiKey, query]);
  return <Detail markdown={"# Drug reference results\n\n" + content + "\n\nVerify current source guidance before clinical use."}
    actions={<ActionPanel><Action.OpenInBrowser title="Open OpiCalc Documentation" url="https://www.opicalc.com/developers/docs" /></ActionPanel>} />;
}
