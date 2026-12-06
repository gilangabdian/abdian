"use client";

import React, { useRef, useEffect, useMemo, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import "highlight.js/styles/night-owl.css";
import "@/styles/tiptap-editor.css";
import BlogEditorToolbar from "../blogs/BlogEditorToolbar";
import RichTextContent from "@/components/public/RichTextContent";
import {
  createAdminTiptapExtensions,
  promptEditorLink,
  promptInsertHtmlEmbed,
  uploadEditorImage,
} from "@/lib/tiptap-editor-helpers";

interface ProfileRichTextEditorProps {
  content: string;
  onChange: (html: string) => void;
}

export default function ProfileRichTextEditor({ content, onChange }: ProfileRichTextEditorProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<"write" | "preview">("write");

  const triggerImageUpload = () => {
    if (imageInputRef.current) {
      imageInputRef.current.click();
    }
  };

  const extensions = useMemo(() => createAdminTiptapExtensions(), []);

  const editor = useEditor({
    extensions,
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-neutral prose-lg max-w-none min-h-[300px] outline-none p-4 md:p-8 prose-headings:font-black prose-headings:text-black prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-6 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:relative [&_div.callout]:pl-6 [&_div.callout]:py-1 [&_div.callout]:text-sm [&_div.callout]:md:text-base [&_div.callout]:text-neutral-400 [&_div.callout]:not-italic",
      },
    },
  });

  // Watch for external content updates (like initial load)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) return null;

  return (
    <div className="border-4 border-black bg-white rounded flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b-2 border-black">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("write")}
            className={`px-3 py-1 text-xs font-bold uppercase font-mono border-2 border-black transition-colors cursor-pointer ${
              mode === "write" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-200"
            }`}>
            Write
          </button>
          <button
            type="button"
            onClick={() => setMode("preview")}
            className={`px-3 py-1 text-xs font-bold uppercase font-mono border-2 border-black transition-colors cursor-pointer ${
              mode === "preview" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-200"
            }`}>
            Preview
          </button>
        </div>
      </div>

      {mode === "write" ? (
        <>
          <BlogEditorToolbar
            editor={editor}
            setLink={promptEditorLink}
            insertHtmlEmbed={promptInsertHtmlEmbed}
            triggerImageUpload={triggerImageUpload}
          />
          <div className="bg-white">
            <EditorContent editor={editor} />
          </div>
        </>
      ) : (
        <div className="public-theme bg-white dark:bg-black text-black dark:text-white p-4 md:p-8 min-h-[300px] transition-colors">
          <div className="w-full max-w-[560px]">
            <RichTextContent html={content} variant="compact" enableCodeHighlight />
          </div>
        </div>
      )}

      <input
        type="file"
        ref={imageInputRef}
        onChange={(e) => uploadEditorImage(e, editor)}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
}
