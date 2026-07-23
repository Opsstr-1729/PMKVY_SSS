import React, { useState } from 'react';
import { Course } from '../types';
import { X, Calendar, ClipboardCheck, Phone, Mail, User, BookOpen, Send, Sparkles, Loader2, AlertCircle } from 'lucide-react';

interface EnquiryModalProps {
  course: Course | null;
  onClose: () => void;
  onSubmit: (data: {
    courseId: number;
    name: string;
    phone: string;
    email: string;
    qualification: string;
    message: string;
  }) => Promise<{ success: boolean; error?: string }>;
}

export default function EnquiryModal({ course, onClose, onSubmit }: EnquiryModalProps) {
  if (!course) return null;

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    qualification: '',
    message: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Full name is required';
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9+() \-]{10,15}$/.test(formData.phone)) {
      newErrors.phone = 'Enter a valid phone number (e.g. 10 digits)';
    }
    if (formData.email.trim() && !/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!formData.qualification) newErrors.qualification = 'Select your highest qualification';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (validate()) {
      setIsSubmitting(true);
      try {
        await onSubmit({
          courseId: course.sNo,
          ...formData
        });
        setIsSuccess(true);
      } catch (err: any) {
        setErrors(prev => ({
          ...prev,
          submit: err.message || "An unexpected error occurred. Please try again."
        }));
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs" id="enquiry-modal">
      <div className="relative w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-300 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Banner with High Density colors */}
        <div className="bg-[#0e5774] px-5 py-4 text-white flex justify-between items-center border-b-4 border-[#facc15]">
          <div>
            <span className="text-[9px] uppercase tracking-wider font-extrabold text-amber-300">PMKVY 4.0 Kerala Portal</span>
            <h3 className="text-md font-extrabold uppercase tracking-wide">Course Admission Enquiry</h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded hover:bg-white/10 text-white/90 hover:text-white transition-colors"
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5">
          {!isSuccess ? (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              
              {/* Selected Course Summary Box */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded">
                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mb-0.5">Target Job Role</p>
                <h4 className="font-extrabold text-[#0e5774] text-xs uppercase">{course.jobRole}</h4>
                
                <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-600 font-medium">
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-3.5 h-3.5 text-[#0e5774]" />
                    <span>Sector: {course.sector}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0e5774]" />
                    <span>{course.durationHours || 400} Hours</span>
                  </div>
                </div>
                <div className="mt-1.5 text-[10px] font-bold text-slate-700 bg-slate-200/40 px-2 py-0.5 rounded border border-slate-200 inline-block">
                  Center: {course.institutionName} ({course.district})
                </div>
              </div>

              {/* Form Input Fields */}
              <div className="space-y-3">
                
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-700 mb-1 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" /> Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={isSubmitting}
                    className={`w-full px-3 py-1.5 rounded border text-xs focus:outline-none focus:ring-1 focus:ring-[#0e5774] ${isSubmitting ? 'bg-slate-50 text-slate-400' : ''} ${errors.name ? 'border-red-400 focus:ring-red-400' : 'border-slate-200'}`}
                    placeholder="Enter candidate's full name"
                    id="enquiry-name"
                  />
                  {errors.name && <p className="text-red-500 text-[10px] mt-0.5">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-700 mb-1 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" /> Contact Phone <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      disabled={isSubmitting}
                      className={`w-full px-3 py-1.5 rounded border text-xs focus:outline-none focus:ring-1 focus:ring-[#0e5774] ${isSubmitting ? 'bg-slate-50 text-slate-400' : ''} ${errors.phone ? 'border-red-400 focus:ring-red-400' : 'border-slate-200'}`}
                      placeholder="e.g. 9876543210"
                      id="enquiry-phone"
                    />
                    {errors.phone && <p className="text-red-500 text-[10px] mt-0.5">{errors.phone}</p>}
                  </div>

                  <div>
                    <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-700 mb-1 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      disabled={isSubmitting}
                      className={`w-full px-3 py-1.5 rounded border text-xs focus:outline-none focus:ring-1 focus:ring-[#0e5774] ${isSubmitting ? 'bg-slate-50 text-slate-400' : ''} ${errors.email ? 'border-red-400 focus:ring-red-400' : 'border-slate-200'}`}
                      placeholder="e.g. candidate@gmail.com"
                      id="enquiry-email"
                    />
                    {errors.email && <p className="text-red-500 text-[10px] mt-0.5">{errors.email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-700 mb-1 flex items-center gap-1">
                    <ClipboardCheck className="w-3.5 h-3.5 text-slate-400" /> Educational Qualification <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={formData.qualification}
                    onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                    disabled={isSubmitting}
                    className={`w-full px-3 py-1.5 rounded border text-xs focus:outline-none focus:ring-1 focus:ring-[#0e5774] cursor-pointer text-slate-700 ${isSubmitting ? 'bg-slate-50 text-slate-400' : ''} ${errors.qualification ? 'border-red-400 focus:ring-red-400' : 'border-slate-200'}`}
                    id="enquiry-qualification"
                  >
                    <option value="">-- Select Highest Qualification --</option>
                    <option value="Below 8th Class">Below 8th Class</option>
                    <option value="8th Class Pass">8th Class Pass</option>
                    <option value="10th Class Pass">10th Class Pass</option>
                    <option value="12th Class Pass">12th Class Pass</option>
                    <option value="ITI / Diploma Holder">ITI / Diploma Holder</option>
                    <option value="Graduate / Higher">Graduate / Higher</option>
                  </select>
                  {errors.qualification && <p className="text-red-500 text-[10px] mt-0.5">{errors.qualification}</p>}
                </div>

                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-700 mb-1">
                    Additional Comments or Specific Inquiries
                  </label>
                  <textarea
                    rows={2}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    disabled={isSubmitting}
                    className={`w-full px-3 py-1.5 rounded border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-[#0e5774] ${isSubmitting ? 'bg-slate-50 text-slate-400' : ''}`}
                    placeholder="Ask about batch timings, direct bus access, or hostel availability..."
                    id="enquiry-message"
                  />
                </div>

              </div>

              {/* Action buttons */}
              <div className="flex gap-2 justify-end pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors disabled:opacity-50"
                  id="cancel-modal-btn"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 bg-[#0e5774] hover:bg-[#177ba3] disabled:bg-slate-400 text-white rounded text-xs font-extrabold uppercase tracking-wide shadow-xs hover:shadow transition-all flex items-center gap-1.5"
                  id="submit-enquiry-btn"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  {isSubmitting ? 'Submitting...' : 'Submit Enquiry'}
                </button>
              </div>

            </form>
          ) : (
            <div className="text-center py-6 space-y-3" id="enquiry-success-view">
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                <ClipboardCheck className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-extrabold uppercase text-slate-800">Enquiry Received</h4>
              
              <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                Thank you for your interest, <span className="font-extrabold text-slate-800">{formData.name}</span>. Your enquiry regarding the course <span className="font-extrabold text-[#0e5774]">{course.jobRole}</span> has been logged.
              </p>
              
              <button
                onClick={onClose}
                className="mt-4 px-5 py-1.5 bg-[#0e5774] hover:bg-[#177ba3] text-white rounded text-xs font-extrabold uppercase tracking-wide transition-all"
                id="close-success-btn"
              >
                Close
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
