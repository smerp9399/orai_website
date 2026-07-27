import { useState } from "react";

import { CodeBlock } from "./code-block";

export type CodeTab = {
  id: string;
  label: string;
  code: string;
  language?: string;
};

export function CodeBlockTabs({
  tabs,
  defaultValue,
}: {
  tabs: CodeTab[];
  defaultValue?: string;
}) {
  const initial = defaultValue ?? tabs[0]?.id;
  const [active, setActive] = useState(initial);
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  if (!current) return null;

  return (
    <div className="my-4">
      <div className="mb-0 flex gap-1 border-b border-border font-pretendard">
        {tabs.map((tab) => {
          const selected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActive(tab.id)}
              className={`-mb-px border-b-2 px-3 py-2 text-sm transition-colors ${
                selected
                  ? "border-foreground font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div className="[&>*]:mt-0 [&>*]:rounded-t-none">
        <CodeBlock code={current.code} language={current.language ?? "bash"} />
      </div>
    </div>
  );
}
