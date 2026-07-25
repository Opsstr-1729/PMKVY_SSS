import { useState, useEffect, useMemo } from 'react';
import { Course } from './types';
import { fallbackCourses } from './data/courses';
import Hero from './components/Hero';
import DistrictSelector from './components/DistrictSelector';
import CourseDirectory from './components/CourseDirectory';
import EnquiryModal from './components/EnquiryModal';
import { 
  GraduationCap, 
  Landmark, 
  Layers, 
  TrendingUp, 
  RefreshCw, 
  ExternalLink, 
  CheckCircle2, 
  ClipboardList, 
  PhoneCall, 
  Info,
  Calendar,
  AlertCircle,
  Mail,
  Database,
  Sliders,
  Copy,
  Check
} from 'lucide-react';

export default function App() {
  const [courses, setCourses] = useState<Course[]>(fallbackCourses);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [activeCourseForEnquiry, setActiveCourseForEnquiry] = useState<Course | null>(null);
  const [dataSource, setDataSource] = useState<'local' | 'live'>('local');
  const [loadingLive, setLoadingLive] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // User-submitted enquiries stored in LocalStorage for amazing high-fidelity persistence
  const [myEnquiries, setMyEnquiries] = useState<any[]>([]);
  const appScriptUrl = 'https://script.google.com/macros/s/AKfycbwnXISCRoWyvJ-sI9aD8Us168t-IEbbUk-Ojm0_708JI68an56znvYwBeCHjANJhdnx/exec';

  useEffect(() => {
    // Load local enquiries on mount
    try {
      const stored = localStorage.getItem('pmkvy_kerala_enquiries');
      if (stored) {
        setMyEnquiries(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local enquiries:", e);
    }

    // Try fetching live Google Sheets CSV to keep directory always fresh
    fetchLiveSheetData();
  }, []);

  const fetchLiveSheetData = async () => {
    setLoadingLive(true);
    setSyncError(null);
    try {
      // Direct CSV URL of the published spreadsheet provided by the user
      const csvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSXr_DzJMOfb6omWRgvKxyhuoMdCZkNGm56ugmjQm8g04InCutaCfcHIDEHB0DZX8MeaER6dwJ7Sih4/pub?output=csv";
      
      const response = await fetch(csvUrl);
      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }
      
      const csvText = await response.text();
      const parsed = parseCSV(csvText);
      
      if (parsed && parsed.length > 0) {
        setCourses(parsed);
        setDataSource('live');
      } else {
        throw new Error("No data found in spreadsheet");
      }
    } catch (error: any) {
      console.warn("Live sheet sync failed, using rich local fallback. Error:", error);
      setSyncError(error.message || "Network or CORS policy restricted direct spreadsheet access");
      setDataSource('local');
      // Silently fall back to built-in verified courses
      setCourses(fallbackCourses);
    } finally {
      setLoadingLive(false);
    }
  };

  // Robust client-side CSV parser
  const parseCSV = (csvText: string): Course[] => {
    const lines = csvText.split(/\r?\n/);
    const result: Course[] = [];
    
    // We skip the first row (headers)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Parse CSV accounting for commas within double quotes (highly common in long job names)
      const cols: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          cols.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      cols.push(current.trim());
      
      if (cols.length >= 5) {
        // Cleaning utility
        const cleanStr = (s: string) => s.replace(/^"|"$/g, '').replace(/""/g, '"').trim();
        
        const rawSNo = cols[0];
        const sNo = parseInt(rawSNo) || i;
        const districtRaw = cleanStr(cols[1]);
        const institutionName = cleanStr(cols[2]);
        const sectorRaw = cleanStr(cols[3]);
        const jobRole = cleanStr(cols[4]);
        
        if (districtRaw && institutionName && jobRole) {
          // Normalize district casing (e.g., KASARAGOD -> Kasaragod)
          const normalizeCasing = (str: string) => {
            if (!str) return "";
            return str.split(" ").map(word => 
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(" ");
          };
          
          const district = normalizeCasing(districtRaw);
          const sector = sectorRaw; // Keep original casing or normalize if preferred
          
          // Match with rich local backup data to retain duration, eligibility, phones and emails
          const matchedFallback = fallbackCourses.find(f => 
            f.jobRole.toLowerCase() === jobRole.toLowerCase() || 
            f.sNo === sNo ||
            f.institutionName.toLowerCase().includes(institutionName.toLowerCase())
          );
          
          result.push({
            sNo,
            district,
            institutionName,
            sector,
            jobRole,
            durationHours: matchedFallback?.durationHours || 400,
            eligibility: matchedFallback?.eligibility || "10th Class pass or equivalent vocational base",
            trainingType: matchedFallback?.trainingType || "OJT",
            contactPhone: matchedFallback?.contactPhone || "0471-2724500",
            contactEmail: matchedFallback?.contactEmail || "kase.kerala@gov.in",
            aboutRole: matchedFallback?.aboutRole || "Official PMKVY 4.0 vocational training program focused on core employability skills."
          });
        }
      }
    }
    return result;
  };

  // Compute stats based on current active courses list
  const stats = useMemo(() => {
    const districts = new Set(courses.map(c => c.district.toLowerCase()));
    const institutions = new Set(courses.map(c => c.institutionName.toLowerCase()));
    const sectors = new Set(courses.map(c => c.sector.toLowerCase()));
    const totalDuration = courses.reduce((acc, curr) => acc + (curr.durationHours || 400), 0);
    const avgDuration = Math.round(totalDuration / courses.length) || 420;

    return {
      districtsCount: districts.size,
      institutionsCount: institutions.size,
      sectorsCount: sectors.size,
      avgDuration
    };
  }, [courses]);

  // Compute program counts for each district
  const districtCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    courses.forEach(c => {
      // Normalize casing to match district selector labels
      const dist = c.district.trim();
      counts[dist] = (counts[dist] || 0) + 1;
    });
    return counts;
  }, [courses]);

  // Handle inquiry submission
  const handleEnquirySubmit = async (data: any): Promise<{ success: boolean; error?: string }> => {
    const matchedCourse = courses.find(c => c.sNo === data.courseId);
    const newEnquiry = {
      id: `ENQ-${Date.now()}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      courseRole: matchedCourse?.jobRole || "Skill Course",
      institution: matchedCourse?.institutionName || "State ITI",
      district: matchedCourse?.district || "Kerala",
      sector: matchedCourse?.sector || "General",
      durationHours: matchedCourse?.durationHours || 400,
      ...data
    };

    const updated = [newEnquiry, ...myEnquiries];
    setMyEnquiries(updated);
    try {
      localStorage.setItem('pmkvy_kerala_enquiries', JSON.stringify(updated));
    } catch (e) {
      console.error("LocalStorage write failed:", e);
    }

    // Try posting to Apps Script if configured
    if (appScriptUrl && appScriptUrl.trim() !== '') {
      try {
        const urlParams = new URLSearchParams();
        urlParams.append('id', newEnquiry.id);
        urlParams.append('date', newEnquiry.date);
        urlParams.append('courseId', String(newEnquiry.courseId));
        urlParams.append('courseRole', newEnquiry.courseRole);
        urlParams.append('institution', newEnquiry.institution);
        urlParams.append('district', newEnquiry.district);
        urlParams.append('sector', newEnquiry.sector);
        urlParams.append('name', newEnquiry.name);
        urlParams.append('phone', newEnquiry.phone);
        urlParams.append('email', newEnquiry.email || '');
        urlParams.append('qualification', newEnquiry.qualification);
        urlParams.append('message', newEnquiry.message || '');

        const payload = {
          id: newEnquiry.id,
          courseId: String(newEnquiry.courseId),
          courseRole: newEnquiry.courseRole,
          institution: newEnquiry.institution,
          district: newEnquiry.district,
          sector: newEnquiry.sector,
          name: newEnquiry.name,
          phone: newEnquiry.phone,
          email: newEnquiry.email || '',
          qualification: newEnquiry.qualification,
          message: newEnquiry.message || ''
        };

        // 1. Send clean POST request with RAW JSON body (no query string conflict)
        fetch(appScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload)
        }).catch(err => console.warn("POST attempt ignored CORS/redirect (normal):", err));
        
        // 2. Also send clean GET request with query params (no body conflict)
        const getUrl = `${appScriptUrl}${appScriptUrl.includes('?') ? '&' : '?'}${urlParams.toString()}`;
        fetch(getUrl, {
          method: 'GET',
          mode: 'no-cors'
        }).catch(err => console.warn("GET attempt ignored CORS/redirect (normal):", err));

        return { success: true };
      } catch (err: any) {
        console.warn("Apps Script submission failed:", err);
        return { 
          success: false, 
          error: err.message || "Failed to synchronize." 
        };
      }
    }

    return { 
      success: false, 
      error: "Google Sheets Web App URL is not configured." 
    };
  };

  const removeEnquiry = (id: string) => {
    const updated = myEnquiries.filter(e => e.id !== id);
    setMyEnquiries(updated);
    try {
      localStorage.setItem('pmkvy_kerala_enquiries', JSON.stringify(updated));
    } catch (e) {
      console.error("LocalStorage write failed:", e);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between" id="app-root-container">
      
      {/* Top Navigation Banner - Large Visible Logo Style */}
      <header className="sticky top-0 z-40 bg-white border-b-4 border-[#facc15] shadow-xs py-3 sm:py-4" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center sm:justify-start">
          
          {/* Large Visible Logo */}
          <div className="flex items-center">
            <img 
              src="https://lh3.googleusercontent.com/d/1sOXWPffhpFzEk1Q-me9wbbURvA7kweK3" 
              alt="PMKVY KASE Logo" 
              className="h-14 sm:h-20 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </div>

        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8 w-full" id="app-main-content">
        
        {/* Hero Banner explaining PMKVY */}
        <Hero />

        {/* Statistical Bento Overview Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 animate-in fade-in duration-500" id="stats-bento-grid">
          
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3 hover:border-[#0e5774] transition-all">
            <div className="p-2.5 bg-[#f0f7f9] text-[#0e5774] rounded">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Active Centers</span>
              <span className="text-xl font-black text-[#0e5774] leading-tight block">{stats.institutionsCount}</span>
              <span className="block text-[10px] text-slate-500 font-medium">State Accredited</span>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3 hover:border-[#0e5774] transition-all">
            <div className="p-2.5 bg-[#f0f7f9] text-[#0e5774] rounded">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Skill Sectors</span>
              <span className="text-xl font-black text-[#0e5774] leading-tight block">{stats.sectorsCount}</span>
              <span className="block text-[10px] text-slate-500 font-medium">Industry Domains</span>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3 hover:border-[#0e5774] transition-all">
            <div className="p-2.5 bg-[#f0f7f9] text-[#0e5774] rounded">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Course Roles</span>
              <span className="text-xl font-black text-[#0e5774] leading-tight block">{courses.length}</span>
              <span className="block text-[10px] text-slate-500 font-medium">Accredited Roles</span>
            </div>
          </div>

          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex items-center gap-3 hover:border-[#0e5774] transition-all">
            <div className="p-2.5 bg-[#f0f7f9] text-[#0e5774] rounded">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">Avg Duration</span>
              <span className="text-xl font-black text-[#0e5774] leading-tight block">{stats.avgDuration} Hrs</span>
              <span className="block text-[10px] text-slate-500 font-medium">Practical OJT</span>
            </div>
          </div>

        </section>

        {/* Section Title */}
        <div className="border-l-4 border-[#0e5774] pl-3 py-1 bg-slate-100/50 rounded-r">
          <h2 className="text-md font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
            <span>🎓 PMKVY 4.0 Interactive Program Finder</span>
          </h2>
          <p className="text-[11px] text-slate-500 font-medium">Filter courses across Kerala by selecting a District, Sector, or entering custom keywords.</p>
        </div>

        {/* Interactive District Selector Map Grid */}
        <DistrictSelector
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          districtCounts={districtCounts}
        />

        {/* Main Search and Course Card Directory */}
        <CourseDirectory
          courses={courses}
          selectedDistrict={selectedDistrict}
          onSelectDistrict={setSelectedDistrict}
          onRegisterInterest={setActiveCourseForEnquiry}
        />





      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 pt-12 pb-8 px-6 border-t border-slate-800" id="app-footer">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 text-xs mb-8">
          
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded flex items-center justify-center p-1 border border-slate-700 overflow-hidden shrink-0">
                <img 
                  src="https://lh3.googleusercontent.com/d/1sOXWPffhpFzEk1Q-me9wbbURvA7kweK3" 
                  alt="PMKVY KASE Logo" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h4 className="text-sm font-bold text-white">PMKVY 4.0 Kerala Directory</h4>
            </div>
            <p className="leading-relaxed">
              Pradhan Mantri Kaushal Vikas Yojana is implemented in the state of Kerala by Kerala Academy for Skills Excellence, the State Skill Development Mission (SSDM) and State Skill Secretariat, under the Department of Skill Development, Govt of Kerala.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-bold text-slate-300">Quick Links:</span>
              <a href="https://kase.kerala.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1 hover:underline">
                KASE Portal
                <ExternalLink className="w-3 h-3" />
              </a>
              <span className="text-slate-700">|</span>
              <a href="https://www.skillindiadigital.gov.in/pmkvy-landing" target="_blank" rel="noopener noreferrer" className="hover:text-white flex items-center gap-1 hover:underline">
                PMKVY India
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="md:col-span-5 space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">KASE Helpdesk Contact</h4>
            <p className="leading-relaxed">
              For direct queries regarding the implementation or registration status of PMKVY 4.0 courses in state ITIs:
            </p>
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-slate-300">
                <PhoneCall className="w-3.5 h-3.5 text-[#0e5774]" />
                <span>+91 471 2735949</span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-300">
                <Mail className="w-3.5 h-3.5 text-[#0e5774]" />
                <span>communications@kase.in</span>
              </p>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto h-px bg-slate-800 my-6" />

        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 gap-3">
          <p>© 2026 PMKVY 4.0 Kerala Directory Finder. Supported by Kerala Academy for Skills Excellence (KASE).</p>
          <div className="flex items-center gap-3 font-mono">
            <span>Built with React + Vite</span>
            <span>•</span>
            <span>Responsive Native UX</span>
          </div>
        </div>
      </footer>

      {/* Enquiry interest modal */}
      <EnquiryModal
        course={activeCourseForEnquiry}
        onClose={() => setActiveCourseForEnquiry(null)}
        onSubmit={handleEnquirySubmit}
      />

    </div>
  );
}
