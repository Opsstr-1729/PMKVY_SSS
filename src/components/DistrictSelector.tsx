import { MapPin, Check } from 'lucide-react';

interface DistrictSelectorProps {
  selectedDistrict: string;
  onSelectDistrict: (district: string) => void;
  districtCounts: Record<string, number>;
}

export default function DistrictSelector({
  selectedDistrict,
  onSelectDistrict,
  districtCounts
}: DistrictSelectorProps) {
  // Ordered roughly from North to South Kerala for geographic feel
  const keralaDistricts = [
    "Kasaragod",
    "Kannur",
    "Wayanad",
    "Kozhikode",
    "Malappuram",
    "Palakkad",
    "Thrissur",
    "Ernakulam",
    "Idukki",
    "Kottayam",
    "Pathanamthitta",
    "Alappuzha",
    "Kollam",
    "Thiruvananthapuram"
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm" id="district-selector-container">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#0e5774]" />
          Select District
        </h3>
        {selectedDistrict && (
          <button
            onClick={() => onSelectDistrict("")}
            className="text-xs font-semibold text-[#0e5774] hover:text-[#177ba3] transition-colors"
            id="clear-district-btn"
          >
            Clear Filter
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {keralaDistricts.map((district) => {
          const count = districtCounts[district] || 0;
          const isActive = selectedDistrict === district;
          const hasPrograms = count > 0;

          return (
            <button
              key={district}
              onClick={() => hasPrograms && onSelectDistrict(isActive ? "" : district)}
              disabled={!hasPrograms}
              id={`district-btn-${district.toLowerCase()}`}
              className={`
                relative px-3 py-2.5 rounded-xl text-left border transition-all duration-300 flex flex-col justify-between h-16 cursor-pointer
                ${!hasPrograms 
                  ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed opacity-50' 
                  : isActive
                    ? 'bg-[#0e5774] border-[#0e5774] text-white shadow-md shadow-teal-700/10 scale-[1.02]'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-[#0e5774] hover:bg-[#0e5774]/5'
                }
              `}
            >
              <div className="flex items-center justify-between w-full">
                <span className={`text-[10px] sm:text-xs font-bold truncate ${isActive ? 'text-white' : 'text-slate-800'}`}>
                  {district}
                </span>
                {isActive && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0 ml-1" />}
              </div>
              <span className={`text-[10px] font-semibold mt-1 ${isActive ? 'text-amber-300' : 'text-slate-400'}`}>
                {hasPrograms ? `${count} ${count === 1 ? 'Program' : 'Programs'}` : 'No Program'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
