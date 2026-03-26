import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  X, AlertCircle, Search, ChevronRight, ChevronDown, Check,
  FolderOpen, Folder, Layers,
} from "lucide-react";

type SkillTreeCategory = {
  id: number;
  name: string;
  subcategories: {
    id: number;
    name: string;
    skills: { id: number; name: string }[];
  }[];
};

function useSkillTree() {
  return useQuery({
    queryKey: ["skillTree"],
    queryFn: async () => {
      const res = await fetch("/api/skills/tree");
      if (!res.ok) throw new Error("Failed to load skills");
      return res.json() as Promise<SkillTreeCategory[]>;
    },
    staleTime: 10 * 60 * 1000,
  });
}

interface SkillCategoryPickerProps {
  selectedSkillIds: number[];
  onChangeIds: (ids: number[]) => void;
  selectedSkills: string[];
  onChange: (skills: string[]) => void;
}

export default function SkillCategoryPicker({ selectedSkillIds, onChangeIds, selectedSkills, onChange }: SkillCategoryPickerProps) {
  const { data: skillTree = [], isLoading, isError } = useSkillTree();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());
  const [expandedSubcategories, setExpandedSubcategories] = useState<Set<string>>(new Set());

  const allSkillsFlat = useMemo(() => {
    return skillTree.flatMap(cat =>
      cat.subcategories.flatMap(sub =>
        sub.skills.map(sk => ({
          ...sk,
          categoryId: cat.id,
          categoryName: cat.name,
          subcategoryId: sub.id,
          subcategoryName: sub.name,
        }))
      )
    );
  }, [skillTree]);

  const filteredTree = useMemo(() => {
    if (!searchQuery.trim()) return skillTree;
    const q = searchQuery.toLowerCase();
    return skillTree
      .map(cat => ({
        ...cat,
        subcategories: cat.subcategories
          .map(sub => ({
            ...sub,
            skills: sub.skills.filter(sk =>
              sk.name.toLowerCase().includes(q) ||
              sub.name.toLowerCase().includes(q) ||
              cat.name.toLowerCase().includes(q)
            ),
          }))
          .filter(sub => sub.skills.length > 0),
      }))
      .filter(cat => cat.subcategories.length > 0);
  }, [skillTree, searchQuery]);

  const toggleCategory = (catId: number) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const toggleSubcategory = (key: string) => {
    setExpandedSubcategories(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleSkill = (skillId: number, skillName: string) => {
    if (selectedSkillIds.includes(skillId)) {
      onChangeIds(selectedSkillIds.filter(id => id !== skillId));
      onChange(selectedSkills.filter(n => n !== skillName));
    } else {
      onChangeIds([...selectedSkillIds, skillId]);
      onChange([...selectedSkills, skillName]);
    }
  };

  const toggleAllSubcategorySkills = (sub: { skills: { id: number; name: string }[] }) => {
    const allSelected = sub.skills.every(sk => selectedSkillIds.includes(sk.id));
    if (allSelected) {
      const removeIds = new Set(sub.skills.map(s => s.id));
      const removeNames = new Set(sub.skills.map(s => s.name));
      onChangeIds(selectedSkillIds.filter(id => !removeIds.has(id)));
      onChange(selectedSkills.filter(n => !removeNames.has(n)));
    } else {
      const newIds = [...selectedSkillIds];
      const newNames = [...selectedSkills];
      sub.skills.forEach(sk => {
        if (!newIds.includes(sk.id)) {
          newIds.push(sk.id);
          newNames.push(sk.name);
        }
      });
      onChangeIds(newIds);
      onChange(newNames);
    }
  };

  const removeSkill = (skillId: number, skillName: string) => {
    onChangeIds(selectedSkillIds.filter(id => id !== skillId));
    onChange(selectedSkills.filter(n => n !== skillName));
  };

  const selectedSkillDetails = allSkillsFlat.filter(sk => selectedSkillIds.includes(sk.id));
  const groupedSelected = useMemo(() => {
    const groups: Record<string, typeof selectedSkillDetails> = {};
    selectedSkillDetails.forEach(sk => {
      const key = sk.categoryName;
      if (!groups[key]) groups[key] = [];
      groups[key].push(sk);
    });
    return groups;
  }, [selectedSkillDetails]);

  if (isLoading) return <div className="h-20 bg-muted rounded animate-pulse" />;
  if (isError) return (
    <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
      <AlertCircle className="w-4 h-4 shrink-0" /> Failed to load skill categories.
    </div>
  );

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search skills, categories, or subcategories..."
          className="pl-9 text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="border rounded-lg max-h-72 overflow-y-auto bg-white">
        {filteredTree.length === 0 ? (
          <div className="px-4 py-6 text-center text-sm text-slate-400">
            {isSearching ? "No skills match your search" : "No skill categories available"}
          </div>
        ) : (
          filteredTree.map(cat => {
            const isCatExpanded = expandedCategories.has(cat.id) || isSearching;
            const catSkillCount = cat.subcategories.reduce((sum, sub) => sum + sub.skills.length, 0);
            const catSelectedCount = cat.subcategories.reduce(
              (sum, sub) => sum + sub.skills.filter(sk => selectedSkillIds.includes(sk.id)).length,
              0
            );

            return (
              <div key={cat.id} className="border-b last:border-b-0">
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-50 transition-colors text-left"
                >
                  {isCatExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                  {isCatExpanded ? (
                    <FolderOpen className="w-4 h-4 text-primary flex-shrink-0" />
                  ) : (
                    <Folder className="w-4 h-4 text-slate-500 flex-shrink-0" />
                  )}
                  <span className="text-sm font-medium text-slate-800 flex-1">{cat.name}</span>
                  <span className="text-[10px] text-slate-400">{catSkillCount} skills</span>
                  {catSelectedCount > 0 && (
                    <Badge variant="default" className="text-[10px] px-1.5 py-0 h-4">{catSelectedCount}</Badge>
                  )}
                </button>

                {isCatExpanded && (
                  <div className="pl-5 border-l-2 border-slate-100 ml-5">
                    {cat.subcategories.map(sub => {
                      const subKey = `${cat.id}-${sub.id}`;
                      const isSubExpanded = expandedSubcategories.has(subKey) || isSearching;
                      const subSelectedCount = sub.skills.filter(sk => selectedSkillIds.includes(sk.id)).length;
                      const allSubSelected = sub.skills.length > 0 && subSelectedCount === sub.skills.length;

                      return (
                        <div key={sub.id}>
                          <div className="flex items-center gap-1.5 px-2 py-1.5 hover:bg-slate-50/80">
                            <button
                              type="button"
                              onClick={() => toggleSubcategory(subKey)}
                              className="flex items-center gap-1.5 flex-1 text-left"
                            >
                              {isSubExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                              )}
                              <Layers className="w-3.5 h-3.5 text-slate-500" />
                              <span className="text-xs font-medium text-slate-700">{sub.name}</span>
                              <span className="text-[10px] text-slate-400">({sub.skills.length})</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleAllSubcategorySkills(sub)}
                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-colors ${
                                allSubSelected
                                  ? "bg-primary/10 text-primary hover:bg-primary/20"
                                  : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                              }`}
                            >
                              {allSubSelected ? "Deselect All" : "Select All"}
                            </button>
                          </div>

                          {isSubExpanded && (
                            <div className="pl-6 pb-1.5">
                              <div className="flex flex-wrap gap-1.5 py-1">
                                {sub.skills.map(sk => {
                                  const isSelected = selectedSkillIds.includes(sk.id);
                                  return (
                                    <button
                                      key={sk.id}
                                      type="button"
                                      onClick={() => toggleSkill(sk.id, sk.name)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all border ${
                                        isSelected
                                          ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                          : "bg-white text-slate-600 border-slate-200 hover:border-primary/50 hover:text-primary hover:bg-primary/5"
                                      }`}
                                    >
                                      {isSelected && <Check className="w-3 h-3" />}
                                      {sk.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {selectedSkillIds.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Selected Skills ({selectedSkillIds.length})</span>
            <button
              type="button"
              onClick={() => { onChangeIds([]); onChange([]); }}
              className="text-xs text-slate-400 hover:text-destructive transition-colors"
            >
              Clear All
            </button>
          </div>
          <div className="space-y-2">
            {Object.entries(groupedSelected).map(([catName, skills]) => (
              <div key={catName}>
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">{catName}</p>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map(sk => (
                    <Badge key={sk.id} variant="secondary" className="gap-1 pr-1 text-xs">
                      {sk.name}
                      <button type="button" onClick={() => removeSkill(sk.id, sk.name)} className="hover:text-destructive ml-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
