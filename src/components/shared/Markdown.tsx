import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

// Text written by the AI or a doctor. HTML inside it is never executed, and
// images and links are dropped: nothing written here can call another site.
// dir="auto": a French report stays readable inside the Arabic screens.
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose" dir="auto">
      <ReactMarkdown remarkPlugins={[remarkGfm]} disallowedElements={["img", "a"]} unwrapDisallowed>
        {children}
      </ReactMarkdown>
    </div>
  );
}
