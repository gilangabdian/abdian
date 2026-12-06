"use client";

import type React from "react";
import { Editor, ReactNodeViewRenderer } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageResize from "tiptap-extension-resize-image";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { createLowlight, common } from "lowlight";
import CodeBlockComponent from "@/components/admin/blogs/editor/CodeBlockComponent";
import { RawHtml } from "@/components/admin/blogs/editor/RawHtml";
import { Callout } from "@/components/admin/blogs/editor/Callout";
import { uploadBlogImage } from "@/lib/api/blog";
import { alertError } from "@/lib/alert";

const sharedLowlight = createLowlight(common);

/**
 * Shared Tiptap extensions factory for all Admin rich-text editors
 * (Blog ID/EN, About Page, and Profile Bio).
 */
export function createAdminTiptapExtensions() {
  return [
    StarterKit.configure({
      codeBlock: false,
    }),
    CodeBlockLowlight.extend({
      addNodeView() {
        return ReactNodeViewRenderer(CodeBlockComponent);
      },
    }).configure({ lowlight: sharedLowlight }),
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
    ImageResize.configure({
      inline: false,
      allowBase64: true,
    }),
    Link.configure({ openOnClick: false }),
    Underline,
    Highlight.configure({ multicolor: true }),
    RawHtml,
    Callout,
  ];
}

export function promptEditorLink(editor: Editor | null) {
  if (!editor) return;
  const previousUrl = editor.getAttributes("link").href;
  const url = window.prompt("Masukkan URL:", previousUrl);

  if (url === null) return;
  if (url === "") {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    return;
  }
  editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
}

export async function promptInsertHtmlEmbed(editor: Editor | null) {
  if (!editor) return;
  const Swal = (await import("sweetalert2")).default;
  const { value: htmlText } = await Swal.fire({
    title: "Embed HTML/CSS/JS",
    html: `
      <div class="text-left font-mono text-sm mb-2 text-gray-700">
        Kamu bisa paste kode gabungan <b>HTML</b>, <b>&lt;style&gt;</b> (CSS), dan <b>&lt;script&gt;</b> sekaligus di sini.
        Sangat cocok untuk menyisipkan SVG Animasi atau iframe custom.
      </div>
      <textarea id="swal-input-html" class="w-full h-48 p-2 border-2 border-black font-mono text-sm" placeholder="<svg>...</svg>\n<style>...</style>"></textarea>
    `,
    showCancelButton: true,
    confirmButtonText: "Insert Embed",
    confirmButtonColor: "#000",
    preConfirm: () => {
      const textarea = document.getElementById("swal-input-html") as HTMLTextAreaElement;
      const html = textarea ? textarea.value : "";
      if (!html) {
        Swal.showValidationMessage("Kode HTML tidak boleh kosong");
      }
      return html;
    },
  });

  if (htmlText) {
    // @ts-ignore - custom Tiptap command from RawHtml extension
    editor.commands.insertRawHtml(htmlText);
  }
}

export async function uploadEditorImage(
  event: React.ChangeEvent<HTMLInputElement>,
  editor: Editor | null,
) {
  if (!editor) return;
  const file = event.target.files?.[0];
  if (!file) return;

  const Swal = (await import("sweetalert2")).default;
  Swal.fire({
    title: "Uploading image...",
    allowOutsideClick: false,
    didOpen: () => {
      Swal.showLoading();
    },
  });

  const formData = new FormData();
  formData.append("image", file);

  try {
    const token = localStorage.getItem("token") || "";
    const response = await uploadBlogImage(token, formData);
    const data = await response.json();

    if (response.ok && data.url) {
      editor.chain().focus().setImage({ src: data.url }).run();
      Swal.close();
    } else {
      throw new Error("Gagal mendapatkan URL gambar");
    }
  } catch (err) {
    console.error(err);
    alertError("Gagal mengunggah gambar");
  } finally {
    event.target.value = "";
  }
}
