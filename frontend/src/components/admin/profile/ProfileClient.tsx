"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Icon } from "@iconify-icon/react";
import { getProfile, saveProfile } from "@/lib/api/profile";
import { alertSuccess, alertError } from "@/lib/alert";
import { getToken } from "@/utils/auth";
import ProfileRichTextEditor from "./ProfileRichTextEditor";

export default function ProfileClient() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [form, setForm] = useState({
    name: "",
    job_title: "",
    about_description: "",
    status_message: "",
    location_timezone: "Asia/Jakarta",
    show_featured_projects_on_home: true,
    show_featured_certificates_on_home: true,
    show_experiences_on_home: true,
    show_tech_on_home: true,
    is_about_page_active: true,
    is_certificates_page_active: true,
    is_projects_page_active: true,
    show_resume_button: true,
    show_profile_picture: true,
    is_status_schedule_enabled: false,
    status_schedule_days: [1, 2, 3, 4, 5],
    status_schedule_start_time: "08:00",
    status_schedule_end_time: "17:00",
    status_message_active: "",
    status_message_inactive: "",
  });

  const [originalForm, setOriginalForm] = useState({
    name: "",
    job_title: "",
    about_description: "",
    status_message: "",
    location_timezone: "Asia/Jakarta",
    show_featured_projects_on_home: true,
    show_featured_certificates_on_home: true,
    show_experiences_on_home: true,
    show_tech_on_home: true,
    is_about_page_active: true,
    is_certificates_page_active: true,
    is_projects_page_active: true,
    show_resume_button: true,
    show_profile_picture: true,
    is_status_schedule_enabled: false,
    status_schedule_days: [1, 2, 3, 4, 5],
    status_schedule_start_time: "08:00",
    status_schedule_end_time: "17:00",
    status_message_active: "",
    status_message_inactive: "",
  });

  type HeroPhoto = { id: string; file?: File; preview: string; isExisting?: boolean; originalUrl?: string };
  const [heroPhotos, setHeroPhotos] = useState<HeroPhoto[]>([]);
  const [originalHeroPhotos, setOriginalHeroPhotos] = useState<HeroPhoto[]>([]);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [currentCvPath, setCurrentCvPath] = useState<string | null>(null);

  const heroPhotoInputRef = useRef<HTMLInputElement>(null);
  const cvInputRef = useRef<HTMLInputElement>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const hasChanges = useMemo(() => {
    const hasNewFiles = cvFile !== null;
    
    // Check if hero photos changed (different length, or different items)
    let heroPhotosChanged = false;
    if (heroPhotos.length !== originalHeroPhotos.length) {
      heroPhotosChanged = true;
    } else {
      for (let i = 0; i < heroPhotos.length; i++) {
        if (heroPhotos[i].id !== originalHeroPhotos[i].id || heroPhotos[i].file) {
          heroPhotosChanged = true;
          break;
        }
      }
    }

    const hasTextChanges =
      form.name !== originalForm.name ||
      form.job_title !== originalForm.job_title ||
      form.about_description !== originalForm.about_description ||
      form.status_message !== originalForm.status_message ||
      form.location_timezone !== originalForm.location_timezone ||
      form.show_featured_projects_on_home !== originalForm.show_featured_projects_on_home ||
      form.show_featured_certificates_on_home !== originalForm.show_featured_certificates_on_home ||
      form.show_experiences_on_home !== originalForm.show_experiences_on_home ||
      form.show_tech_on_home !== originalForm.show_tech_on_home ||
      form.is_about_page_active !== originalForm.is_about_page_active ||
      form.is_certificates_page_active !== originalForm.is_certificates_page_active ||
      form.is_projects_page_active !== originalForm.is_projects_page_active ||
      form.show_resume_button !== originalForm.show_resume_button ||
      form.show_profile_picture !== originalForm.show_profile_picture ||
      form.is_status_schedule_enabled !== originalForm.is_status_schedule_enabled ||
      JSON.stringify(form.status_schedule_days) !== JSON.stringify(originalForm.status_schedule_days) ||
      form.status_schedule_start_time !== originalForm.status_schedule_start_time ||
      form.status_schedule_end_time !== originalForm.status_schedule_end_time ||
      form.status_message_active !== originalForm.status_message_active ||
      form.status_message_inactive !== originalForm.status_message_inactive;

    return hasNewFiles || hasTextChanges || heroPhotosChanged;
  }, [form, originalForm, heroPhotos, originalHeroPhotos, cvFile]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const result = await getProfile();
      
      if (result && result.about) {
        setForm({
          name: result.about.name || "",
          job_title: result.about.job_title || "",
          about_description: result.about.about_description || "",
          status_message: result.about.status_message || "",
          location_timezone: result.about.location_timezone || "Asia/Jakarta",
          show_featured_projects_on_home: result.about.show_featured_projects_on_home ?? true,
          show_featured_certificates_on_home: result.about.show_featured_certificates_on_home ?? true,
          show_experiences_on_home: result.about.show_experiences_on_home ?? true,
          show_tech_on_home: result.about.show_tech_on_home ?? true,
          is_about_page_active: result.about.is_about_page_active ?? true,
          is_certificates_page_active: result.about.is_certificates_page_active ?? true,
          is_projects_page_active: result.about.is_projects_page_active ?? true,
          show_resume_button: result.about.show_resume_button ?? true,
          show_profile_picture: result.about.show_profile_picture ?? true,
          is_status_schedule_enabled: result.about.is_status_schedule_enabled ?? false,
          status_schedule_days: (result.about.status_schedule_days || [1, 2, 3, 4, 5]).map(Number),
          status_schedule_start_time: (result.about.status_schedule_start_time || "08:00:00").substring(0, 5),
          status_schedule_end_time: (result.about.status_schedule_end_time || "17:00:00").substring(0, 5),
          status_message_active: result.about.status_message_active || "",
          status_message_inactive: result.about.status_message_inactive || "",
        });

        setOriginalForm({
          name: result.about.name || "",
          job_title: result.about.job_title || "",
          about_description: result.about.about_description || "",
          status_message: result.about.status_message || "",
          location_timezone: result.about.location_timezone || "Asia/Jakarta",
          show_featured_projects_on_home: result.about.show_featured_projects_on_home ?? true,
          show_featured_certificates_on_home: result.about.show_featured_certificates_on_home ?? true,
          show_experiences_on_home: result.about.show_experiences_on_home ?? true,
          show_tech_on_home: result.about.show_tech_on_home ?? true,
          is_about_page_active: result.about.is_about_page_active ?? true,
          is_certificates_page_active: result.about.is_certificates_page_active ?? true,
          is_projects_page_active: result.about.is_projects_page_active ?? true,
          show_resume_button: result.about.show_resume_button ?? true,
          show_profile_picture: result.about.show_profile_picture ?? true,
          is_status_schedule_enabled: result.about.is_status_schedule_enabled ?? false,
          status_schedule_days: (result.about.status_schedule_days || [1, 2, 3, 4, 5]).map(Number),
          status_schedule_start_time: (result.about.status_schedule_start_time || "08:00:00").substring(0, 5),
          status_schedule_end_time: (result.about.status_schedule_end_time || "17:00:00").substring(0, 5),
          status_message_active: result.about.status_message_active || "",
          status_message_inactive: result.about.status_message_inactive || "",
        });

        if (result.about.hero_photo_urls && Array.isArray(result.about.hero_photo_urls)) {
          const loadedPhotos = result.about.hero_photo_urls.map((url: string, index: number) => ({
            id: `existing-${index}`,
            preview: url,
            isExisting: true,
            originalUrl: url
          }));
          setHeroPhotos(loadedPhotos);
          setOriginalHeroPhotos(loadedPhotos);
        } else {
          setHeroPhotos([]);
          setOriginalHeroPhotos([]);
        }
        if (result.about.cv_url) setCurrentCvPath(result.about.cv_url);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHeroPhotosChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const newPhotos: HeroPhoto[] = [];
    Array.from(files).forEach((file, index) => {
      if (heroPhotos.length + newPhotos.length < 10) {
        newPhotos.push({
          id: `new-${Date.now()}-${index}`,
          file,
          preview: URL.createObjectURL(file),
        });
      }
    });

    if (newPhotos.length > 0) {
      setHeroPhotos([...heroPhotos, ...newPhotos]);
    }
    
    if (heroPhotoInputRef.current) heroPhotoInputRef.current.value = "";
  };

  const removeHeroPhoto = (idToRemove: string) => {
    setHeroPhotos(heroPhotos.filter(p => p.id !== idToRemove));
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragItem.current = index;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const _heroPhotos = [...heroPhotos];
      const draggedItemContent = _heroPhotos.splice(dragItem.current, 1)[0];
      _heroPhotos.splice(dragOverItem.current, 0, draggedItemContent);
      setHeroPhotos(_heroPhotos);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleCvChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setCvFile(file);
  };

  const handleCancel = () => {
    setHeroPhotos([...originalHeroPhotos]);
    setCvFile(null);

    if (heroPhotoInputRef.current) heroPhotoInputRef.current.value = "";
    if (cvInputRef.current) cvInputRef.current.value = "";

    setForm({ ...originalForm });
    fetchData(); // Refetch to reset images
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const token = getToken();
      if (!token) throw new Error("No auth token");

      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("job_title", form.job_title);
      formData.append("about_description", form.about_description);
      formData.append("status_message", form.status_message);
      formData.append("location_timezone", form.location_timezone);
      formData.append("show_featured_projects_on_home", form.show_featured_projects_on_home ? "1" : "0");
      formData.append("show_featured_certificates_on_home", form.show_featured_certificates_on_home ? "1" : "0");
      formData.append("show_experiences_on_home", form.show_experiences_on_home ? "1" : "0");
      formData.append("show_tech_on_home", form.show_tech_on_home ? "1" : "0");
      
      formData.append("is_about_page_active", form.is_about_page_active ? "1" : "0");
      formData.append("is_certificates_page_active", form.is_certificates_page_active ? "1" : "0");
      formData.append("is_projects_page_active", form.is_projects_page_active ? "1" : "0");
      formData.append("show_resume_button", form.show_resume_button ? "1" : "0");
      formData.append("show_profile_picture", form.show_profile_picture ? "1" : "0");

      formData.append("is_status_schedule_enabled", form.is_status_schedule_enabled ? "1" : "0");
      form.status_schedule_days.forEach(day => {
        formData.append("status_schedule_days[]", day.toString());
      });
      formData.append("status_schedule_start_time", form.status_schedule_start_time);
      formData.append("status_schedule_end_time", form.status_schedule_end_time);
      formData.append("status_message_active", form.status_message_active);
      formData.append("status_message_inactive", form.status_message_inactive);

      heroPhotos.forEach((hp, index) => {
        if (hp.isExisting && hp.originalUrl) {
          formData.append(`hero_photos[${index}]`, hp.originalUrl);
        } else if (hp.file) {
          formData.append(`hero_photos[${index}]`, hp.file);
        }
      });

      if (heroPhotos.length === 0) {
        // Jika dihapus semua, kirim array kosong (atau penanda agar backend tahu dikosongkan)
        // FormData append tidak bisa array kosong secara langsung jika tidak dikirim.
        // Backend akan menganggap tidak ada perubahan jika hero_photos tidak dikirim.
        // Supaya backend tahu dikosongkan, kita bisa mengirim array string kosong, namun lebih baik backend membaca has('hero_photos') dari payload.
        formData.append("hero_photos[]", ""); // ini akan difilter di backend atau ditolak validasi?
        // Solusi lebih aman jika hero_photos wajib diperbarui:
        // Di ProfileController, backend mengecek $request->has('hero_photos'). 
        // Mengirimkan array kosong di FormData: 
      }
      if (cvFile) formData.append("cv", cvFile);

      const response = await saveProfile(token, formData);

      if (response.ok) {
        await alertSuccess("Profile berhasil diupdate!");

        if (heroPhotoInputRef.current) heroPhotoInputRef.current.value = "";
        if (cvInputRef.current) cvInputRef.current.value = "";

        setCvFile(null);

        fetchData();
      } else {
        const result = await response.json();
        await alertError(result.message || "Gagal menyimpan profile.");
      }
    } catch (error) {
      console.error(error);
      alertError("Terjadi kesalahan sistem.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto font-sans text-black">
      <div className="mb-10 border-b-4 border-black pb-4">
        <h1 className="text-3xl md:text-4xl font-black italic uppercase">MY PROFILE</h1>
        <p className="font-mono text-gray-600 mt-2">Introduce yourself to the world.</p>
      </div>

      {isLoading ? (
        <div className="p-8 text-center font-mono animate-pulse border-4 border-black bg-white">
          LOADING PROFILE DATA...
        </div>
      ) : (
        <div className="border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 md:p-8 relative">
          <div className="absolute top-2 left-2 w-3 h-3 border-2 border-black rounded-full bg-gray-300"></div>
          <div className="absolute top-2 right-2 w-3 h-3 border-2 border-black rounded-full bg-gray-300"></div>
          <div className="absolute bottom-2 left-2 w-3 h-3 border-2 border-black rounded-full bg-gray-300"></div>
          <div className="absolute bottom-2 right-2 w-3 h-3 border-2 border-black rounded-full bg-gray-300"></div>

          <form onSubmit={handleSubmit} className="space-y-6 mt-2">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-3 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b-2 border-black pb-2 gap-2">
                  <div className="flex items-center gap-3">
                    <label className="font-bold uppercase inline-block">Hero Photos (Max 10)</label>
                    <span className="font-mono text-sm">({heroPhotos.length}/10)</span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_profile_picture} 
                        onChange={(e) => setForm({ ...form, show_profile_picture: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-11 h-6 transition-colors border-2 border-black ${form.show_profile_picture ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-0.5 top-0.5 bg-white w-5 h-5 transition-transform border-2 border-black ${form.show_profile_picture ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </div>
                    <span className={`font-mono text-xs uppercase font-bold px-2 py-0.5 border border-black ${form.show_profile_picture ? 'bg-green-100 text-green-900 border-green-600' : 'bg-red-100 text-red-900 border-red-600'}`}>
                      {form.show_profile_picture ? 'Active' : 'Disabled'}
                    </span>
                  </label>
                </div>
                {!form.show_profile_picture && (
                  <div className="bg-amber-50 border-2 border-amber-300 p-2 text-xs font-mono text-amber-800 flex items-center gap-2">
                    <Icon icon="lucide:alert-circle" className="w-4 h-4 flex-shrink-0" />
                    <span>Hero Photos saat ini dinonaktifkan dan tidak akan tampil di section Hero landing page.</span>
                  </div>
                )}
                
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {heroPhotos.map((photo, index) => (
                    <div 
                      key={photo.id} 
                      draggable
                      onDragStart={(e) => handleDragStart(e, index)}
                      onDragEnter={(e) => handleDragEnter(e, index)}
                      onDragEnd={handleDragEnd}
                      onDragOver={handleDragOver}
                      className="relative group aspect-[4/5] border-4 border-black bg-gray-100 flex items-center justify-center overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] cursor-grab active:cursor-grabbing"
                    >
                      <img loading="lazy" src={photo.preview} className="w-full h-full object-cover pointer-events-none select-none" alt={`Hero ${index + 1}`} />
                      <div className="absolute top-1 left-1 bg-black text-white px-2 py-0.5 text-xs font-bold font-mono">
                        {index + 1}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeHeroPhoto(photo.id)}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1.5 hover:bg-red-600 hover:scale-110 transition-transform shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100"
                        title="Remove Photo"
                      >
                        <Icon icon="lucide:trash-2" className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {heroPhotos.length < 10 && (
                    <label className="aspect-[4/5] border-4 border-black bg-white flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-y-[4px] hover:translate-x-[4px]">
                      <Icon icon="lucide:plus" className="w-8 h-8 mb-2" />
                      <span className="font-mono text-xs uppercase font-bold text-center px-2">Add Photo</span>
                      <input 
                        ref={heroPhotoInputRef} 
                        type="file" 
                        onChange={handleHeroPhotosChange} 
                        accept="image/*" 
                        multiple 
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>
                <p className="text-xs font-mono text-gray-500">* You can drag and drop photos to reorder them. The order here will reflect on your home page.</p>
              </div>

              <div className="md:col-span-3 space-y-5 mt-6">
                <div>
                  <label className="block font-bold uppercase mb-2">Full Name <span className="text-red-500">*</span></label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    type="text"
                    required
                    className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:bg-gray-50 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    placeholder="Ex: Gilang Ages"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase mb-2">Job Title / Role <span className="text-red-500">*</span></label>
                  <input
                    value={form.job_title}
                    onChange={(e) => setForm({ ...form, job_title: e.target.value })}
                    type="text"
                    required
                    className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:bg-gray-50 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                    placeholder="Ex: Full Stack Developer"
                  />
                </div>
                
                <div className="bg-blue-50 border-2 border-blue-200 p-4 rounded space-y-4">
                  <div className="flex flex-col gap-4">
                    <label className="block font-bold uppercase">Live Status Mode</label>
                    <div className="flex gap-4">
                      <label className="flex items-center gap-2 cursor-pointer font-mono select-none">
                        <input type="radio" checked={!form.is_status_schedule_enabled} onChange={() => setForm({...form, is_status_schedule_enabled: false})} className="w-4 h-4 cursor-pointer" />
                        Manual
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer font-mono select-none">
                        <input type="radio" checked={form.is_status_schedule_enabled} onChange={() => setForm({...form, is_status_schedule_enabled: true})} className="w-4 h-4 cursor-pointer" />
                        Auto Schedule
                      </label>
                    </div>
                  </div>

                  {!form.is_status_schedule_enabled ? (
                    <div className="pt-2 border-t-2 border-blue-200">
                      <label className="block font-bold uppercase mb-2">Manual Status Message</label>
                      <input
                        value={form.status_message}
                        onChange={(e) => setForm({ ...form, status_message: e.target.value })}
                        type="text"
                        className="w-full border-2 border-black p-3 font-mono focus:outline-none focus:bg-gray-50 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all placeholder:text-gray-400"
                        placeholder="Ex: I'm resting (Leave empty to hide Live Status)"
                      />
                    </div>
                  ) : (
                    <div className="space-y-4 pt-4 border-t-2 border-blue-200">
                      <div>
                        <label className="block font-bold uppercase mb-2 text-sm">Active Days</label>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { label: "Mon", val: 1 }, { label: "Tue", val: 2 }, { label: "Wed", val: 3 }, 
                            { label: "Thu", val: 4 }, { label: "Fri", val: 5 }, { label: "Sat", val: 6 }, { label: "Sun", val: 0 }
                          ].map(d => (
                            <label key={d.val} className={`border-2 border-black px-3 py-1 cursor-pointer font-bold font-mono text-sm transition-colors select-none ${form.status_schedule_days.includes(d.val) ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"}`}>
                               <input type="checkbox" className="hidden" checked={form.status_schedule_days.includes(d.val)} onChange={(e) => {
                                 let days = [...form.status_schedule_days];
                                 if (e.target.checked) days.push(d.val);
                                 else days = days.filter(x => x !== d.val);
                                 setForm({...form, status_schedule_days: days});
                               }} />
                               {d.label}
                            </label>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="block font-bold uppercase mb-2 text-sm">Start Time <span className="text-red-500">*</span></label>
                          <input type="time" required={form.is_status_schedule_enabled} value={form.status_schedule_start_time} onChange={(e) => setForm({...form, status_schedule_start_time: e.target.value})} className="w-full border-2 border-black p-2 font-mono [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:brightness-0" />
                        </div>
                        <div className="flex-1">
                          <label className="block font-bold uppercase mb-2 text-sm">End Time <span className="text-red-500">*</span></label>
                          <input type="time" required={form.is_status_schedule_enabled} value={form.status_schedule_end_time} onChange={(e) => setForm({...form, status_schedule_end_time: e.target.value})} className="w-full border-2 border-black p-2 font-mono [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:brightness-0" />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold uppercase mb-2 text-sm">Active Status Message <span className="text-red-500">*</span></label>
                        <input type="text" required={form.is_status_schedule_enabled} value={form.status_message_active} onChange={(e) => setForm({...form, status_message_active: e.target.value})} className="w-full border-2 border-black p-2 font-mono focus:outline-none" placeholder="Ex: I'm working" />
                      </div>
                      <div>
                        <label className="block font-bold uppercase mb-2 text-sm">Inactive Status Message <span className="text-red-500">*</span></label>
                        <input type="text" required={form.is_status_schedule_enabled} value={form.status_message_inactive} onChange={(e) => setForm({...form, status_message_inactive: e.target.value})} className="w-full border-2 border-black p-2 font-mono focus:outline-none" placeholder="Ex: I'm resting" />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block font-bold uppercase mb-2">Location Timezone</label>
                    <input
                      value={form.location_timezone}
                      onChange={(e) => setForm({ ...form, location_timezone: e.target.value })}
                      type="text"
                      disabled
                      className="w-full border-2 border-black p-3 font-mono bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none placeholder:text-gray-400"
                      placeholder="Ex: Asia/Jakarta"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold uppercase mb-2">About Description <span className="text-red-500">*</span></label>
                  <ProfileRichTextEditor
                    content={form.about_description}
                    onChange={(html) => setForm({ ...form, about_description: html })}
                  />
                </div>
                <div className="bg-gray-50 border-2 border-black p-4 border-dashed">
                  <label className="block font-bold uppercase mb-2 flex items-center gap-2">
                    <Icon icon="lucide:file-text" />
                    Curriculum Vitae (PDF)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      ref={cvInputRef}
                      type="file"
                      onChange={handleCvChange}
                      accept=".pdf"
                      className="block w-full text-sm font-mono file:mr-4 file:py-2 file:px-4 file:border-2 file:border-black file:text-sm file:font-bold file:uppercase file:bg-white file:text-black hover:file:bg-black hover:file:text-white cursor-pointer"
                    />
                  </div>
                  {currentCvPath && !cvFile && (
                    <div className="mt-2 text-xs font-mono">
                      Current CV:
                      <a href={currentCvPath} target="_blank" rel="noreferrer" className="link-underline text-black ml-1 font-bold hover:text-black">
                        View PDF
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-200 p-6 shadow-sm">
              <h3 className="font-bold uppercase text-lg mb-4 border-b-2 border-yellow-300 pb-2 flex items-center gap-2">
                <Icon icon="lucide:layout-dashboard" className="w-5 h-5 text-yellow-600" />
                Homepage Section Visibility
              </h3>
              <p className="text-sm font-mono text-gray-600 mb-6">Toggle which sections should be displayed on the public landing page (/).</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Tech Stack</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_tech_on_home} 
                        onChange={(e) => setForm({ ...form, show_tech_on_home: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_tech_on_home ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_tech_on_home ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_tech_on_home ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Featured Projects</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_featured_projects_on_home} 
                        onChange={(e) => setForm({ ...form, show_featured_projects_on_home: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_featured_projects_on_home ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_featured_projects_on_home ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_featured_projects_on_home ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Featured Certificates</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_featured_certificates_on_home} 
                        onChange={(e) => setForm({ ...form, show_featured_certificates_on_home: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_featured_certificates_on_home ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_featured_certificates_on_home ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_featured_certificates_on_home ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Experiences</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_experiences_on_home} 
                        onChange={(e) => setForm({ ...form, show_experiences_on_home: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_experiences_on_home ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_experiences_on_home ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_experiences_on_home ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <hr className="border-4 border-black border-dashed my-8" />

            <div className="mb-6">
              <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-2">
                <Icon icon="mdi:eye-settings-outline" className="text-3xl" />
                Global Pages & Features Visibility
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-yellow-50 p-6 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">About Page (/about)</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.is_about_page_active} 
                        onChange={(e) => setForm({ ...form, is_about_page_active: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.is_about_page_active ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.is_about_page_active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.is_about_page_active ? 'Active' : 'Disabled (404)'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Certificates Page (/certificates)</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.is_certificates_page_active} 
                        onChange={(e) => setForm({ ...form, is_certificates_page_active: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.is_certificates_page_active ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.is_certificates_page_active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.is_certificates_page_active ? 'Active' : 'Disabled (404)'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Projects Page (/projects &amp; /projects/day-one)</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.is_projects_page_active} 
                        onChange={(e) => setForm({ ...form, is_projects_page_active: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.is_projects_page_active ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.is_projects_page_active ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.is_projects_page_active ? 'Active' : 'Disabled (404)'}
                    </span>
                  </label>
                </div>


                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">"View Resume" Button (Hero)</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_resume_button} 
                        onChange={(e) => setForm({ ...form, show_resume_button: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_resume_button ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_resume_button ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_resume_button ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-bold uppercase text-sm">Profile Picture (Hero Photos)</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <div className="relative">
                      <input 
                        type="checkbox" 
                        checked={form.show_profile_picture} 
                        onChange={(e) => setForm({ ...form, show_profile_picture: e.target.checked })} 
                        className="sr-only" 
                      />
                      <div className={`block w-14 h-8 transition-colors border-2 border-black ${form.show_profile_picture ? 'bg-black' : 'bg-gray-300'}`}></div>
                      <div className={`absolute left-1 top-1 bg-white w-6 h-6 transition-transform border-2 border-black ${form.show_profile_picture ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </div>
                    <span className="font-bold font-mono text-sm text-gray-700">
                      {form.show_profile_picture ? 'Visible' : 'Hidden'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="border-t-2 border-black pt-6 flex flex-col md:flex-row justify-end gap-3 md:gap-4">
              {hasChanges && (
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  className="w-full md:w-auto justify-center bg-white text-black hover:bg-black hover:text-white border-2 border-black px-4 py-2 md:px-6 md:py-3 font-bold text-sm md:text-lg uppercase shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[4px] active:shadow-none transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Icon icon="lucide:x" className="w-4 h-4 md:w-5 md:h-5" />
                  <span>Cancel</span>
                </button>
              )}

              <button
                type="submit"
                disabled={!hasChanges || isSubmitting}
                className={`w-full md:w-auto justify-center px-4 py-2 md:px-8 md:py-3 font-black text-sm md:text-lg uppercase transition-all flex items-center gap-2 ${
                  !hasChanges || isSubmitting
                    ? 'bg-gray-200 text-gray-400 border-2 border-gray-300 cursor-not-allowed'
                    : 'bg-black text-white hover:text-black hover:bg-gray-100 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[4px] active:shadow-none'
                }`}
              >
                {isSubmitting ? (
                  <Icon icon="lucide:loader-2" className="animate-spin w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <span>{hasChanges ? "Save Changes" : "No Changes"}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
