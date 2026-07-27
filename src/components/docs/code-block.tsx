import { CopyButton } from "./copy-button";

export function CodeBlock({
  code,
  language = "bash",
}: {
  code: string;
  language?: string;
}) {
  return (
    <div className="group relative my-4 overflow-hidden rounded-lg border border-border bg-muted/50">
      <div className="absolute right-2 top-2 z-10 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100">
        <CopyButton text={code} label="Copy" className="font-pretendard" />
      </div>
      <pre className="docs-code overflow-x-auto p-4 text-[13px] leading-relaxed">
        <code className={`language-${language} text-foreground`}>{code}</code>
      </pre>
    </div>
  );
}
