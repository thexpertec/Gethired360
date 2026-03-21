import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { X, AlertCircle, Plus } from "lucide-react";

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
  selectedSkills: string[];
  onChange: (skills: string[]) => void;
}

export default function SkillCategoryPicker({ selectedSkills, onChange }: SkillCategoryPickerProps) {
  const { data: skillTree = [], isLoading, isError } = useSkillTree();

  const [selectedCategoryPath, setSelectedCategoryPath] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(e.target as Node)) setCategoryDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const allPaths = skillTree.flatMap(cat =>
    cat.subcategories.map(sub => ({
      catName: cat.name,
      subName: sub.name,
      displayPath: `${cat.name} > ${sub.name}`,
      skills: sub.skills,
    }))
  );

  const filteredPaths = categoryQuery.trim()
    ? allPaths.filter(p => p.displayPath.toLowerCase().includes(categoryQuery.toLowerCase()))
    : allPaths;

  const currentPathData = allPaths.find(p => p.displayPath === selectedCategoryPath);
  const categorySkills = currentPathData ? currentPathData.skills : [];

  const switchCategory = () => {
    setSelectedCategoryPath("");
    setCategoryQuery("");
  };

  const toggleSkill = (name: string) => {
    if (selectedSkills.includes(name)) {
      onChange(selectedSkills.filter(s => s !== name));
    } else {
      onChange([...selectedSkills, name]);
    }
  };

  const removeSkill = (name: string) => {
    onChange(selectedSkills.filter(s => s !== name));
  };

  if (isLoading) {
    return <div className="h-20 bg-muted rounded animate-pulse" />;
  }

  if (isError) {
    return (
      <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
        <AlertCircle className="w-4 h-4 shrink-0" />
        Failed to load skill categories. Please try refreshing the page.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div ref={categoryRef}>
        <Label className="text-sm font-medium">Skill Category</Label>
        {selectedCategoryPath ? (
          <div className="flex items-center gap-2 mt-1.5">
            <span className="inline-flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary text-sm font-medium rounded-lg border border-primary/20">
              {selectedCategoryPath}
              <button type="button" onClick={switchCategory} className="hover:text-destructive transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
            <button
              type="button"
              onClick={switchCategory}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-muted-foreground hover:text-primary border border-dashed border-border hover:border-primary/50 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add from another category
            </button>
          </div>
        ) : (
          <div className="relative mt-1.5">
            <input
              type="text"
              value={categoryQuery}
              onChange={e => { setCategoryQuery(e.target.value); setCategoryDropdownOpen(true); }}
              onFocus={() => setCategoryDropdownOpen(true)}
              placeholder="Search category... e.g. Frontend, Accounting, Marketing"
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 transition"
            />
            {categoryDropdownOpen && filteredPaths.length > 0 && (
              <div className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto bg-popover border border-border rounded-lg shadow-lg">
                {filteredPaths.map(cp => (
                  <button
                    key={cp.displayPath}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryPath(cp.displayPath);
                      setCategoryQuery("");
                      setCategoryDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 text-sm hover:bg-accent hover:text-accent-foreground transition-colors border-b border-border/50 last:border-b-0"
                  >
                    <span className="text-muted-foreground font-medium">{cp.catName}</span>
                    <span className="text-muted-foreground/50 mx-1.5">›</span>
                    <span className="font-medium">{cp.subName}</span>
                  </button>
                ))}
              </div>
            )}
            {categoryDropdownOpen && categoryQuery && filteredPaths.length === 0 && (
              <div className="absolute z-50 mt-1 w-full bg-popover border border-border rounded-lg shadow-lg px-3 py-3 text-sm text-muted-foreground">
                No matching categories found
              </div>
            )}
          </div>
        )}
      </div>

      {selectedCategoryPath && categorySkills.length > 0 && (
        <div>
          <Label className="text-sm font-medium">Select Skills <span className="text-muted-foreground font-normal">(choose multiple)</span></Label>
          <div className="flex flex-wrap gap-2 mt-1.5 max-h-40 overflow-y-auto p-2.5 border border-border rounded-lg bg-background">
            {categorySkills.map(skill => {
              const isSelected = selectedSkills.includes(skill.name);
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => toggleSkill(skill.name)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                    isSelected
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-foreground border-border hover:border-primary/50 hover:text-primary hover:bg-primary/5"
                  }`}
                >
                  {isSelected && <span className="mr-1">✓</span>}{skill.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selectedCategoryPath && categorySkills.length === 0 && (
        <p className="text-xs text-muted-foreground italic">No skills available in this category.</p>
      )}

      {selectedSkills.length > 0 && (
        <div>
          <Label className="text-sm font-medium">Selected Skills <span className="text-muted-foreground font-normal">({selectedSkills.length})</span></Label>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {selectedSkills.map(s => (
              <Badge key={s} variant="secondary" className="gap-1 pr-1">
                {s}
                <button type="button" onClick={() => removeSkill(s)} className="hover:text-destructive ml-1">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
