import { motion } from 'motion/react';
import { Award, BookOpen, Briefcase, Cpu, GraduationCap, Sparkles, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function Hero() {
  const benefits = [
    {
      icon: GraduationCap,
      title: "Free Training",
      description: "Industry-aligned curriculum sponsored by MSDE Govt of India & KASE SSDM."
    },
    {
      icon: Cpu,
      title: "Future Skills",
      description: "Specialized training in emerging tech, solar power, and digital systems."
    },
    {
      icon: BookOpen,
      title: "OJT Component",
      description: "Hands-on experiential learning through On-the-Job training at leading firms."
    },
    {
      icon: Award,
      title: "National Certification",
      description: "Government of India recognized skill credentials for nationwide employments."
    }
  ];

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm" id="high-density-hero">
      {/* Visual top bar of the container using the design theme primary/accent colors */}
      <div className="h-1 bg-gradient-to-r from-[#0e5774] to-[#facc15]" />
      
      <div className="p-6 sm:p-8 space-y-6">
        
        {/* General Info */}
        <div className="flex flex-col space-y-4">
          {/* Top Tag Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-extrabold bg-[#facc15] text-[#0e5774] uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-[#0e5774]" />
              PMKVY 4.0 Flagship
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
              KASE State Skill Secretariat
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-[#0e5774] leading-tight">
            Empowering Kerala's Youth through Skill Excellence
          </h1>
          
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-4xl">
            Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0) provides industry-relevant, demand-driven, and technology-enabled training with national skill certification to enhance global and domestic employability.
          </p>
        </div>

        {/* High Density Value Cards Grid - 4 Columns Span */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {benefits.map((benefit, idx) => {
            const IconComponent = benefit.icon;
            return (
              <div
                key={idx}
                className="bg-[#f0f7f9] border-l-4 border-[#0e5774] p-4 rounded-r-lg transition-all hover:bg-[#e6f2f5] flex flex-col justify-between"
                id={`value-card-${idx}`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <IconComponent className="w-4.5 h-4.5 text-[#0e5774] shrink-0" />
                    <h3 className="text-xs font-bold text-[#0e5774] uppercase tracking-wide">
                      {benefit.title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
