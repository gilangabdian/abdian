"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import BlogEditorToolbar from "@/components/admin/blogs/BlogEditorToolbar";
import RichTextContent from "@/components/public/RichTextContent";
import "highlight.js/styles/night-owl.css";
import "@/styles/tiptap-editor.css";
import { Icon } from "@iconify-icon/react";
import { alertSuccess, alertError } from "@/lib/alert";
import { getAboutPage, updateAboutPage } from "@/lib/api/about";
import { injectFirstHeadingSpacing } from "@/lib/heading-utils";
import {
  createAdminTiptapExtensions,
  promptEditorLink,
  promptInsertHtmlEmbed,
  uploadEditorImage,
} from "@/lib/tiptap-editor-helpers";

export default function AboutFormClient() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [content, setContent] = useState("");

  const imageInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fetchAbout = async () => {
      setIsLoading(true);
      try {
        const response = await getAboutPage();
        if (response?.data?.content) {
          setContent(response.data.content);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAbout();
  }, []);

  const extensions = useMemo(() => createAdminTiptapExtensions(), []);

  const editor = useEditor({
    extensions,
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setContent(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-neutral max-w-none min-h-[300px] outline-none p-4 md:p-8 text-sm md:text-base leading-relaxed prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-black prose-a:no-underline prose-a:text-black hover:prose-a:underline prose-a:decoration-black/20 hover:prose-a:decoration-black prose-a:underline-offset-4 prose-a:transition-all prose-a:duration-300 prose-img:rounded-lg prose-img:my-4 prose-pre:bg-neutral-900 prose-pre:text-neutral-100 prose-code:text-neutral-800 prose-blockquote:border-l-4 prose-blockquote:border-neutral-300 prose-blockquote:pl-4 prose-blockquote:py-1 prose-blockquote:text-neutral-400 prose-blockquote:not-italic prose-blockquote:my-6 [&_div.callout]:flex [&_div.callout]:my-6 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:relative [&_div.callout]:pl-6 [&_div.callout]:py-1 [&_div.callout]:text-sm [&_div.callout]:md:text-base [&_div.callout]:text-neutral-400 [&_div.callout]:not-italic [&_p:empty]:min-h-[1.5em] [&_p:empty]:block",
      },
      transformPastedHTML(html) {
        return html
          .replace(/<code(?:\s[^>]*)?>/gi, "<span>")
          .replace(/<\/code>/gi, "</span>")
          .replace(/<pre(?:\s[^>]*)?>/gi, "<div>")
          .replace(/<\/pre>/gi, "</div>");
      },
      transformPastedText(text) {
        return text.replace(/\t/g, "  ").replace(/^ {4,}/gm, "");
      },
    },
  });

  useEffect(() => {
    if (editor && !isLoading && content) {
      editor.commands.setContent(content || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, isLoading]);

  const preparedPreviewHtml = useMemo(
    () => (content ? injectFirstHeadingSpacing(content) : ""),
    [content],
  );

  const triggerImageUpload = () => {
    if (imageInput.current) {
      imageInput.current.click();
    }
  };

  const saveAbout = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("token") || "";
      const response = await updateAboutPage(token, content || "");

      if (response.ok) {
        await alertSuccess("About page updated successfully!");
        router.refresh();
        router.push("/admin/dashboard");
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal menyimpan data");
      }
    } catch (error: any) {
      alertError(error.message || "Terjadi kesalahan saat menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="text-center font-mono py-8 text-black">Loading about page data...</div>;
  }

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      <div className="flex justify-between items-center border-b-4 border-black pb-4">
        <h1 className="text-3xl font-black tracking-tighter uppercase">Edit About Page</h1>
        <button
          onClick={() => router.push("/admin/dashboard")}
          className="bg-gray-200 text-black px-4 py-2 font-bold font-mono border-4 border-black hover:bg-black hover:text-white transition-colors cursor-pointer">
          Back
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveAbout();
        }}>
        <div className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] space-y-6">
          {/* Editor */}
          <div>
            <label className="block font-bold font-mono mb-2 uppercase text-sm">Content</label>
            <BlogEditorToolbar
              editor={editor}
              setLink={promptEditorLink}
              insertHtmlEmbed={promptInsertHtmlEmbed}
              triggerImageUpload={triggerImageUpload}
            />
            <input
              type="file"
              ref={imageInput}
              onChange={(e) => uploadEditorImage(e, editor)}
              accept="image/*"
              className="hidden"
            />
            <div className="border-4 border-black bg-white min-h-[300px]">
              <EditorContent editor={editor} />
            </div>
          </div>

          {/* Tombol Aksi */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-4 border-black">
            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="flex-1 py-3 bg-white text-black border-2 border-black font-black text-base uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-gray-100 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none transition-all flex items-center justify-center gap-2">
              <Icon icon="lucide:eye" className="text-xl" />
              Preview
            </button>
            <button
              type="button"
              onClick={() => router.push("/admin/dashboard")}
              className="flex-1 py-3 bg-gray-200 text-black font-bold font-mono border-4 border-black hover:bg-black hover:text-white transition-colors cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="flex-[2] bg-black text-white px-8 py-3 font-black tracking-widest uppercase border-4 border-black hover:bg-white hover:text-black transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2">
              {isSaving ? (
                <>
                  <Icon icon="svg-spinners:3-dots-fade" className="text-xl" />
                  Saving...
                </>
              ) : (
                <>
                  <Icon icon="lucide:save" className="text-xl" />
                  Save
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* ── Preview Overlay — Single Source of Truth matching /about (AboutClient) ── */}
      {isPreviewOpen && (
        <div className="public-theme fixed inset-0 z-[100] bg-white dark:bg-black overflow-y-auto">
          {/* Preview Header */}
          <div className="sticky top-0 z-10 bg-white dark:bg-black border-b-4 border-black dark:border-white p-4 flex justify-between items-center shadow-md">
            <h2 className="font-black italic uppercase text-xl md:text-2xl flex items-center gap-2 text-black dark:text-white">
              <Icon icon="lucide:eye" className="text-2xl" />
              About Preview
            </h2>
            <button
              onClick={() => setIsPreviewOpen(false)}
              className="px-4 py-2 bg-black text-white font-bold uppercase border-2 border-black hover:bg-white hover:text-black transition-colors flex items-center gap-2">
              <Icon icon="lucide:x" />
              Close
            </button>
          </div>

          <section className="min-h-screen flex justify-center py-24 px-6 font-sans text-black dark:text-white">
            <div className="container max-w-[560px] w-full flex flex-col space-y-4 mt-10 mx-auto">
              <span className="text-sm md:text-base text-neutral-500 dark:text-neutral-500">
                Preview — belum disimpan
              </span>
              <RichTextContent html={preparedPreviewHtml} variant="article" enableCodeHighlight />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
