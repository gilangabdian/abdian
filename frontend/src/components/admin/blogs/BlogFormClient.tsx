"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { useEditor } from "@tiptap/react";
import "highlight.js/styles/night-owl.css";
import { alertSuccess, alertError } from "@/lib/alert";
import { getBlogByIdAdmin, createBlog, updateBlog } from "@/lib/api/blog";
import {
  createAdminTiptapExtensions,
  promptEditorLink,
  promptInsertHtmlEmbed,
  uploadEditorImage,
} from "@/lib/tiptap-editor-helpers";

import BlogEditor from "./BlogEditor";
import BlogPreview from "./BlogPreview";

export default function BlogFormClient({ isEdit = false }: { isEdit?: boolean }) {
  const router = useRouter();
  const params = useParams();
  const blogId = params?.id as string;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"id" | "en">("id");
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const [form, setForm] = useState({
    title: "",
    title_en: "",
    content: "",
    content_en: "",
    is_published: true,
    is_external: false,
    external_url: "",
    type: "blog",
  });

  const imageInputId = useRef<HTMLInputElement | null>(null);
  const imageInputEn = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isEdit && blogId) {
      const fetchBlog = async () => {
        setIsLoading(true);
        try {
          const token = localStorage.getItem("token") || "";
          const data = await getBlogByIdAdmin(token, blogId);
          if (data) {
            const blogData = data as any;
            setForm({
              title: blogData.title || "",
              title_en: blogData.title_en || "",
              content: blogData.content || "",
              content_en: blogData.content_en || "",
              is_published: blogData.is_published,
              is_external: blogData.is_external || false,
              external_url: blogData.external_url || "",
              type: blogData.type || "blog",
            });
          }
        } catch (error) {
          console.error(error);
          alertError("Gagal memuat data blog");
          router.push("/admin/blogs");
        } finally {
          setIsLoading(false);
        }
      };
      fetchBlog();
    }
  }, [isEdit, blogId, router]);

  const [initialContentSet, setInitialContentSet] = useState(false);

  const extensionsId = React.useMemo(() => createAdminTiptapExtensions(), []);
  const extensionsEn = React.useMemo(() => createAdminTiptapExtensions(), []);

  const editorId = useEditor({
    extensions: extensionsId,
    content: form.content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setForm((prev) => ({ ...prev, content: editor.getHTML() }));
    },
    editorProps: {
      attributes: {
        class: "prose prose-neutral prose-lg max-w-none min-h-[300px] outline-none p-4 md:p-8 prose-headings:font-black prose-headings:text-black prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-6 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:relative [&_div.callout]:pl-6 [&_div.callout]:py-1 [&_div.callout]:text-sm [&_div.callout]:md:text-base [&_div.callout]:text-neutral-400 [&_div.callout]:not-italic",
      },
    },
  });

  const editorEn = useEditor({
    extensions: extensionsEn,
    content: form.content_en,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      setForm((prev) => ({ ...prev, content_en: editor.getHTML() }));
    },
    editorProps: {
      attributes: {
        class: "prose prose-neutral prose-lg max-w-none min-h-[300px] outline-none p-4 md:p-8 prose-headings:font-black prose-headings:text-black prose-img:rounded-lg [&_div.callout]:flex [&_div.callout]:my-6 [&_div.callout]:items-start [&_div.callout]:border-l-0 [&_div.callout]:border-neutral-300 [&_div.callout]:relative [&_div.callout]:pl-6 [&_div.callout]:py-1 [&_div.callout]:text-sm [&_div.callout]:md:text-base [&_div.callout]:text-neutral-400 [&_div.callout]:not-italic",
      },
    },
  });

  useEffect(() => {
    if (editorId && editorEn && !isLoading && !initialContentSet && isEdit) {
      const timer = setTimeout(() => {
        editorId.commands.setContent(form.content || "");
        editorEn.commands.setContent(form.content_en || "");
        setInitialContentSet(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [editorId, editorEn, isLoading, initialContentSet, isEdit, form.content, form.content_en]);

  const triggerImageUpload = () => {
    if (activeTab === "id" && imageInputId.current) {
      imageInputId.current.click();
    } else if (activeTab === "en" && imageInputEn.current) {
      imageInputEn.current.click();
    }
  };

  const saveBlog = async () => {
    if (form.type === "blog" && !form.title) {
      alertError("Judul tidak boleh kosong untuk Blog");
      return;
    }
    if (form.is_external && !form.external_url) {
      alertError("URL Eksternal wajib diisi");
      return;
    }
    if (!form.is_external && !form.content) {
      alertError("Konten tidak boleh kosong");
      return;
    }

    setIsSaving(true);
    try {
      const token = localStorage.getItem("token") || "";
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("title_en", form.title_en || "");
      formData.append("content", form.content || "");
      formData.append("content_en", form.content_en || "");
      formData.append("is_published", form.is_published ? "1" : "0");
      formData.append("is_external", form.is_external ? "1" : "0");
      formData.append("external_url", form.external_url || "");
      formData.append("type", form.type);
      if (isEdit) formData.append("_method", "PUT");

      let response;
      if (isEdit) {
        response = await updateBlog(token, blogId, formData);
      } else {
        response = await createBlog(token, formData);
      }

      if (response.ok) {
        await alertSuccess(isEdit ? "Blog diperbarui" : "Blog ditambahkan");
        router.refresh();
        router.push("/admin/blogs");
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

  return (
    <div className="space-y-6 w-full max-w-6xl mx-auto">
      <div className="flex justify-between items-center border-b-4 border-black pb-4">
        <h1 className="text-3xl font-black tracking-tighter uppercase">{isEdit ? "Edit" : "Write"} Blog</h1>
        <button
          onClick={() => router.push("/admin/blogs")}
          className="bg-gray-200 text-black px-4 py-2 font-bold font-mono border-4 border-black hover:bg-black hover:text-white transition-colors"
        >
          Back
        </button>
      </div>

      {isLoading ? (
        <div className="text-center font-mono py-8">Loading data...</div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveBlog();
          }}
        >
          {isPreviewMode ? (
            <BlogPreview
              title={form.title}
              title_en={form.title_en}
              content={form.content}
              content_en={form.content_en}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              setIsPreviewMode={setIsPreviewMode}
              handleSubmit={(e) => {
                e.preventDefault();
                saveBlog();
              }}
              isSaving={isSaving}
            />
          ) : (
            <BlogEditor
              form={form}
              setForm={setForm}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              editorId={editorId}
              editorEn={editorEn}
              imageInputId={imageInputId}
              imageInputEn={imageInputEn}
              triggerImageUpload={triggerImageUpload}
              handleImageUpload={uploadEditorImage}
              setLink={promptEditorLink}
              insertHtmlEmbed={promptInsertHtmlEmbed}
              setIsPreviewMode={setIsPreviewMode}
            />
          )}
        </form>
      )}
    </div>
  );
}
